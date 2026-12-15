# Architecture

> To be completed once the model and build path are chosen.

## Overview

```
[ User ] → [ Frontend (e.g. Gradio) ] → [ Backend / service layer ] → [ ai/ inference ] → [ Small LLM (loaded at runtime) ]
```

## Components

| Component | Folder | Technology | Owner subteam |
|---|---|---|---|
| UI | `frontend/` | | Frontend |
| API / service | `backend/` | | Backend |
| Inference | `ai/` | | AI/ML |
| Tests & CI | `tests/`, `.github/` | pytest, ruff, GitHub Actions | QA & DevOps |

## Deployment

<e.g. Hugging Face Spaces (optional)>
