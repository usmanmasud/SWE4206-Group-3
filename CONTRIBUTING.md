# Contributing to the SWE4206 Group 3 Exam Assistant

Every group member must contribute **verifiable** work (commits, Pull Requests, reviews, issues) through the workflow below.

## Ground Rules

1. **Never commit directly to `main`.**
2. **Never merge a Pull Request into `main`.** Only the course tutor merges into `main`.
3. **Never commit model weights** (`.gguf`, `.bin`, `.safetensors`, `.pt`, `.onnx`, …). The model is downloaded separately; see [ai/README.md](ai/README.md). CI fails if a weight file is tracked.
4. **Never use proprietary AI models or APIs** (Gemini, Claude, ChatGPT/OpenAI, Grok, Copilot, or similar). Only the local GRAFT-1B-Agentic model is used.
5. **Never commit secrets.** Keep settings in a local `.env` (git-ignored); only `.env.example` files are committed.

## Branches

| Branch | Purpose |
|---|---|
| `main` | Released work. Merged **only by the tutor**. |
| `dev` | Integration branch. Feature PRs target `dev` and need QA approval plus green CI. |
| `feature/*`, `fix/*`, `docs/*`, `test/*`, `chore/*` | Your work, in your fork. |

When `dev` is ready, the PM opens a `dev → main` Pull Request for the tutor.

## One-Time Setup

```bash
git config --global user.name  "Your Full Name"
git config --global user.email "the-email-on-your-github-account@example.com"
```

Use **your own** name and the email linked to **your** GitHub account, so that your commits count as yours. Do not commit from a teammate's computer under their identity.

1. **Fork** <https://github.com/usmanmasud/SWE4206-Group-3> on GitHub.
2. Clone your fork and add the group repo as `upstream`:
   ```bash
   git clone https://github.com/<your-username>/SWE4206-Group-3.git
   cd SWE4206-Group-3
   git remote add upstream https://github.com/usmanmasud/SWE4206-Group-3.git
   ```

## Daily Workflow

```bash
git fetch upstream
git checkout -b feature/<short-description> upstream/dev   # start from the latest dev
# ...work...
git add <files>
git commit -m "feat(frontend): show loading message while the model replies"
git push origin feature/<short-description>
```

Then on GitHub:

1. Open a **Pull Request** from your fork's branch into `usmanmasud/SWE4206-Group-3` → **`dev`**.
2. Fill in the PR template and link the issue (`Closes #12`).
3. Request a review from a **QA/Code Reviewer** (Yasir Isiaka Sallau, Abdussalam Muhammad Hassan or Ridwan Dolapo).
4. Fix review comments with new commits on the same branch.
5. Merge into `dev` only after an **Approve** review and green CI.

## Commit Messages

Format: `type(scope): short summary`. Types: `feat`, `fix`, `docs`, `test`, `ci`, `chore`, `refactor`.

- `feat(backend): add study plan endpoint`
- `fix(frontend): keep newest message clear of sticky composer`
- `test(qa): cover model HTTP 503 health status`

## Issues

- Every task has a GitHub Issue, assigned to its owner and labelled by subteam (`ai`, `backend`, `frontend`, `qa`, `devops`, `docs`).
- Log bugs with the **Bug report** template (steps, expected, actual).
- Reference issues in PRs with `Closes #<number>`.

## Code Review (QA/Code Reviewers)

- Check that the change does what the linked issue asks, and that CI passes.
- Run it locally when it changes behaviour.
- Leave specific, constructive comments. Use **Request changes** when something must be fixed.
- Finish with **Approve** when satisfied. A comment alone does not count as an approval.

## Running the Checks Locally

These are the same checks CI runs ([.github/workflows/ci.yml](.github/workflows/ci.yml)). None of them needs the model.

```bash
# Backend (Node.js 22.9+)
cd backend && npm ci && npm test && cd ..

# Frontend
cd frontend && npm ci && npm run lint && npm run test:run && npm run build && cd ..

# Repository rules (Python 3.11+)
python -m pip install -r requirements-dev.txt
ruff check .
python -m pytest -v
```

Tests must use the existing mocks or the in-memory database (PGlite). The model smoke test (`node ai/smoke-test.js`) needs a running `llama-server` and is run manually.

If CI fails, open the failing job under **Actions**, reproduce the command locally, fix it on the same branch and push again.
