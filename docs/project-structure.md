# Project Structure

```text
online-doc-export/
  README.md
  package.json
  requirements.txt
  scripts/
    save_qqdocs_auth.js
    capture_qqdocs.js
    images_to_pdf.py
    validate_export.py
  skills/
    online-doc-export/
      SKILL.md
      agents/openai.yaml
      references/usage-and-troubleshooting.md
      scripts/
        capture_qqdocs.js
        images_to_pdf.py
  docs/
  examples/
```

## Source of Truth

The reusable Codex skill lives in `skills/online-doc-export/`.

The root `scripts/` directory provides project-level entrypoints:

- `scripts/save_qqdocs_auth.js` is repository-specific because it prepares local
  auth state under `output/auth/`.
- `scripts/capture_qqdocs.js` delegates to the skill-owned capture script.
- `scripts/images_to_pdf.py` delegates to the skill-owned PDF script.
- `scripts/validate_export.py` validates the generated repository outputs.

When changing export behavior, update the skill-owned scripts first. Keep root
wrappers thin so the standalone skill and the repository behavior stay aligned.

## Runtime Outputs

Runtime output is intentionally excluded from Git:

```text
output/
node_modules/
.playwright-cli/
*.log
```

This keeps private document URLs, exported pages, and login state out of public
releases.
