from __future__ import annotations

import json
import os
import re
from pathlib import Path
from typing import List

from PIL import Image


PROJECT_ROOT = Path.cwd()
DEFAULT_URL = "https://docs.qq.com/doc/DPLACEHOLDERDOCID"


def get_doc_id(url: str) -> str:
    match = re.search(r"/doc/([A-Za-z0-9_-]+)", url)
    if not match:
        raise SystemExit(f"Unable to parse doc id from URL: {url}")
    return match.group(1)


DOC_ID = get_doc_id(os.environ.get("QQDOCS_URL", DEFAULT_URL))
CUSTOM_OUTPUT_DIR = os.environ.get("QQDOCS_OUTPUT_DIR")
if CUSTOM_OUTPUT_DIR:
    DOC_OUTPUT_DIR = (
        Path(CUSTOM_OUTPUT_DIR)
        if Path(CUSTOM_OUTPUT_DIR).is_absolute()
        else PROJECT_ROOT / CUSTOM_OUTPUT_DIR
    )
else:
    DOC_OUTPUT_DIR = PROJECT_ROOT / "output" / DOC_ID
SCREENSHOT_DIR = DOC_OUTPUT_DIR / "screenshots"
PDF_PATH = DOC_OUTPUT_DIR / "pdf" / "qqdocs-export.pdf"
METADATA_PATH = DOC_OUTPUT_DIR / "capture-metadata.json"


def list_images() -> List[Path]:
    return sorted(SCREENSHOT_DIR.glob("page-*.png"))


def build_pdf() -> None:
    images = list_images()
    if not images:
        raise SystemExit("No screenshots found. Run the capture step first.")

    PDF_PATH.parent.mkdir(parents=True, exist_ok=True)

    opened = [Image.open(image_path).convert("RGB") for image_path in images]
    cover, *rest = opened
    cover.save(PDF_PATH, save_all=True, append_images=rest, resolution=144.0)

    summary = {
        "docId": DOC_ID,
        "outputDir": str(DOC_OUTPUT_DIR.relative_to(PROJECT_ROOT)),
        "pdf": str(PDF_PATH.relative_to(PROJECT_ROOT)),
        "pageCount": len(images),
        "images": [str(path.relative_to(PROJECT_ROOT)) for path in images],
    }

    if METADATA_PATH.exists():
        with METADATA_PATH.open("r", encoding="utf-8") as fh:
            metadata = json.load(fh)
        metadata["pdf"] = summary["pdf"]
        with METADATA_PATH.open("w", encoding="utf-8") as fh:
            json.dump(metadata, fh, ensure_ascii=False, indent=2)
            fh.write("\n")

    print(json.dumps(summary, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    build_pdf()
