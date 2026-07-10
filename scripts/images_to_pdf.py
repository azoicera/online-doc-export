from __future__ import annotations

import runpy
from pathlib import Path


runpy.run_path(
    str(Path(__file__).resolve().parents[1] / "skills/online-doc-export/scripts/images_to_pdf.py"),
    run_name="__main__",
)
