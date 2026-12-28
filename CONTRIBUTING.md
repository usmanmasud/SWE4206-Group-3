# Contributing to SWE4206 Group 3

Thank you for contributing! Every group member is expected to contribute **verifiable** work through the workflow below.

## Ground Rules

1. **Never commit directly to `main`.**
2. **Never merge a Pull Request into `main`.** Only the course tutor merges.
3. **Never commit model weights** (`.bin`, `.safetensors`, `.pt`, `.pth`, `.gguf`, `.onnx`, etc.). Models load at runtime.
4. **Never use proprietary AI models or APIs** (Gemini, Claude, ChatGPT/OpenAI, Grok, Copilot, or similar).
5. **Never commit secrets.** Put tokens in a local `.env` file (already git-ignored).

## One-Time Setup

```bash
git --version                                   # confirm Git is installed
git config --global user.name  "Your Full Name"
git config --global user.email "your-email@example.com"   # use the email linked to your GitHub account
```

1. **Fork** the group repository on GitHub (top-right "Fork" button).
2. Clone **your fork**:
   ```bash
   git clone https://github.com/<your-username>/SWE4206-Group-3.git
   cd SWE4206-Group-3
   ```
3. Add the group repository as `upstream`:
   ```bash
   git remote add upstream https://github.com/<group-org-or-owner>/SWE4206-Group-3.git
   ```

## Daily Workflow

```bash
# 1. Sync with the group repo
git checkout main
git pull upstream main
git push origin main

# 2. Create a feature branch
git checkout -b feature/<short-description>

# 3. Work, then commit with a meaningful message
git add <files>
git commit -m "feat(backend): add /generate endpoint with input validation"

# 4. Push to YOUR fork
git push origin feature/<short-description>
```

5. On GitHub, open a **Pull Request** from your fork's branch into the group repo's `main`.
6. Fill in the PR template and link the issue (e.g. `Closes #12`).
7. Request review from at least one **QA/Code Reviewer**.
8. Address review comments with new commits on the same branch.
9. Once approved and CI passes, the **tutor** merges it.

## Branch Naming

| Prefix | Use for | Example |
|---|---|---|
| `feature/` | New functionality | `feature/gradio-chat-ui` |
| `fix/` | Bug fixes | `fix/empty-prompt-crash` |
| `docs/` | Documentation | `docs/model-research-jane` |
| `test/` | Tests | `test/backend-validation` |
| `chore/` | Setup / config / CI | `chore/ci-ruff` |

## Commit Messages

Use the format `type(scope): short summary`, for example:

- `feat(ai): add inference script with max_new_tokens limit`
- `fix(frontend): show loading spinner while generating`
- `docs(research): add model submission for Phi-3-mini`
- `test(backend): cover empty and oversized prompts`

## Issues

- Every task should have a GitHub Issue, assigned to the owner and labelled by subteam (`ai`, `backend`, `frontend`, `qa`, `devops`, `docs`).
- Bugs found during testing are logged with the **Bug report** template.
- Reference issues in PRs with `Closes #<number>`.

## Code Review Guidelines (for QA/Code Reviewers)

- Check that the change does what the linked issue asks.
- Check that CI passes and that tests were added where relevant.
- Leave specific, constructive comments. Use **Request changes** when something must be fixed.
- **Approve** only when you are satisfied. Do **not** merge.

## Code Style

- Python: checked by [`ruff`](https://docs.astral.sh/ruff/). Run `ruff check .` before pushing.
- Tests: [`pytest`](https://docs.pytest.org/). Run `pytest` before pushing.
- Tests must **not** download model weights. Mock the model in unit tests.

## Continuous integration

The [CI workflow](.github/workflows/ci.yml) runs on pushes and pull requests.
It checks Python formatting rules with Ruff, compiles Python files and runs
the repository tests. When a backend or frontend package is present, CI also
installs its locked dependencies and runs the corresponding checks.

For local checks, use Python 3.11 and Node.js 22 (a current 22.x release).

```bash
python -m pip install -r requirements-dev.txt
ruff check .
python -m compileall -q ai backend tests
python -m pytest -v

# Run when backend/package.json exists
cd backend
npm ci
npm test
cd ..

# Run when frontend/package.json exists
cd frontend
npm ci
npm run lint
npm run test:run
npm run build
cd ..
```

The Node checks are skipped on branches without the relevant package.
Automated tests should use the existing mocks or in-memory database and must
not require a running model server or downloaded model weights. The AI smoke
test requires a local model server and is run manually as described in
[ai/README.md](ai/README.md).

If CI fails, open the failing job in GitHub Actions, reproduce the command
locally, fix the issue on the same feature branch, and push the correction.
Request a QA review once checks pass. The course tutor handles merges into
`main`.
