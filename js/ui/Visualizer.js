export class Visualizer {
    constructor(scopeId, spectrumId) {
        this.scopeCanvas = document.getElementById(scopeId);
        this.spectrumCanvas = document.getElementById(spectrumId);

        this.scopeCtx = this.scopeCanvas.getContext('2d');
        this.spectrumCtx = this.spectrumCanvas.getContext('2d');

        this.analyser = null;
        this.bufferLength = 0;
        this.dataArrayTime = null;
        this.dataArrayFreq = null;
        this.isRunning = false;

        this.resize();
        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        // Fix for blur: Set internal resolution to match display size
        const scopeRect = this.scopeCanvas.parentElement.getBoundingClientRect();
        this.scopeCanvas.width = scopeRect.width;
        this.scopeCanvas.height = scopeRect.height;

        const specRect = this.spectrumCanvas.parentElement.getBoundingClientRect();
        this.spectrumCanvas.width = specRect.width;
        this.spectrumCanvas.height = specRect.height;
    }

    attach(analyser) {
        this.analyser = analyser;
        this.bufferLength = analyser.frequencyBinCount;
        this.dataArrayTime = new Uint8Array(this.bufferLength);
        this.dataArrayFreq = new Uint8Array(this.bufferLength);

        if (!this.isRunning) {
            this.isRunning = true;
            this.draw();
        }
    }

    draw() {
        if (!this.isRunning) return;
        requestAnimationFrame(() => this.draw());

        if (!this.analyser) return;

        // 1. Oscilloscope (Time Domain)
        this.analyser.getByteTimeDomainData(this.dataArrayTime);
        this.drawScope();

        // 2. Spectrum (Frequency Domain)
        this.analyser.getByteFrequencyData(this.dataArrayFreq);
        this.drawSpectrum();
    }

    drawScope() {
        const ctx = this.scopeCtx;
        const width = this.scopeCanvas.width;
        const height = this.scopeCanvas.height;
        const data = this.dataArrayTime;
        const bufferLen = this.bufferLength;

        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)'; // Trail effect
        ctx.fillRect(0, 0, width, height);

        ctx.lineWidth = 2;
        ctx.strokeStyle = '#00f3ff'; // Neon Cyan
        ctx.beginPath();

        const sliceWidth = width / bufferLen;
        let x = 0;

        for (let i = 0; i < bufferLen; i++) {
            const v = data[i] / 128.0;
            const y = v * height / 2;

            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);

            x += sliceWidth;
        }

        ctx.lineTo(width, height / 2);
        ctx.stroke();
    }

    drawSpectrum() {
        const ctx = this.spectrumCtx;
        const width = this.spectrumCanvas.width;
        const height = this.spectrumCanvas.height;
        const data = this.dataArrayFreq;
        const bufferLen = this.bufferLength;

        ctx.clearRect(0, 0, width, height);

        const barWidth = (width / bufferLen) * 2.5;
        let barHeight;
        let x = 0;

        for (let i = 0; i < bufferLen; i++) {
            barHeight = data[i] / 255 * height;

            // Gradient: Magenta to Cyan
            ctx.fillStyle = `rgb(${barHeight + 100}, 50, 200)`;
            if (barHeight > 0) {
                ctx.fillRect(x, height - barHeight, barWidth, barHeight);
            }

            x += barWidth + 1;
        }
    }
}
