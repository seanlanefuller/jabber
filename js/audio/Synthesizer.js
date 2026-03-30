import { PHONEMES } from './PhonemeData.js?v=40';

export class Synthesizer {
    constructor() {
        this.ctx = null;
        this.isInitialized = false;

        // Nodes
        this.masterGain = null;
        this.voicedSource = null;
        this.noiseSource = null;
        this.voicedGain = null;
        this.noiseGain = null;
        this.formantFilters = []; // [F1, F2, F3]
        this.noiseFilter = null;
        this.analyser = null;

        // Quality Nodes
        this.lfo = null;
        this.lfoGain = null;
        this.sourceFilter = null; // Spectral tilt
        this.aspirationGain = null; // Breath noise
        this.aspirationGain = null; // Breath noise
        this.reverbNode = null; // Body resonance
        this.reverbGain = null;

        // Humanization
        this.noiseModSource = null; // LF Noise Source (was jitterNode)
        this.modFilter = null;
        this.shimmerNode = null;
        this.shimmerGain = null;
        this.shimmerGate = null; // New upstream VCA

        // State
        this.currentPhonemeDisplay = null; // Callback for UI
        this.formantDisplay = null; // Callback for UI
        this.currentPhonemeDisplay = null; // Callback for UI
        this.formantDisplay = null; // Callback for UI
        this.baseFrequency = 120; // Default Pitch
        this.speed = 1.0;
        this.breathAmount = 0.1;
        this.reverbAmount = 0.3;
        this.vibratoAmount = 2.0;

        // Context
        this.prevPhoneme = null;
    }

    setPitch(hz) {
        if (!Number.isFinite(hz)) return;
        this.baseFrequency = hz;
        if (this.voicedSource) {
            this.voicedSource.frequency.setTargetAtTime(hz, this.ctx.currentTime, 0.1);
        }
    }

    setSpeed(val) {
        if (!Number.isFinite(val) || val <= 0) return;
        this.speed = val;
    }

    setBreath(val) {
        if (!Number.isFinite(val)) return;
        this.breathAmount = val;
    }

    setReverb(val) {
        if (!Number.isFinite(val)) return;
        this.reverbAmount = val;
        if (this.reverbGain && Number.isFinite(this.ctx.currentTime)) {
            this.reverbGain.gain.setTargetAtTime(val, this.ctx.currentTime, 0.1);
        }
    }

    setVibrato(val) {
        if (!Number.isFinite(val)) return;
        this.vibratoAmount = val;
        if (this.lfoGain && Number.isFinite(this.ctx.currentTime)) {
            this.lfoGain.gain.setTargetAtTime(val, this.ctx.currentTime, 0.1);
        }
    }



    setShimmer(val) {
        if (!Number.isFinite(val)) return;
        // Shimmer: Gain deviation (e.g., 0 to 0.1)
        if (this.shimmerGain) {
            this.shimmerGain.gain.setTargetAtTime(val, this.ctx.currentTime, 0.1);
        }
    }

    setCallbacks(onPhonemeChange, onFormantUpdate) {
        this.currentPhonemeDisplay = onPhonemeChange;
        this.formantDisplay = onFormantUpdate;
    }

    async initialize() {
        if (this.isInitialized) return;

        const AudioContext = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioContext();

        await this.createGraph();
        this.isInitialized = true;
        console.log("Synthesizer Audio Graph Ready");
    }

