# Contributing

Keep changes small and tied to a reproducible Tencent Docs export behavior.

## Development Setup

```bash
npm install
python3 -m pip install -r requirements.txt
npx playwright install
```

## Before Opening a Pull Request

Run:

```bash
npm run validate
```

If you cannot run a real export because you do not have access to a test
document, explain what you verified and what remains untested.

## Privacy

Do not commit:

- real Tencent Docs URLs
- `output/`
- login state files
- exported screenshots or PDFs
- private document titles from metadata

Use placeholders such as `https://docs.qq.com/doc/DPLACEHOLDERDOCID` in docs,
tests, and examples.
