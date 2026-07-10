# Usage

## 1. Configure the Target URL

Use an environment variable instead of editing source files:

```bash
export QQDOCS_URL="https://docs.qq.com/doc/DPLACEHOLDERDOCID"
```

Optionally choose a custom output directory:

```bash
export QQDOCS_OUTPUT_DIR="output/my-export"
```

## 2. Save Login State

Tencent Docs normally requires an authenticated browser session. Run:

```bash
npm run auth
```

Chrome opens in headed mode. Sign in manually, wait until the document is
visible, then press Enter in the terminal. The login state is saved to:

```text
output/auth/qqdocs-state.json
```

## 3. Export the Document

Run the full export:

```bash
npm run export
```

The command runs three steps:

```bash
npm run capture
npm run pdf
npm run validate
```

## 4. Inspect Outputs

Default output path:

```text
output/<doc-id>/
  screenshots/
  pdf/qqdocs-export.pdf
  capture-metadata.json
```

`capture-metadata.json` records the source URL, document title, capture time,
detected page count, viewport settings, and generated image files.

## 5. Re-exporting

`npm run capture` clears the current `screenshots/` directory before writing new
page images. The PDF is overwritten by `npm run pdf`.

If the saved login expires, run `npm run auth` again.
