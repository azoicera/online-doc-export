from __future__ import annotations

import json
import os
import re
from pathlib import Path

from pypdf import PdfReader


PROJECT_ROOT = Path.cwd()
DEFAULT_URL = "https://docs.qq.com/doc/DPLACEHOLDERDOCID"


def get_doc_id(url: str) -> str:
    match = re.search(r"/doc/([A-Za-z0-9_-]+)", url)
    if not match:
        raise SystemExit(f"Unable to parse doc id from URL: {url}")
    return match.group(1)


def resolve_doc_output_dir() -> Path:
    custom_output_dir = os.environ.get("QQDOCS_OUTPUT_DIR")
    if custom_output_dir:
        path = Path(custom_output_dir)
        return path if path.is_absolute() else PROJECT_ROOT / path
    return PROJECT_ROOT / "output" / get_doc_id(os.environ.get("QQDOCS_URL", DEFAULT_URL))


def main() -> None:
    doc_output_dir = resolve_doc_output_dir()
    screenshots_dir = doc_output_dir / "screenshots"
    metadata_path = doc_output_dir / "capture-metadata.json"
    pdf_path = doc_output_dir / "pdf" / "qqdocs-export.pdf"

    if not metadata_path.exists():
        raise SystemExit(f"Missing metadata file: {metadata_path}")
    if not pdf_path.exists():
        raise SystemExit(f"Missing PDF file: {pdf_path}")

    with metadata_path.open("r", encoding="utf-8") as fh:
        metadata = json.load(fh)

    screenshots = sorted(screenshots_dir.glob("page-*.png"))
    expected_pages = int(metadata.get("totalPages") or 0)
    pdf_pages = len(PdfReader(str(pdf_path)).pages)

    problems = []
    if expected_pages <= 0:
        problems.append("metadata totalPages is missing or zero")
    if len(screenshots) != expected_pages:
        problems.append(f"screenshot count {len(screenshots)} != metadata totalPages {expected_pages}")
    if pdf_pages != expected_pages:
        problems.append(f"PDF page count {pdf_pages} != metadata totalPages {expected_pages}")

    if problems:
        raise SystemExit("\n".join(problems))

    print(
        json.dumps(
            {
                "status": "ok",
                "outputDir": str(doc_output_dir.relative_to(PROJECT_ROOT)),
                "pageCount": expected_pages,
                "pdf": str(pdf_path.relative_to(PROJECT_ROOT)),
            },
            ensure_ascii=False,
            indent=2,
        )
    )


if __name__ == "__main__":
    main()
