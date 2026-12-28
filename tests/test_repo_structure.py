"""Repository sanity checks. These run in CI and never download a model."""

import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

REQUIRED_FILES = [
    "README.md",
    "CONTRIBUTING.md",
    "LICENSE",
    "requirements.txt",
    ".gitignore",
    ".github/workflows/ci.yml",
]

REQUIRED_DIRS = ["frontend", "backend", "ai", "tests", "docs"]

WEIGHT_EXTENSIONS = (
    ".bin", ".safetensors", ".pt", ".pth", ".ckpt",
    ".gguf", ".ggml", ".onnx", ".h5", ".tflite",
)


def test_required_files_exist():
    missing = [f for f in REQUIRED_FILES if not (ROOT / f).is_file()]
    assert not missing, f"Missing required files: {missing}"


def test_required_dirs_exist():
    missing = [d for d in REQUIRED_DIRS if not (ROOT / d).is_dir()]
    assert not missing, f"Missing required directories: {missing}"


def test_gitignore_blocks_weights_and_secrets():
    content = (ROOT / ".gitignore").read_text(encoding="utf-8")
    for pattern in ("*.bin", "*.safetensors", "*.pt", "*.gguf", ".env", ".venv/"):
        assert pattern in content, f".gitignore must contain {pattern}"


def test_no_model_weights_tracked():
    tracked = subprocess.run(
        ["git", "ls-files"], cwd=ROOT, capture_output=True, text=True, check=True
    ).stdout.splitlines()
    weights = [f for f in tracked if f.lower().endswith(WEIGHT_EXTENSIONS)]
    assert not weights, f"Model weight files must not be committed: {weights}"
