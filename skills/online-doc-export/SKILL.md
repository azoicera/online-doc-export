---
name: online-doc-export
description: Export paginated Tencent Docs documents into per-page screenshots and a merged PDF, especially when the document requires manual login first. Use when Codex needs to open a Tencent Docs URL, wait for the user to sign in, capture only the document page content without outline or toolbars, save outputs under a document-id-based output directory, or package the export workflow into reusable scripts and open-source-ready project files.
---

# Online Doc Export

Export Tencent Docs paginated documents as one PNG per page plus a merged PDF.

Prefer this skill when the user asks to:

- open a Tencent Docs URL that requires login
- let the user sign in manually in a headed browser
- capture each full page without outline, menus, or status bars
- merge screenshots into a single PDF
- store results under `output/<doc-id>/` so different documents do not overwrite each other
- document or package the workflow for reuse

This skill is self-contained. If a user copies only the `skills/online-doc-export/` directory into their local Codex skills folder, the bundled scripts in `scripts/` should travel with it.

Read `references/usage-and-troubleshooting.md` when you need concrete command examples, output directory examples, installation notes, or troubleshooting guidance.

## Workflow

1. Inspect the workspace before changing anything.
2. If the workspace already has export scripts, reuse and improve them instead of rebuilding from scratch.
3. Use the `playwright` skill to open the Tencent Docs URL in a headed browser when manual login is required.
4. Let the user complete login, then save browser storage state to `output/auth/qqdocs-state.json`.
5. Export the document by loading the saved login state, visiting the target URL, waiting for all paginated content to render, and capturing each page canvas individually.
6. Save screenshots and PDF under `output/<doc-id>/`.
7. Validate that screenshot count, detected page count, and PDF page count match.
8. If the user asks for project packaging, generate or update README, docs, `.gitignore`, and open-source release materials after removing real document URLs from public docs.

## Bundled Scripts

- `scripts/capture_qqdocs.js`: Export one screenshot per paginated Tencent Docs page.
- `scripts/images_to_pdf.py`: Merge exported page images into one PDF.

When this repository is present, the root-level `scripts/` directory may contain thin wrapper entrypoints that delegate to these skill-owned scripts. Treat the skill directory as the source of truth.

## Implementation Guidance

- Prefer Node.js plus Playwright for browser automation.
- Prefer Python plus Pillow for merging images into PDF.
- Use environment variable `QQDOCS_URL` to switch target documents without editing source files.
- Keep real Tencent document URLs out of public README and docs. Use placeholders like `https://docs.qq.com/doc/<doc-id>` in open-source-facing files.
- Ignore local runtime artifacts in Git, especially `node_modules/`, `output/`, `.playwright-cli/`, logs, and editor metadata.

## Notes

- Tencent Docs DOM structure may change over time. Re-check selectors when capture breaks.
- Login state can expire; if so, reopen a headed browser and let the user sign in again.
- This skill is optimized for paginated Tencent Docs documents rather than arbitrary web pages.
