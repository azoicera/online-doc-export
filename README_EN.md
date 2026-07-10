# Online Doc Export

[简体中文](README.md) | English

Export paginated Tencent Docs documents into one PNG per page and a merged PDF.

This project is also packaged as a Codex skill under `skills/online-doc-export/`.
The skill directory is self-contained, so users can copy only that folder into
their local Codex skills directory when they do not need the full repository.

## Features

- Saves Tencent Docs login state from a headed Chrome session.
- Reuses the saved login state for headless exports.
- Captures document page elements instead of the whole browser viewport.
- Writes screenshots, metadata, and PDF files under `output/<doc-id>/`.
- Validates that detected pages, screenshot count, and PDF page count match.

## Requirements

- Node.js 20 or newer
- Python 3.10 or newer
- Google Chrome

Install dependencies:

```bash
npm install
python3 -m pip install -r requirements.txt
npx playwright install
```

## Quick Start

Set the target document URL:

```bash
export QQDOCS_URL="https://docs.qq.com/doc/DPLACEHOLDERDOCID"
```

Save login state. A Chrome window opens; sign in manually, then return to the
terminal and press Enter.

```bash
npm run auth
```

Export screenshots, build the PDF, and validate the result:

```bash
npm run export
```

Outputs are written to:

```text
output/
  auth/
    qqdocs-state.json
  <doc-id>/
    screenshots/
      page-01.png
      page-02.png
    pdf/
      qqdocs-export.pdf
    capture-metadata.json
```

## Commands

```bash
npm run auth      # open headed Chrome and save output/auth/qqdocs-state.json
npm run capture   # capture page screenshots with saved auth state
npm run pdf       # merge screenshots into output/<doc-id>/pdf/qqdocs-export.pdf
npm run validate  # verify screenshot and PDF page counts
npm run export    # capture, merge, and validate
```

## Configuration

Environment variables:

| Variable | Default | Description |
| --- | --- | --- |
| `QQDOCS_URL` | `https://docs.qq.com/doc/DPLACEHOLDERDOCID` | Target Tencent Docs URL. |
| `QQDOCS_OUTPUT_DIR` | `output/<doc-id>` | Optional custom export directory. |
| `VIEWPORT_WIDTH` | `1600` | Browser viewport width. |
| `VIEWPORT_HEIGHT` | `1400` | Browser viewport height. |
| `DEVICE_SCALE_FACTOR` | `2` | Screenshot scale factor. |
| `SETTLE_MS` | `1200` | Wait time before each page screenshot. |

Do not commit real Tencent Docs URLs, exported documents, or saved login state.
Runtime files under `output/` are ignored by default.

## Codex Skill Installation

To install only the skill:

```bash
mkdir -p "${CODEX_HOME:-$HOME/.codex}/skills/online-doc-export"
cp -R skills/online-doc-export/* "${CODEX_HOME:-$HOME/.codex}/skills/online-doc-export/"
```

Then invoke it from Codex with:

```text
Use $online-doc-export to export this paginated Tencent Docs document.
```

## Documentation

- [Usage](docs/usage.md)
- [Project structure](docs/project-structure.md)
- [Troubleshooting](docs/troubleshooting.md)

## License

MIT
