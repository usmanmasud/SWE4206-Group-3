# ai/ — AI / ML Engineering Subteam

Model loading and inference code lives here.

Responsibilities:
- Verify the selected model's source and open-source license.
- Write the inference script (e.g. `inference.py`) that loads the model **at runtime** from Hugging Face / Ollama.
- Optimize generation settings (max tokens, temperature, quantization, CPU/GPU).
- Document model capabilities and limitations in `docs/model-research/`.

⚠️ Do not save or commit model weights in this folder.
