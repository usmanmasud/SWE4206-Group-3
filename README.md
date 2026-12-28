# SWE4206 Group 3 — AI Exam Assistant

> **Course:** SWE4206 – Open-Source Software Development and Applications
> **Group:** 3 (registration numbers ending in 4 or 5)

An AI-powered exam assistant for university students, built around the
[GRAFT-1B-Agentic](https://huggingface.co/SmallAICreator/GRAFT-1B-Agentic)
open-source small language model (~1B parameters, Apache-2.0). The model runs
**locally** through llama.cpp, so no data leaves the student's machine and no
proprietary AI service is used.

[![CI](https://github.com/usmanmasud/SWE4206-Group-3/actions/workflows/ci.yml/badge.svg)](https://github.com/usmanmasud/SWE4206-Group-3/actions/workflows/ci.yml)

---

## 1. Selected Model

| Field | Details |
|---|---|
| Model | GRAFT-1B-Agentic |
| Parameter size | ~1 billion |
| Base model | Qwen3-1.7B (shrunk and fine-tuned by UltraLabs) |
| License | Apache-2.0 |
| Source | <https://huggingface.co/SmallAICreator/GRAFT-1B-Agentic> |
| File used | `GRAFT-1B-agentic-Q6_K.gguf` (~970 MB, **not** committed) |
| Runtime | [llama.cpp](https://github.com/ggml-org/llama.cpp) `llama-server` (MIT) |

Selection process and justification: [docs/model-research/consensus-decision.md](docs/model-research/consensus-decision.md)

## 2. Application Use Cases (max 3)

1. **Exam lookup**: find the date, time and venue of a course exam (e.g. "When is SWE4206 examination?"). Facts come from the database, never from the model.
2. **Study tips**: AI-generated preparation and revision tips based on the course's listed topics.
3. **Study plan**: an AI-generated day-by-day plan (learn / practise / recall) from today until the exam date.

## 3. Key Model Capabilities Used

- Instruction following in a chat format (via the model's chat template, `--jinja`)
- **Structured JSON output** constrained by a JSON schema (tips and plans are validated before display)
- Topic-grounded generation: the prompts contain only the course's real topics
- Runs on a CPU-only laptop thanks to 6-bit (Q6_K) quantization

---

## 4. Team: Subteams & Roles

⭐ = Subteam Lead

### Product & Project Management

| Name | Reg. No. | GitHub Username | Role |
|---|---|---|---|
| Usman Masud Aliyu ⭐ | CST/22/SWE/00834 | [@usmanmasud](https://github.com/usmanmasud) | Project Manager (Meritocratic Governance) |
| Rukayya Faruk | CST/22/SWE/00854 | [@rukayyafaruk](https://github.com/rukayyafaruk) | Product Owner / Product Analyst |

### AI / ML Engineering

| Name | Reg. No. | GitHub Username | Role |
|---|---|---|---|
| Abdulhafiz Bello Salisu | CST/22/SWE/00814 | [@Feeyzo](https://github.com/Feeyzo) | AI/ML Engineer (model setup & smoke test) |
| Adamu Adamu | CST/22/SWE/00804 | [@adamugbs25](https://github.com/adamugbs25) | AI/ML Engineer |
| Joshua Amobi Agu | CST/22/SWE/00805 | [@amajostech](https://github.com/amajostech) | AI/ML Engineer |

### Backend & API Engineering

| Name | Reg. No. | GitHub Username | Role |
|---|---|---|---|
| Tat Gerald Stephen | CST/22/SWE/00845 | [@tatstephenweb](https://github.com/tatstephenweb) | Backend Engineer (database schema) |
| Auwalu Muhammad Izziddin | CST/22/SWE/00864 | [@Auwalyy](https://github.com/Auwalyy) | Backend Engineer (API) |
| Umar Auwal Saminu | CST/22/SWE/00855 | [@umarauwal](https://github.com/umarauwal) | Backend Engineer (API testing) |

### Frontend / Mobile Engineering

| Name | Reg. No. | GitHub Username | Role |
|---|---|---|---|
| Mubaraq Ibrahim | CST/22/SWE/00825 | [@Mubarak-Ade](https://github.com/Mubarak-Ade) | Frontend Engineer (Part A: setup & chat UI) |
| Mohammed Imran Baba | CST/22/SWE/00835 | [@0v0-NG](https://github.com/0v0-NG) | Frontend Engineer (Part B: response cards) |
| Abubakar Muhammad Shehu | CST/19/SWE/00279 | [@Abubakarmuhammadshehu](https://github.com/Abubakarmuhammadshehu) | Frontend Engineer |

### QA, Testing & DevOps

| Name | Reg. No. | GitHub Username | Role |
|---|---|---|---|
| Abdulhamid Ridwan Dolapo | CST/22/SWE/00815 | [@ridwanabdulhamid7](https://github.com/ridwanabdulhamid7) | DevOps / Repository Manager (Consensus) |
| Yasir Isiaka Sallau | CST/22/SWE/00844 | [@Yasir5670](https://github.com/Yasir5670) | QA & Test Engineer / Code Reviewer (manual testing) |
| Abdussalam Muhammad Hassan | CST/23/SWE/01134 | [@Abdulsmh](https://github.com/Abdulsmh) | QA & Test Engineer / Code Reviewer (automated tests, CI) |

---

## 5. Architecture

```
 Browser (React + Vite)  ──HTTP/JSON──▶  Express API (Node.js)  ──▶  PostgreSQL / sample JSON   (exam facts)
   frontend/                              backend/              └──▶  llama-server (llama.cpp)  (tips & plans)
                                                                        └─ GRAFT-1B-Agentic Q6_K GGUF
```

| Folder | Contents | Docs |
|---|---|---|
| `frontend/` | React 19 + TypeScript + Tailwind chat UI | [frontend/README.md](frontend/README.md) |
| `backend/` | Express API, input validation, model client with retry/timeout | [backend/API.md](backend/API.md) |
| `ai/` | Model download/run guide and smoke test | [ai/README.md](ai/README.md) |
| `exam_assistant.sql` | PostgreSQL schema | |
| `tests/` | Repository checks (no model weights, required files) | |
| `testing/`, `docs/qa/`, `backend/docs/` | Manual test cases, bug reports, QA & API testing reports | |
| `docs/` | Model research, meeting records, architecture | |

## 6. Run It Locally

Requirements: **Node.js 22.9+** (24 recommended), Git, and about 1.5 GB of free RAM for the model.

```bash
git clone https://github.com/usmanmasud/SWE4206-Group-3.git
cd SWE4206-Group-3
```

**1. Start the model** (full guide: [ai/README.md](ai/README.md))

Download `GRAFT-1B-agentic-Q6_K.gguf` from the Hugging Face page into `ai/models/` (git-ignored), download `llama-server` from the [llama.cpp releases](https://github.com/ggml-org/llama.cpp/releases), then:

```bash
llama-server -m ai/models/GRAFT-1B-agentic-Q6_K.gguf --jinja -c 4096 -np 1 --host 127.0.0.1 --port 8080
node ai/smoke-test.js        # optional: checks the model replies correctly
```

**2. Start the backend** (new terminal)

```bash
cd backend
npm ci
npm start                    # http://localhost:3000, uses sample exam data by default
```

**3. Start the frontend** (new terminal)

```bash
cd frontend
cp .env.example .env         # Windows: copy .env.example .env
npm ci
npm run dev                  # open the URL Vite prints (usually http://localhost:5173)
```

Exam lookup works even without the model. The header badge shows **Local AI Ready / Offline**.

## 7. Tests & CI

| Command | What it checks |
|---|---|
| `cd backend && npm test` | API, validation, database, model errors (model mocked) |
| `cd frontend && npm run test:run` | UI components, store, services, validation |
| `cd frontend && npm run lint && npm run build` | Lint and type-check/build |
| `pip install -r requirements-dev.txt && pytest` | Repository rules (required files, no weights) |

[.github/workflows/ci.yml](.github/workflows/ci.yml) runs all of these on every push and pull request **without downloading the model**.

## 8. Contributing

Fork → feature branch → Pull Request → QA review and approval → **the tutor merges into `main`**.
Never commit to `main`, never commit model weights or `.env`, and never use proprietary AI models.
See [CONTRIBUTING.md](CONTRIBUTING.md).

## 9. License

Code: [Apache License 2.0](LICENSE), the same license as the GRAFT-1B-Agentic model.
