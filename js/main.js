import { Synthesizer } from './audio/Synthesizer.js';
import { Visualizer } from './ui/Visualizer.js';
import { HelpSystem } from './ui/HelpSystem.js';
import { Translator } from './utils/Translator.js';

document.addEventListener('DOMContentLoaded', () => {
    console.log("Speech Lab initializing...");

    // 1. Instantiate Subsystems
    const synth = new Synthesizer();
    const viz = new Visualizer('scope-canvas', 'spectrum-canvas');
    const help = new HelpSystem();
    const translator = new Translator();

    // 2. UI References
    const startScreen = document.getElementById('start-screen');
    const initBtn = document.getElementById('init-btn');
    const inputField = document.getElementById('phoneme-input');
    const playBtn = document.getElementById('play-btn');
    const clearBtn = document.getElementById('clear-btn');
    const presetList = document.getElementById('preset-list');

    // Status Elements
    const statusText = document.getElementById('status-text');
    const currentPhonemeEl = document.getElementById('current-phoneme');
    const f1Val = document.getElementById('f1-val');
    const f2Val = document.getElementById('f2-val');
    const f3Val = document.getElementById('f3-val');

    // Pitch Control
    const pitchSlider = document.getElementById('pitch-slider');
    const pitchVal = document.getElementById('pitch-val');

    if (pitchSlider) {
        pitchSlider.addEventListener('input', (e) => {
            const val = parseInt(e.target.value);
            pitchVal.textContent = val;
            synth.setPitch(val);
        });
    }

    // Advanced Controls
    const speedSlider = document.getElementById('speed-slider');
    const speedVal = document.getElementById('speed-val');
    const breathSlider = document.getElementById('breath-slider');
    const breathVal = document.getElementById('breath-val');
    const reverbSlider = document.getElementById('reverb-slider');
    const reverbVal = document.getElementById('reverb-val');
    const vibratoSlider = document.getElementById('vibrato-slider');
    const vibratoVal = document.getElementById('vibrato-val');

    if (speedSlider) {
        speedSlider.addEventListener('input', (e) => {
            const val = parseFloat(e.target.value);
            speedVal.textContent = val.toFixed(1);
            synth.setSpeed(val);
        });
    }
    if (breathSlider) {
        breathSlider.addEventListener('input', (e) => {
            // Breath is subtle, show 2 decimal places?
            const val = parseFloat(e.target.value);
            breathVal.textContent = val.toFixed(2);
            synth.setBreath(val);
        });
    }
    if (reverbSlider) {
        reverbSlider.addEventListener('input', (e) => {
            const val = parseFloat(e.target.value);
            reverbVal.textContent = val.toFixed(1);
            synth.setReverb(val);
        });
    }
    if (vibratoSlider) {
        vibratoSlider.addEventListener('input', (e) => {
            const val = parseFloat(e.target.value);
            vibratoVal.textContent = val.toFixed(1);
            synth.setVibrato(val);
            synth.setVibrato(val);
        });
    }



    // 3. Audio Initialization (Click to start)
    initBtn.addEventListener('click', async () => {
        try {
            statusText.innerText = "Initializing Audio Engine...";
            await synth.initialize();

            // Connect Visualizer
            if (synth.analyser) {
                viz.attach(synth.analyser);
            }

            // UI Transitions
            startScreen.classList.remove('active');
            document.body.classList.add('initialized');
            statusText.innerText = "System Ready. Standing by.";

            // Setup Callbacks
            synth.setCallbacks(
                (phoneme) => {
                    // Update Phoneme Display
                    currentPhonemeEl.innerText = phoneme;
                    if (phoneme !== "--") {
                        statusText.innerText = "Synthesizing...";
                        currentPhonemeEl.style.textShadow = "0 0 20px #bc13fe";
                    } else {
                        statusText.innerText = "System Ready.";
                        currentPhonemeEl.style.textShadow = "none";
                    }
                },
                (formants) => {
                    // Update Formant Readout
                    f1Val.innerText = Math.round(formants[0]) || 0;
                    f2Val.innerText = Math.round(formants[1]) || 0;
                    f3Val.innerText = Math.round(formants[2]) || 0;
                }
            );

        } catch (e) {
            console.error(e);
            statusText.innerText = "Error: Audio Context Failed.";
        }
    });

    // 4. Input Handling
    playBtn.addEventListener('click', () => {
        const text = inputField.value;
        if (!text) return;

        synth.speak(text);
    });

    clearBtn.addEventListener('click', () => {
        inputField.value = "";
    });

    // 5. Presets
    const presets = [
        { label: "Hello", code: "H EH L OW" },
        { label: "Welcome", code: "W EH L K AH M" },
        { label: "Speech Synthesis", code: "S P IY CH   S IH N TH AH S IH S" }, // Approx
        { label: "Formants (Vowels)", code: "AA IY UW EH AO" },
        { label: "Robotic Count", code: "W AH N   T UW   TH R IY" },
        { label: "I Am Alive", code: "AY AE M   AH L AY V   IH N S AY D   DH AH   K OW D" },
        { label: "Singing (Mary Had a Little Lamb)", code: "&E3 M AH &D3 R EH &C3 H AH D &D3 AH &E3 L IH T UH L &E3 L AH M" }
    ];

    presets.forEach(p => {
        const item = document.createElement('div');
        item.className = 'preset-item';
        item.innerText = `${p.label} [${p.code}]`;
        item.addEventListener('click', () => {
            inputField.value = p.code;
        });
        presetList.appendChild(item);
    });

    // 6. Translation
    const englishInput = document.getElementById('english-input');
    const translateBtn = document.getElementById('translate-btn');

    if (translateBtn && englishInput) {
        translateBtn.addEventListener('click', () => {
            const text = englishInput.value;
            if (!text) return;

            const phonemes = translator.translate(text);
            inputField.value = phonemes;

            // Optional: Auto-play?
            // synth.speak(phonemes);
        });
    }
});
