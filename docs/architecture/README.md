# Architecture

```
┌──────────────────────┐   HTTP/JSON    ┌───────────────────────────┐
│ Frontend             │ ─────────────▶ │ Backend API (Express)     │
│ React 19 + Vite +    │  POST /api/chat│  parseMessage → intent    │
│ TypeScript, Tailwind │  GET /api/health  chatService              │
│ Zustand, Axios       │ ◀───────────── │  examRepository ──────────┼──▶ PostgreSQL (or sample JSON)
└──────────────────────┘                │  studyContent / studyPlan │
                                        │  modelClient (timeout,    │   HTTP (OpenAI-style API,
                                        │   1 retry, JSON schema) ──┼──▶ local llama-server
                                        └───────────────────────────┘       └─ GRAFT-1B-Agentic Q6_K GGUF
```

## Components

| Component | Folder | Technology | Owner subteam |
|---|---|---|---|
| Chat UI | `frontend/` | React 19, Vite, TypeScript, Tailwind CSS 4, Zustand, Axios, Vitest | Frontend |
| API / service | `backend/src/` | Node.js, Express 5, pg, node:test, PGlite | Backend |
| Database schema | `exam_assistant.sql` | PostgreSQL | Backend |
| Model setup & smoke test | `ai/` | llama.cpp `llama-server`, GRAFT-1B-Agentic GGUF | AI/ML |
| Tests, QA & CI | `tests/`, `testing/`, `docs/qa/`, `.github/` | pytest, ruff, GitHub Actions | QA & DevOps |

## Design Decisions

- **Facts vs. generation:** exam date, time and venue always come from the database. The model only writes study tips and plans, so it cannot get exam facts wrong.
- **Local model:** llama.cpp serves the model on `127.0.0.1:8080`, so no data leaves the machine and no paid or proprietary API is used.
- **Weights loaded at runtime:** the GGUF file is downloaded separately and git-ignored. CI never downloads it and mocks the model in tests.
- **Graceful degradation:** if the model is offline, exam lookup still works and the UI shows "Local AI Offline".
