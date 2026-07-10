# Troubleshooting

## Missing Auth State

Error:

```text
Missing auth state file: output/auth/qqdocs-state.json
```

Run:

```bash
npm run auth
```

Sign in manually and press Enter in the terminal after the document loads.

## No Document Pages Detected

Error:

```text
No document pages detected.
```

Check that:

- `QQDOCS_URL` points to a paginated Tencent Docs document.
- The account used during `npm run auth` can access the document.
- Tencent Docs has not changed the page DOM selectors.

The current capture script expects page elements matching `.melo-page-main-view`.

## Export Captures Too Few Pages

Try increasing the settle wait:

```bash
export SETTLE_MS=2000
npm run export
```

If the document uses stronger lazy loading, inspect whether the scroll container
selector `#scrollable` still exists.

## PDF Page Count Does Not Match

Run:

```bash
npm run validate
```

The validator compares:

- `capture-metadata.json` `totalPages`
- `screenshots/page-*.png` count
- `pdf/qqdocs-export.pdf` page count

Re-run `npm run capture` before rebuilding the PDF if screenshots are stale.
