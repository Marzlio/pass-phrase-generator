# Passphrase Generator (open source)

Diceware-style passphrases with strength scoring — generated **entirely in the browser** using the Web Crypto API. Nothing is uploaded.

## Live demo

Try it at **[securitytools.co.za/tools/passgen/](https://securitytools.co.za/tools/passgen/)**.

Legacy subdomains such as `generator.securitytools.co.za` redirect there.

The production site is hosted from [Marzlio/securitytool.co.za](https://github.com/Marzlio/securitytool.co.za). This repo holds the **engine source** (word lists, generation logic) and an optional **Python CLI**.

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