    async createGraph() {
        const ctx = this.ctx;

        // Master Output
        this.masterGain = ctx.createGain();
        this.masterGain.gain.value = 0.5; // Avoid clipping

        // Analyser for Visualization
        this.analyser = ctx.createAnalyser();
        this.analyser.fftSize = 2048;
        this.masterGain.connect(this.analyser);
        this.analyser.connect(ctx.destination);

        // --- VOICED PATH (Source -> Parallel Formants -> Master) ---

        // Voiced Source (Oscillator)
        this.voicedSource = ctx.createOscillator();
        this.voicedSource.type = 'sawtooth';
        this.voicedSource.frequency.value = this.baseFrequency;

        // --- VIBRATO (LFO) ---
        this.lfo = ctx.createOscillator();
        this.lfo.type = 'sine';
        this.lfo.frequency.value = 5.0; // 5Hz vibrato

        this.lfoGain = ctx.createGain();
        this.lfoGain.gain.value = 2.0; // +/- 2Hz depth

        this.lfo.connect(this.lfoGain);
        this.lfoGain.connect(this.voicedSource.frequency);
        this.lfo.start();

        this.voicedSource.start();

        // Voiced Gain (Gate)
        this.voicedGain = ctx.createGain();
        this.voicedGain.gain.value = 0; // Start silent
        this.voicedSource.connect(this.voicedGain);

        // --- SOURCE FILTER (Spectral Tilt) ---
        // Softens the harsh sawtooth buzz
        this.sourceFilter = ctx.createBiquadFilter();
        this.sourceFilter.type = 'lowpass';
        this.sourceFilter.frequency.value = 800; // Cutoff
        this.sourceFilter.Q.value = 0.5; // Slight resonance?

        // Connect Voiced Gain -> Source Filter
        // OLD: this.voicedGain.connect(this.sourceFilter);

        // REWIRE: Source -> ShimmerGate -> VoicedGain -> SourceFilter
        // This ensures that when VoicedGain is 0 (Silence), NO shimmer adds to it.

        this.shimmerGate = ctx.createGain();
        this.shimmerGate.gain.value = 1.0;

        this.voicedSource.disconnect();
        this.voicedSource.connect(this.shimmerGate);
        this.shimmerGate.connect(this.voicedGain);
        this.voicedGain.connect(this.sourceFilter);

        // --- HUMANIZATION (Shimmer / Noise Mod) ---
        // Create LF Noise for organic instability (Amplitude Modulation)
        const humRate = ctx.sampleRate;
        const humLen = humRate * 2.0; // 2s loop
        const humBuff = ctx.createBuffer(1, humLen, humRate);
        const humData = humBuff.getChannelData(0);
        for (let i = 0; i < humLen; i++) {
            // Smooth noise (Brownian-ish?) or just low pass later?
            // Simple random is white noise. Let's filter it or just use it.
            // For Jitter, fast random is okay if low amplitude.
            humData[i] = Math.random() * 2 - 1;
        }

        // Noise Source (Pitch/Amp Modulation Source)
        // 1. Source (White Noise)
        this.noiseModSource = ctx.createBufferSource();
        this.noiseModSource.buffer = humBuff;
        this.noiseModSource.loop = true;
        this.noiseModSource.start();

        // 2. Filter (Lowpass 20Hz) - heavily attenuates signal!
        this.modFilter = ctx.createBiquadFilter();
        this.modFilter.type = 'lowpass';
        this.modFilter.frequency.value = 15; // Slow drift
        this.modFilter.Q.value = 0.5;

        // 3. Makeup Gain (Boost filtered signal back to ~ +/- 1.0 range)
        // White noise avg power reduction is massive here.
        // Heuristic boost: x50.
        const makeupGain = ctx.createGain();
        makeupGain.gain.value = 50.0;

        // Graph: Source -> Filter -> Makeup -> ShimmerGain
        this.noiseModSource.connect(this.modFilter);
        this.modFilter.connect(makeupGain);

        // Jitter (Frequency Mod) - REMOVED completely.

        // Shimmer (Amplitude Wobble)
        // Connect to ShimmerGate gain (upstream) instead of VoicedGain
        this.shimmerGain = ctx.createGain();
        this.shimmerGain.gain.value = 0.05; // Default depth 5%

        makeupGain.connect(this.shimmerGain);
        this.shimmerGain.connect(this.shimmerGate.gain); // Modulate upstream gate


        // Formant Filters (Parallel)
        // We create 3 Bandpass filters
        this.formantFilters = [];
        for (let i = 0; i < 3; i++) {
            const filter = ctx.createBiquadFilter();
            filter.type = 'bandpass';
            // Default initial values
            filter.frequency.value = 500 * (i + 1);
            filter.Q.value = 5.0; // Reasonable resonance

            // Connect Source Filter -> Filter -> Master Gain
            this.sourceFilter.connect(filter);
            filter.connect(this.masterGain);

            this.formantFilters.push(filter);
        }

        // --- UNVOICED PATH (Noise -> Filter -> Master) ---

        // Noise Buffer
        const bufferSize = ctx.sampleRate * 2; // 2 seconds of noise
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        // Noise Source (Looping Buffer)
        this.noiseSource = ctx.createBufferSource();
        this.noiseSource.buffer = buffer;
        this.noiseSource.loop = true;
        this.noiseSource.start();

        // Noise Filter (Dynamic)
        this.noiseFilter = ctx.createBiquadFilter();
        this.noiseFilter.type = 'highpass';
        this.noiseFilter.frequency.value = 4000;

        // Noise Gain
        this.noiseGain = ctx.createGain();
        this.noiseGain.gain.value = 0; // Start silent

        // Connect: Noise Source -> Noise Filter -> Noise Gain -> Master
        this.noiseSource.connect(this.noiseFilter);
        this.noiseFilter.connect(this.noiseGain);
        this.noiseGain.connect(this.masterGain);

        // --- ASPIRATION (Breath) ---
        // Mixes some high-passed noise into the output even when voiced
        this.aspirationGain = ctx.createGain();
        this.aspirationGain.gain.value = 0;

        // Connect Noise Filter -> Aspiration Gain -> Master
        this.noiseFilter.connect(this.aspirationGain);
        this.aspirationGain.connect(this.masterGain);

        // --- REVERB (Body/Room Cushion) ---
        // Create a simple impulse response
        const duration = 0.5;
        const decay = 2.0;
        const rate = ctx.sampleRate;
        const length = rate * duration;
        const impulse = ctx.createBuffer(2, length, rate);
        const left = impulse.getChannelData(0);
        const right = impulse.getChannelData(1);

        for (let i = 0; i < length; i++) {
            // Exponential decay noise
            const n = i / length;
            // Simple noise
            // Boost gain of impulse
            left[i] = (Math.random() * 2 - 1) * Math.pow(1 - n, decay) * 2.0;
            right[i] = (Math.random() * 2 - 1) * Math.pow(1 - n, decay) * 2.0;
        }

        this.reverbNode = ctx.createConvolver();
        this.reverbNode.buffer = impulse;

        this.reverbGain = ctx.createGain();
        this.reverbGain.gain.value = 0.3; // Wet level

        // Dry/Wet Mix (Master goes to dest AND reverb)
        this.masterGain.disconnect(this.analyser); // Re-route

        // Master -> Reverb -> ReverbGain -> Analyser
        this.masterGain.connect(this.reverbNode);
        this.reverbNode.connect(this.reverbGain);
        this.reverbGain.connect(this.analyser);

        // Master -> Analyser (Dry signal logic? Or mix?)
        // Let's mix Dry + Wet at the Analyser input
        this.masterGain.connect(this.analyser); // Dry

        this.analyser.connect(ctx.destination);
    }

