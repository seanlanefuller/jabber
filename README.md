# Speech Synthesis Lab - Technical Design & Reference

## Overview
This application is a **Formant Synthesizer**, which means it generates speech by simulating the physics of the human vocal tract rather than playing back recorded samples. It uses the **Web Audio API** to construct a complex audio graph of oscillators (vocal cords), noise generators (turbulence), and filters (mouth/throat resonances).

## System Architecture

The audio engine (`Synthesizer.js`) is built on a **Source-Filter Model**.

### 1. The Sources (Excitation)
The sound starts with raw energy:
*   **Voiced Source (`Sawtooth Oscillator`)**: Simulates the buzzing of vocal cords. It provides the pitch (Fundamental Frequency) and harmonics.
    *   *Humanization*: The pitch is modulated by low-frequency noise (Jitter) to create organic instability.
*   **Shimmer Gate**: A GainNode upstream of the main envelope that adds amplitude instability (Shimmer) without leaking noise during silence.
*   **Unvoiced Source (`Noise Buffer`)**: A loop of random noise simulating air turbulence for whispers and hissed sounds (S, F, H).
*   **Aspiration (`Filtered Noise`)**: Subtle breath noise mixed into voiced sounds to make them feel "breathy".

### 2. The Filters (The Vocal Tract)
The raw sound is sculpted by filters:
*   **Source Filter (`Lowpass`)**: Softens the harsh electronic buzz of the sawtooth wave to sound more like a glottal pulse.
*   **Formant Filters (`3x Parallel Bandpass`)**: These are the most critical components. They represent the resonant frequencies of the mouth and throat. By moving these three frequencies (**F1, F2, F3**), we create different vowels.
*   **Noise Filters (`Highpass/Bandpass`)**: Shape the white noise into specific consonants (e.g., "S" is high-frequency hiss, "SH" is mid-frequency).

### 3. The Audio Graph
```mermaid
graph TD
    subgraph Excitation
        LFO[LFO (Vibrato)] -->|Freq Mod| osc[Voiced Source (Sawtooth)]
        Jitter[Jitter (Filtered Noise)] -->|Freq Mod| osc
        
        osc --> ShimmerGate[Shimmer Gate (VCA)]
        Shimmer[Shimmer (Filtered Noise)] -->|Amp Mod| ShimmerGate
        
        ShimmerGate --> VoicedEnv[Voiced Envelope (VCA)]
        
        NoiseSource[Noise Source] --> NoiseFilter[Fricative Filter]
        NoiseFilter --> NoiseEnv[Noise Envelope (VCA)]
    end

    subgraph "Vocal Tract (Filters)"
        VoicedEnv --> SourceTilt[Lowpass Filter]
        SourceTilt --> F1[Formant 1 (Bandpass)]
        SourceTilt --> F2[Formant 2 (Bandpass)]
        SourceTilt --> F3[Formant 3 (Bandpass)]
    end

    subgraph Output
        F1 --> Master[Master Gain]
        F2 --> Master
        F3 --> Master
        NoiseEnv --> Master
        
        Master --> Reverb[Convolution Reverb]
        Master --> Analyser[Visualizer]
        Reverb --> Analyser
        Analyser --> Spk[Speakers]
    end
```

---

## Phoneme Synthesis Reference

Each phoneme is synthesized uniquely based on its type.

### 1. Vowels (Monophthongs)
**Synthesis Method**: Pure Formant Synthesis.
The `Voiced Source` is active. The three `Formant Filters` are set to specific static frequencies.
*   **Features**: Sustained voicing, steady-state target.

| Code | Example | Synthesis Details |
|------|---------|-------------------|
| **AA** | H**o**t | High F1, Low F2. Open jaw sound. |
| **AE** | C**a**t | Bright, forward vowel. |
| **AH** | C**u**t | Neutral, central vowel. |
| **AO** | D**o**g | Deep, back vowel. |
| **EH** | B**e**d | Mid-front vowel. |
| **ER** | B**ir**d | **R-Colored**. Uniquely low F3 (close to F2). |
| **IH** | S**i**t | Short, high-front vowel. |
| **IY** | S**ee** | Very low F1, very high F2. The "brightest" vowel. |
| **UH** | B**oo**k | Relaxed back vowel. |
| **UW** | T**oo**l | Low F1 and F2. Lips are rounded (lowering all resonances). |

