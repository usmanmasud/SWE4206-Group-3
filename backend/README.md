# backend/ — Backend & API Engineering Subteam

Service layer that wraps the model (e.g. FastAPI, Flask, or an Ollama service).

Responsibilities:
- Expose the model through clean functions or API endpoints.
- Validate inputs (empty, too long, invalid) and return clear errors.
- Make sure model weights load dynamically at runtime.
- Maintain `requirements.txt`.
