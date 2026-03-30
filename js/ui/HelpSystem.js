import { PHONEMES } from '../audio/PhonemeData.js?v=40';

export class HelpSystem {
    constructor() {
        this.modal = document.getElementById('help-modal');
        this.openBtn = document.getElementById('help-btn');
        this.closeBtn = document.getElementById('close-help-btn');
        this.refContainer = document.getElementById('phoneme-reference');

        this.initListeners();
        this.populateReference();
    }

    initListeners() {
        this.openBtn.addEventListener('click', () => {
            this.modal.classList.remove('hidden');
            setTimeout(() => this.modal.classList.add('active'), 10);
        });

        this.closeBtn.addEventListener('click', () => {
            this.modal.classList.remove('active');
            setTimeout(() => this.modal.classList.add('hidden'), 500); // Wait for fade out
        });
    }

    populateReference() {
        // Create tags for each phoneme
        Object.keys(PHONEMES).forEach(key => {
            if (key === 'PAUSE') return;

            const tag = document.createElement('div');
            tag.className = 'ref-tag';
            tag.textContent = key;

            // Optional: Click to insert?
            // tag.addEventListener('click', () => { ... })

            this.refContainer.appendChild(tag);
        });
    }
}