    /*
     * Main Entry Point: Speak a sequence of phoneme codes
     * codes: string[] (e.g. ["H", "EH", "L", "OW"])
     */
    speak(phonemeString) {
        if (!this.isInitialized) return;

        const ctx = this.ctx;
        const now = ctx.currentTime + 0.1; // Start slighly in future
        let time = now;

        // Parse input string
        // 3. Make sure >, <, = are separate tokens if they are sticking to words
        // e.g. "AH>" -> "AH >"
        const processed = phonemeString
            .replace(/[,.]/g, " PAUSE ")
            .replace(/\s{2,}/g, " PAUSE ")
            .replace(/>/g, " > ")
            .replace(/</g, " < ")
            .replace(/=/g, " = ");

        const codes = processed.trim().toUpperCase().split(/\s+/);

        // Pitch State
        let currentPitch = this.baseFrequency;
        const pitchStep = 10; // Hz per step

        // Reset envelopes
        this.cutCheck(now);

        // Track context
        this.prevPhoneme = null;

        codes.forEach(code => {
            // Handle Control Tokens
            if (code === '>') {
                currentPitch += pitchStep;
                return;
            } else if (code === '<') {
                currentPitch -= pitchStep;
                return;
            } else if (code === '=') {
                currentPitch = this.baseFrequency;
                return;
            } else if (code.startsWith('&')) {
                // Singing Token: &C4, &A#3
                const hz = Synthesizer.noteToFreq(code);
                if (hz) currentPitch = hz;
                return;
            }

            const data = PHONEMES[code];
            if (!data) {
                console.warn(`Unknown phoneme: ${code}`);
                return;
            }

            // Duration: use default or fixed
            const baseDur = data.duration || 0.2;
            const safeSpeed = (Number.isFinite(this.speed) && this.speed > 0) ? this.speed : 1.0;
            const duration = baseDur / safeSpeed;

            // 1. STOP CLOSURE (Silence)
            // If this phoneme has a 'closure' property (e.g. Stops), insert silence first.
            if (data.closure) {
                const closureDur = data.closure / safeSpeed;
                this.schedulePhoneme({ type: 'silence' }, time, closureDur, 0); // Helper silence
                time += closureDur;
            }

            // Schedule the parameters
            this.schedulePhoneme(data, time, duration, currentPitch);

            // Update Context
            this.prevPhoneme = data; // store raw data for lookup next time

            // UI Callbacks (approximate timing via setTimeout)
            // Note: This is decoupled from audio thread, might drift slightly but okay for UI
            const timeUntilStart = (time - ctx.currentTime) * 1000;
            setTimeout(() => {
                if (this.currentPhonemeDisplay) this.currentPhonemeDisplay(code);
                if (this.formantDisplay) {
                    // Show targets
                    if (data.formants) this.formantDisplay(data.formants);
                }
            }, Math.max(0, timeUntilStart));

            time += duration;
        });

        // End: Fade out (Audio Scheduler - Sample Accurate)
        // End: Fade out (Exponential Release)
        // Use setTargetAtTime to match the Attack curves and avoid ramp glitches.
        // We start the fade AT 'time' (end of last phoneme).
        const fadeRate = 0.05; // Fast but smooth decay

        this.voicedGain.gain.setTargetAtTime(0, time, fadeRate);
        this.noiseGain.gain.setTargetAtTime(0, time, fadeRate);

        if (this.aspirationGain) {
            this.aspirationGain.gain.setTargetAtTime(0, time, fadeRate);
        }

        if (this.shimmerGate) {
            this.shimmerGate.gain.setTargetAtTime(0, time, fadeRate);
        }

        // HARD SILENCE (Kill Switch)
        // Ensure absolute zero after decay to stop "Percolator" noise
        const killTime = time + 0.5;
        this.voicedGain.gain.setValueAtTime(0, killTime);
        this.noiseGain.gain.setValueAtTime(0, killTime);
        if (this.shimmerGate) this.shimmerGate.gain.setValueAtTime(0, killTime);

        // Clear UI (Keep timeout only for Visuals)
        const totalTime = (killTime - ctx.currentTime) * 1000;
        setTimeout(() => {
            if (this.currentPhonemeDisplay) this.currentPhonemeDisplay("--");
        }, totalTime + 100);
    }