### 2. Diphthongs (Gliding Vowels)
**Synthesis Method**: Dynamic Trajectories.
Instead of a single target, these phonemes have a **Start Vector** and an **End Vector**. The engine interpolates (slides) the formants from start to end over the duration of the sound.

| Code | Example | Trajectory |
|------|---------|------------|
| **AY** | L**i**fe | Slides from **AA** (Open) to **IY** (Bright). |
| **OW** | G**o** | Slides from **AO** (Back) to **UW** (Rounded). |
| **EY** | S**ay** | Slides from **EH** (Mid) to **IY** (High). |
| **AW** | C**ow** | Slides from **AA** (Open) to **UW** (Rounded). |
| **OY** | B**oy** | Slides from **AO** (Back) to **IY** (Bright). |

### 3. Fricatives (Turbulence)
**Synthesis Method**: Subtractive Noise.
The `Voiced Source` is silent. The `Noise Source` is passed through a specific filter to shape the hiss.

| Code | Example | Filter Strategy |
|------|---------|-----------------|
| **S**  | **S**ee | **Highpass @ 4000Hz**. Sharp, high-frequency hiss. |
| **SH** | **Sh**e | **Bandpass @ 2500Hz**. Thicker, mid-range "shushing" noise. |
| **F**  | **F**ee | **Highpass @ 2000Hz**. Weak, broadband air. |
| **H**  | **H**e  | **Bandpass @ 1000Hz**. Hollow, throat-based air. |
| **TH** | **Th**in | **Highpass @ 5000Hz**. Very high, weak dental airflow. |

### 4. Hybrid Consonants (Voiced Fricatives)
**Synthesis Method**: Mixed Source.
Both the `Voiced Source` (Tone) and `Noise Source` (Buzz) are active simultaneously.

| Code | Example | Synthesis Details |
|------|---------|-------------------|
| **Z**  | **Z**oo | Underlying vocal tone + High-frequency "S" hiss. |
| **V**  | **V**est | Underlying vocal tone + Broadband "F" noise. |
| **DH** | **Th**en | Underlying vocal tone + High "TH" noise. |

### 5. Approximants (Semi-Vowels)
**Synthesis Method**: Rapid Formant Transitions.
Synthesized exactly like vowels but with much faster duration and steeper formant curves.

| Code | Example | Synthesis Details |
|------|---------|-------------------|
| **L**  | **L**ight | Complex formants, similar to vowels. |
| **W**  | **W**in | Starts with extreme lip rounding (like UW) and snaps open. |
| **R**  | **R**ed | Low F3, similar to "ER" but acts as a consonant onset. |
| **M**  | **M**ap | **Nasal**. Approximated by low F1 and dampened high freqs. |
| **N**  | **N**ap | **Nasal**. Similar to M but different F2 locus. |

### 6. Plosives (Stops)
**Synthesis Method**: Physics Simulation (4 Stages).
1.  **Closure**: Silence (Air pressure builds up).
2.  **Burst**: Instant trigger of the Noise Envelope (Explosion).
3.  **Aspiration (VOT)**: Short tail of breath before the next vowel source starts.
4.  **Locus Transition**: The *next* vowel's formants are bent at the start to point towards the "Locus" of the consonant (e.g., 'D' points F2 to 1800Hz).

| Code | Example | Burst Characteristics |
|------|---------|-----------------------|
| **T**  | **T**op | **High Freq**. Sharp click. High VOT (breathy release). |
| **P**  | **P**ot | **Low Freq**. Dull "thud". Modest VOT. |
| **K**  | **C**at | **Mid Freq**. "Velar Pinch" transition (F2/F3 meet). |
| **D**  | **D**og | **High Freq**. Voiced (VOT is 0). |
| **B**  | **B**at | **Low Freq**. Voiced (VOT is 0). |
| **G**  | **G**o  | **Mid Freq**. Voiced (VOT is 0). |

## Special Features

### The Code ("I am Alive")
To synthesize the word "Code" (`K OW D`):
1.  **K**: Silence -> Burst @ 1500Hz -> Aspiration.
2.  **OW**: Formants start at `AO` position, but F2/F3 are bent by the previous `K`'s velar pinch locus.
3.  **Glide**: As `OW` plays, formants slide from `AO` to `UW`.
4.  **D**: Sudden stop of sound -> weak burst.

### Singing Engine
The synthesizer accepts ABC notation tokens in the input stream (e.g., `&C4`, `&A#3`) to instantly retune the oscillators without breaking the phonetic flow.
