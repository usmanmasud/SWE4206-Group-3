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