    // Force cut any hanging sounds
    cutCheck(time) {
        this.voicedGain.gain.cancelScheduledValues(time);
        this.noiseGain.gain.cancelScheduledValues(time);
        this.voicedGain.gain.setValueAtTime(0, time);
        this.noiseGain.gain.setValueAtTime(0, time);

        // Reset filter freqs to neutral
        this.formantFilters.forEach((f, i) => {
            f.frequency.cancelScheduledValues(time);
            f.frequency.setValueAtTime(500 * (i * 2 + 1), time); // 500, 1500, 2500
        });

        // Reset ShimmerGate to 1 (Open) for fresh start
        if (this.shimmerGate) {
            this.shimmerGate.gain.cancelScheduledValues(time);
            this.shimmerGate.gain.setValueAtTime(1.0, time);
        }
    }

    schedulePhoneme(data, startTime, duration, pitch) {
        const ctx = this.ctx;

        // Set Pitch Target
        if (pitch && this.voicedSource) {
            if (Number.isFinite(pitch) && Number.isFinite(startTime)) {
                this.voicedSource.frequency.setTargetAtTime(pitch, startTime, 0.05);
            }
        }

        const attack = 0.05; // 50ms transition
        // const sustain = duration - attack;

        if (data.type === 'voiced') {
            // VOICED PATH ON
            this.voicedGain.gain.setTargetAtTime(data.amp || 1.0, startTime, 0.02);

            // HYBRID: VOICED FRICATIVES (V, Z, DH)
            // If a voiced sound ALSO has a noise filter, turn on noise too
            if (data.noiseFilter) {
                // Configure Filter
                if (data.noiseFilter.type === "highpass") {
                    this.noiseFilter.type = "highpass";
                    this.noiseFilter.frequency.setValueAtTime(data.noiseFilter.freq, startTime);
                    this.noiseFilter.Q.setValueAtTime(data.noiseFilter.Q, startTime);
                } else if (data.noiseFilter.type === "lowpass") {
                    this.noiseFilter.type = "lowpass";
                    this.noiseFilter.frequency.setValueAtTime(data.noiseFilter.freq, startTime);
                    this.noiseFilter.Q.setValueAtTime(data.noiseFilter.Q, startTime);
                } else {
                    this.noiseFilter.type = "bandpass";
                    this.noiseFilter.frequency.setValueAtTime(data.noiseFilter.freq, startTime);
                    this.noiseFilter.Q.setValueAtTime(data.noiseFilter.Q, startTime);
                }

                // Set Noise Gain (use ampNoise or fallback to main amp)
                const noiseLvl = data.ampNoise || 0.4;
                this.noiseGain.gain.setTargetAtTime(noiseLvl, startTime, 0.02);
            } else {
                // Formatting Vowel -> pure tone, silence noise
                this.noiseGain.gain.setTargetAtTime(0, startTime, 0.02);
            }

            // ASPIRATION ON (Subtle breath)
            if (Number.isFinite(this.breathAmount)) {
                this.aspirationGain.gain.setTargetAtTime(this.breathAmount, startTime, 0.05);
            }

            // Ramp Formants (Smooth Coarticulation OR Locus Transition)
            if (data.formants) {
                // Check if simple array [F1, F2, F3] or Trajectory [[Start], [End]]
                const isTrajectory = Array.isArray(data.formants[0]);

                this.formantFilters.forEach((filter, i) => {
                    let startFreq = null;
                    let targetFreq = null;

                    if (isTrajectory) {
                        // Trajectory: Start -> End
                        // e.g. AY: AA -> IY
                        // Start immediate, ramp to end over duration
                        startFreq = data.formants[0][i];
                        targetFreq = data.formants[1][i];
                    } else {
                        // Static: Single Target
                        targetFreq = data.formants[i];
                    }

                    // LOCUS THEORY CHECK
                    // If moving from Stop -> Vowel, start F2/F3 at specific locus
                    // This overrides the natural start of the vowel/diphthong
                    if (this.prevPhoneme && this.prevPhoneme.locus && this.prevPhoneme.type === 'stop') {
                        if (i === 1 && this.prevPhoneme.locus[0]) startFreq = this.prevPhoneme.locus[0];
                        if (i === 2 && this.prevPhoneme.locus[1]) startFreq = this.prevPhoneme.locus[1];
                        if (i === 0) startFreq = 200; // Simulated F1 rise from closure
                    }

                    // Apply
                    if (startFreq) {
                        // Hard start
                        filter.frequency.setValueAtTime(startFreq, startTime);

                        if (isTrajectory) {
                            // GLIDE to target (Diphthong)
                            // ISSUE: If startFreq was overridden by LOCUS (Stop), we are ramping 
                            // from CONSONANT LOCUS directly to DIPHTHONG END (UW). 
                            // We miss the DIPHTHONG START (AO).

                            const diphthongStart = data.formants[0][i];

                            if (startFreq !== diphthongStart) {
                                // Locus is active. We need to recover to the vowel start first.
                                // 1. Locus -> Diphthong Start (Fast transition, e.g. 50ms)
                                const transitionTime = 0.05;
                                filter.frequency.linearRampToValueAtTime(diphthongStart, startTime + transitionTime);

                                // 2. Diphthong Start -> Diphthong End (Remaining time)
                                filter.frequency.linearRampToValueAtTime(targetFreq, startTime + duration);
                            } else {
                                // Standard Diphthong (No consonant context)
                                // Just glide Start -> End
                                filter.frequency.linearRampToValueAtTime(targetFreq, startTime + duration);
                            }
                        } else {
                            // Static Target (Monophthong)
                            // ISSUE: setTargetAtTime with 0.03 can be too slow for large interval jumps (e.g. K->UW)
                            // causing the vowel to sound wrong for the first 100ms.
                            // FIX: Use same Linear Recovery (0.05s) as diphthongs.

                            if (startFreq !== targetFreq) {
                                // Locus Recovery
                                const transitionTime = 0.05;
                                filter.frequency.linearRampToValueAtTime(targetFreq, startTime + transitionTime);
                            } else {
                                // No Locus, just set directly (probably already handled by startFreq setValue? Not if startFreq was null)
                                // If we are here, startFreq WAS set.
                                // Just hold it? Or drift slightly?
                                // Let's Ensure it stays at target.
                                filter.frequency.setValueAtTime(targetFreq, startTime);
                            }
                        }
                    } else {
                        // No specific start (Standard Coarticulation)
                        // Just slide to target from wherever we are
                        // Time constant 0.04 ~= 120ms to reach target
                        filter.frequency.setTargetAtTime(targetFreq, startTime, 0.04);
                    }

                    // Bandwidths (simplify: use static or first frame)
                    if (data.bandwidths && data.bandwidths[i]) {
                        const freqForQ = targetFreq || 500; // Approx
                        const q = freqForQ / data.bandwidths[i];
                        filter.Q.setTargetAtTime(q, startTime, 0.04);
                    }
                });
            }

        } else if (data.type === 'unvoiced') {
            // VOICED PATH OFF, NOISE ON
            this.voicedGain.gain.setTargetAtTime(0, startTime, 0.02);
            this.noiseGain.gain.setTargetAtTime(data.amp || 0.8, startTime, 0.02);

            // ASPIRATION OFF (Main noise handles it)
            this.aspirationGain.gain.setTargetAtTime(0, startTime, 0.02);

            // Configure Noise Filter
            if (data.noiseFilter) {
                this.noiseFilter.type = data.noiseFilter.type;
                this.noiseFilter.frequency.setValueAtTime(data.noiseFilter.freq, startTime);
                this.noiseFilter.Q.setValueAtTime(data.noiseFilter.Q, startTime);
            }
        } else if (data.type === 'silence') {
            this.voicedGain.gain.setTargetAtTime(0, startTime, 0.01);
            this.noiseGain.gain.setTargetAtTime(0, startTime, 0.01);
            this.aspirationGain.gain.setTargetAtTime(0, startTime, 0.01);
            if (this.shimmerGate) this.shimmerGate.gain.setTargetAtTime(1.0, startTime, 0.01);
        } else if (data.type === 'stop') {
            // VOICED OFF IMMEDIATELY
            this.voicedGain.gain.setValueAtTime(0, startTime);

            // NOISE CONFIG
            if (data.noiseFilter) {
                this.noiseFilter.type = data.noiseFilter.type;
                this.noiseFilter.frequency.setValueAtTime(data.noiseFilter.freq, startTime);
                this.noiseFilter.Q.setValueAtTime(data.noiseFilter.Q, startTime);
            }

            // PERCUSSIVE ENVELOPE (Burst)
            // 1. Silence start
            this.noiseGain.gain.setValueAtTime(0, startTime);
            // 2. Instant Attack (adjustable or 5ms default)
            const attackTime = data.attack || 0.005;
            this.noiseGain.gain.linearRampToValueAtTime(data.amp || 1.0, startTime + attackTime);
            // 3. Fast Decay to near silence
            this.noiseGain.gain.exponentialRampToValueAtTime(0.001, startTime + (data.duration || 0.05));

            // 4. ASPIRATION TAIL (Pre-voicing air)
            // If VOT > 0, we blast some aspirationGain AFTER the burst
            if (data.vot && this.aspirationGain) {
                // Wait for burst to subside slightly?
                const burstEnd = startTime + (data.duration || 0.04);

                // Attack
                this.aspirationGain.gain.setValueAtTime(0, burstEnd);
                this.aspirationGain.gain.linearRampToValueAtTime(0.3, burstEnd + 0.01);
                // Decay
                this.aspirationGain.gain.linearRampToValueAtTime(0, burstEnd + data.vot);
            }
        }
    }
    // --- UTILS ---
    static noteToFreq(note) {
        // Simple ABC Parser: C4, A#3, Gb5
        // &C4 -> C4
        const clean = note.replace('&', '').toUpperCase();

        const NOTES = { 'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11 };

        const match = clean.match(/^([A-G])([#B]?)(-?\d+)?$/);
        if (!match) return null;

        let semi = NOTES[match[1]];

        // Accidental
        if (match[2] === '#') semi += 1;
        if (match[2] === 'B') semi -= 1; // 'b' becomes 'B' in upper

        // Octave (Default 4)
        const oct = match[3] ? parseInt(match[3]) : 4;

        // A4 = 9 + (4+1)*12 = 69 MIDI
        // Formula: NoteVal + (Oct + 1) * 12
        const midi = semi + (oct + 1) * 12;

        // Grid relative to A4 (69 = 440Hz)
        const diff = midi - 69;
        return 440 * Math.pow(2, diff / 12);
    }
}
