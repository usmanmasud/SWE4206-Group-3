# SWE4206 – Group 3: Open-Source Small LLM Application

> **Course:** SWE4206 – Open-Source Software Development and Applications
> **Group:** 3 (registration numbers ending in 4 or 5)

A simple web application powered by a small open-source language model (under 4B parameters), built collaboratively with open-source Git/GitHub workflows.

---

## 1. Selected Model

> _To be completed after the Group Consensus Meeting (on or before 17 Dec 2026)._

| Field | Details |
|---|---|
| Model name | _TBD_ |
| Parameter size | _TBD_ |
| Open-source license | _TBD (must be open, e.g. MIT / Apache-2.0)_ |
| Source URL (Hugging Face / GitHub) | _TBD_ |
| Originating organization / paper | _TBD_ |

Full justification: [docs/model-research/consensus-decision.md](docs/model-research/consensus-decision.md)

## 2. Application Use Cases (max 3)

1. _TBD_
2. _TBD_
3. _TBD_

## 3. Key Model Capabilities

- _TBD_

---

## 4. Team: Subteams & Roles

Every member must be listed with their name, registration number, GitHub username, subteam and role. **Subteam leads are marked ⭐.**

### Product & Project Management (2–3 members)

| Name | Reg. No. | GitHub Username | Role |
|---|---|---|---|
| | | | Project Manager (PM) ⭐ — selected via Meritocratic Governance |
| | | | Product Owner / Product Analyst |
| | | | |

### AI / ML Engineering (3 members)

| Name | Reg. No. | GitHub Username | Role |
|---|---|---|---|
| | | | AI/ML Lead ⭐ |
| | | | AI/ML Engineer |
| | | | AI/ML Engineer |

### Backend & API Engineering (3 members)

| Name | Reg. No. | GitHub Username | Role |
|---|---|---|---|
| | | | Backend Lead ⭐ |
| | | | Backend Engineer |
| | | | Backend Engineer |

### Frontend / Mobile Engineering (3 members)

| Name | Reg. No. | GitHub Username | Role |
|---|---|---|---|
| | | | Frontend Lead ⭐ |
| | | | Frontend Engineer |
| | | | Frontend Engineer |

### QA, Testing & DevOps (3 members)

| Name | Reg. No. | GitHub Username | Role |
|---|---|---|---|
| | | | DevOps / Repository Manager ⭐ — selected via Consensus |
| | | | QA & Test Engineer (Code Reviewer) |
| | | | QA & Test Engineer (Code Reviewer) |

---

## 5. Repository Structure

```
SWE4206-Group-3/
├── README.md               Project overview, team & setup
├── CONTRIBUTING.md         Fork → branch → PR workflow
├── LICENSE                 Apache-2.0
├── requirements.txt        Runtime dependencies
├── requirements-dev.txt    Lint/test tools used by CI
├── frontend/               User interface (Frontend subteam)
├── backend/                API / service layer (Backend subteam)
├── ai/                     Model loading & inference (AI/ML subteam)
├── tests/                  Automated tests (QA subteam)
├── docs/
│   ├── model-research/     Individual model submissions + consensus decision
│   ├── meeting-minutes/    Consensus meeting & inter-group check-in records
│   └── architecture/       Architecture notes & diagrams
└── .github/
    ├── workflows/ci.yml    CI pipeline (lint + tests, no model download)
    ├── ISSUE_TEMPLATE/     Bug / task issue templates
    └── PULL_REQUEST_TEMPLATE.md
```

## 6. Getting Started

```bash
# 1. Fork this repo on GitHub, then clone YOUR fork
git clone https://github.com/<your-username>/SWE4206-Group-3.git
cd SWE4206-Group-3

# 2. Create and activate a virtual environment
python -m venv .venv
# Windows:      .venv\Scripts\activate
# macOS/Linux:  source .venv/bin/activate

# 3. Install dependencies
pip install -r requirements.txt -r requirements-dev.txt

# 4. Run checks locally (same as CI)
ruff check .
pytest
```

> ⚠️ **Model weights are never committed.** They are downloaded automatically at runtime from Hugging Face (or pulled via Ollama). Files such as `.bin`, `.safetensors`, `.pt`, `.gguf` are blocked by `.gitignore` and by CI.

_Run instructions for the app will be added once it is implemented._

## 7. Contribution Rules (summary)

- **No direct commits to `main`.** Work on a feature branch in your fork.
- Every change enters through a **Pull Request**, reviewed and approved by at least one QA/Code Reviewer.
- **Only the course tutor merges into `main`.**
- **No proprietary AI models/APIs** (Gemini, Claude, ChatGPT/OpenAI, Grok, Copilot, etc.).

See [CONTRIBUTING.md](CONTRIBUTING.md) for the full workflow.

## 8. License

This project is licensed under the [Apache License 2.0](LICENSE). The selected model is distributed under its own license (see Section 1).
