# Passphrase Generator (open source)

Diceware-style passphrases with strength scoring — generated **entirely in the browser** using the Web Crypto API. Nothing is uploaded.

## Live sites

| Site | URL |
|---|---|
| **Security Tools** (public hub) | [securitytools.co.za/tools/passgen/](https://securitytools.co.za/tools/passgen/) |
| **Syn Eater** (consulting site) | [syneater.com/tools/passgen](https://syneater.com/tools/passgen) |

Legacy subdomains such as `generator.securitytools.co.za` redirect to Security Tools.

Production hosting lives in separate repos:

- [Marzlio/securitytool.co.za](https://github.com/Marzlio/securitytool.co.za) — Security Tools hub
- [SynEaterConsulting/Syneater-Website-2026](https://github.com/SynEaterConsulting/Syneater-Website-2026) — Syneater website

This repository is the **shared engine source** (word lists, generation logic) and an optional **Python CLI**.

## Web app (local dev)

The standalone Vite UI in `web/` matches the Security Tools passgen. Useful for hacking on the engine without the full hub site.

```bash
cd web
npm install
npm run dev
```

## CLI

Generate passphrases in the terminal:

```bash
cd cli
pip install -r requirements.txt
python main.py new --count 3
```

Or via Docker:

```bash
docker build -t pass-phrase-generator .
docker run -e MODE=cli pass-phrase-generator new --count 3
```

## License

MIT
