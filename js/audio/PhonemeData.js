/**
 * Phoneme Database
 * Formant frequencies based on average male vocal tract.
 * 
 * Structure:
 * type: 'voiced' | 'unvoiced' | 'stop' (not fully implemented yet)
 * formants: [F1, F2, F3] (in Hz) - for voiced sounds
 * bandwidths: [B1, B2, B3] (in Hz) - bandwidth of the formants
 * amp: 0.0 - 1.0 (relative amplitude)
 * duration: default duration in seconds
 */

export const PHONEMES = {
    // --- VOWELS (Monophthongs) ---

    // AA 'hot' /ɑ/
    "AA": {
        type: "voiced",
        formants: [730, 1090, 2440],
        bandwidths: [80, 100, 120],
        amp: 1.0,
        duration: 0.25
    },
    // AE 'cat' /æ/
    "AE": {
        type: "voiced",
        formants: [660, 1720, 2410],
        bandwidths: [70, 100, 120],
        amp: 0.95,
        duration: 0.25
    },
    // AH 'cut' /ʌ/
    "AH": {
        type: "voiced",
        formants: [640, 1190, 2390],
        bandwidths: [80, 100, 120],
        amp: 0.9,
        duration: 0.2
    },
    // AO 'dog' /ɔ/
    "AO": {
        type: "voiced",
        formants: [570, 840, 2410],
        bandwidths: [80, 90, 120],
        amp: 0.95,
        duration: 0.25
    },
    // EH 'bed' /ɛ/
    "EH": {
        type: "voiced",
        formants: [530, 1840, 2480],
        bandwidths: [60, 90, 120],
        amp: 0.9,
        duration: 0.2
    },
    // ER 'bird' /ɝ/ (R-colored)
    "ER": {
        type: "voiced",
        formants: [490, 1350, 1690], // Lower F3 is characteristic of 'r'
        bandwidths: [70, 100, 120],
        amp: 0.85,
        duration: 0.3
    },
    // IH 'sit' /ɪ/
    "IH": {
        type: "voiced",
        formants: [390, 1990, 2550],
        bandwidths: [50, 100, 140],
        amp: 0.85,
        duration: 0.15
    },
    // IY 'eat' /i/
    "IY": {
        type: "voiced",
        formants: [270, 2290, 3010],
        bandwidths: [50, 100, 150],
        amp: 0.8,
        duration: 0.25
    },
    // UH 'book' /ʊ/
    "UH": {
        type: "voiced",
        formants: [440, 1020, 2240],
        bandwidths: [80, 100, 120],
        amp: 0.85,
        duration: 0.15
    },
    // UW 'tool' /u/
    "UW": {
        type: "voiced",
        // F1, F2 are low
        formants: [300, 870, 2240],
        bandwidths: [60, 80, 100],
        amp: 0.85,
        duration: 0.25
    },

    // --- DIPHTHONGS ---
    // Defined as [StartVector, EndVector] for trajectory synthesis

    // OW 'go' /oʊ/ (AO -> UW)
    "OW": {
        type: "voiced",
        formants: [
            [570, 840, 2410], // Start: AO
            [300, 870, 2240]  // End: UW
        ],
        bandwidths: [60, 90, 120],
        amp: 0.9,
        duration: 0.25
    },
    // EY 'say' /eɪ/ (EH -> IY)
    "EY": {
        type: "voiced",
        formants: [
            [530, 1840, 2480], // Start: EH
            [290, 2200, 3000]  // End: IY (Near)
        ],
        bandwidths: [60, 90, 120],
        amp: 0.9,
        duration: 0.25
    },
    // AY 'my' /aɪ/ (AA -> IY)
    "AY": {
        type: "voiced",
        formants: [
            [730, 1090, 2440], // Start: AA
            [300, 2200, 3000]  // End: IY
        ],
        bandwidths: [80, 100, 120],
        amp: 0.9,
        duration: 0.3
    },
    // AW 'cow' /aʊ/ (AA -> UW)
    "AW": {
        type: "voiced",
        formants: [
            [730, 1090, 2440], // Start: AA
            [300, 870, 2240]   // End: UW
        ],
        bandwidths: [80, 100, 120],
        amp: 0.9,
        duration: 0.3
    },
    // OY 'boy' /ɔɪ/ (AO -> IY)
    "OY": {
        type: "voiced",
        formants: [
            [570, 840, 2410], // Start: AO
            [300, 2200, 3000] // End: IY
        ],
        bandwidths: [80, 100, 120],
        amp: 0.9,
        duration: 0.3
    },

    // --- CONSONANTS (Voiced Approximants) ---
    // Similar to vowels but faster transitions

    // L 'light'
    "L": {
        type: "voiced",
        formants: [360, 1050, 2800],
        bandwidths: [50, 100, 100],
        amp: 0.8,
        duration: 0.1
    },
    // W 'win'
    "W": {
        type: "voiced",
        formants: [300, 600, 2200],
        bandwidths: [50, 80, 100],
        amp: 0.8,
        duration: 0.1
    },
    // R 'red'
    "R": {
        type: "voiced",
        formants: [350, 1050, 1500], // Low F3
        bandwidths: [60, 90, 100],
        amp: 0.8,
        duration: 0.1
    },
    // M 'map' (Nasal - approximates with formants, ideally needs anti-resonances)
    "M": {
        type: "voiced",
        formants: [250, 1100, 2500], // F1 is very low and strong
        bandwidths: [70, 150, 200],
        amp: 0.7,
        duration: 0.1
    },
    // N 'nap'
    "N": {
        type: "voiced",
        formants: [250, 1500, 3000],
        bandwidths: [70, 150, 200],
        amp: 0.7,
        duration: 0.1
    },

    // --- CONSONANTS (Unvoiced / Noise) ---
    // These use the noise source passed through filters

    // S 'see' (High freq noise)
    "S": {
        type: "unvoiced",
        noiseFilter: { type: "highpass", freq: 4000, Q: 0.5 },
        amp: 0.6,
        duration: 0.1
    },
    // SH 'she' (Mid-high freq noise)
    "SH": {
        type: "unvoiced",
        noiseFilter: { type: "bandpass", freq: 2500, Q: 1.0 },
        amp: 0.7,
        duration: 0.15
    },
    // F 'fee' (Broadband but weaker)
    "F": {
        type: "unvoiced",
        noiseFilter: { type: "highpass", freq: 2000, Q: 0.1 },
        amp: 0.5,
        duration: 0.1
    },
    // H 'he' (Glottal fricative)
    "H": {
        type: "unvoiced",
        noiseFilter: { type: "bandpass", freq: 1000, Q: 0.1 },
        amp: 0.5,
        duration: 0.08
    },

    // --- VOICED FRICATIVES ---
    // Z 'zoo' (Voiced S - Mix of tone and noise)
    // Modeled here as unvoiced with low filter for simplicity, or we could add a new type.
    // For now, let's treat as 'unvoiced' noise but maybe we need mixed source support later.
    // Ideally: type: 'voiced' + noise. But engine supports one or other.
    // Workaround: Use 'voiced' type (tone) but simpler, or 'unvoiced' (noise).
    // Better: 'voiced' type implies tone. Let's make Z a voiced sound with high formants to simulate the buzz, or just use noise.
    // Let's stick to noise for S/SH, and noise for Z/V for now implies whispered Z/V. 
    // BUT the dictionary says 'IH Z'.
    // Let's define Z as a 'voiced' approximation (using formants) or 'unvoiced'.
    // Actually, simple formant synths often approximate Z/V as just voiced with different formants, or noise.
    // Let's try 'unvoiced' but with lower freq noise to distinguish from S.
    // Z 'zoo' (Voiced Fricative)
    "Z": {
        type: "voiced",
        formants: [350, 1500, 2500], // Mix of neutral + buzz
        bandwidths: [60, 100, 120],
        noiseFilter: { type: "highpass", freq: 4000, Q: 0.5 }, // High hiss
        amp: 0.8,
        ampNoise: 0.5, // Mix level
        duration: 0.1
    },
    // V 'vest' (Voiced Fricative)
    "V": {
        type: "voiced",
        formants: [290, 800, 2200], // Low, muddy formants like 'W' but buzzy
        bandwidths: [60, 100, 120],
        noiseFilter: { type: "lowpass", freq: 1500, Q: 0.5 },
        amp: 0.8,
        ampNoise: 0.5,
        duration: 0.1
    },
    // TH 'thin' (Unvoiced Dental)
    "TH": {
        type: "unvoiced",
        noiseFilter: { type: "highpass", freq: 5000, Q: 0.5 },
        amp: 0.4,
        duration: 0.1
    },
    // DH 'then' (Voiced Dental)
    "DH": {
        type: "voiced",
        formants: [250, 1300, 2500],
        bandwidths: [60, 100, 120],
        noiseFilter: { type: "lowpass", freq: 1000, Q: 0.5 },
        amp: 0.8,
        ampNoise: 0.4,
        duration: 0.08
    },
    // CH 'church' (Affricate - Stop + Fricative)
    "CH": {
        type: "stop", // Percussive start
        noiseFilter: { type: "bandpass", freq: 2500, Q: 1.0 },
        amp: 0.8,
        duration: 0.2,
        attack: 0.01 // Slightly slower attack than K/T
    },
    // JH 'judge' (Voiced affricate)
    "JH": {
        type: "stop",
        noiseFilter: { type: "lowpass", freq: 1500, Q: 1.0 },
        amp: 0.8,
        duration: 0.1
    },

    // --- STOPS (Plosives) ---
    // Short bursts of noise.

    // T 'top' (Alveolar - High freq burst)
    "T": {
        type: "stop",
        noiseFilter: { type: "highpass", freq: 4000, Q: 1.0 },
        amp: 1.8,
        duration: 0.05,
        attack: 0.001,
        closure: 0.05, // Silence before burst
        locus: [1800, 2800], // F2 -> 1800, F3 -> 2800 (Alveolar)
        vot: 0.04 // Voice Onset Time (Aspiration duration)
    },
    // P 'pot' (Bilabial - Lower freq burst)
    "P": {
        type: "stop",
        noiseFilter: { type: "lowpass", freq: 900, Q: 1.0 },
        amp: 1.1,
        duration: 0.04,
        attack: 0.002,
        closure: 0.05,
        locus: [700, 2000], // Low rising transitions
        vot: 0.03
    },
    // K 'cat' (Velar - Mid freq burst)
    "K": {
        type: "stop",
        noiseFilter: { type: "bandpass", freq: 1500, Q: 1.5 },
        amp: 1.1,
        duration: 0.05,
        attack: 0.002,
        closure: 0.05,
        locus: [3000, 3100], // Velar Pinch (F2/F3 meet)
        vot: 0.05
    },
    // D 'dog' (Voiced Alveolar)
    "D": {
        type: "stop",
        noiseFilter: { type: "highpass", freq: 3000, Q: 0.5 },
        amp: 0.8,
        duration: 0.04,
        closure: 0.04,
        locus: [1800, 2800],
        vot: 0 // Voiced, so immediate
    },
    // B 'bat'
    "B": {
        type: "stop",
        noiseFilter: { type: "lowpass", freq: 600, Q: 0.5 },
        amp: 0.8,
        duration: 0.04,
        closure: 0.04,
        locus: [700, 2000],
        vot: 0
    },
    // G 'go'
    "G": {
        type: "stop",
        noiseFilter: { type: "bandpass", freq: 1200, Q: 1.0 },
        amp: 0.8,
        duration: 0.05,
        closure: 0.04,
        locus: [3000, 3100],
        vot: 0
    },

    // --- SPECIAL ---
    "PAUSE": {
        type: "silence",
        duration: 0.4 // Increased from 0.1 for better word refaration
    }
};
