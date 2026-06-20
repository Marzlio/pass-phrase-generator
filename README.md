# Security Tools — Passphrase Generator

Public passphrase generator for [generator.securitytools.co.za](https://generator.securitytools.co.za).

Client-side web UI (Vite + TypeScript) — passphrases are generated in the browser with Web Crypto. Optional Python CLI for terminal use.

## Web app (local dev)

```bash
cd web
npm install
npm run dev
```

## Docker (production)

```bash
docker build -t docker-secpassgen:latest .
docker run -p 8601:8601 docker-secpassgen:latest
```

## CLI

```bash
docker run -e MODE=cli docker-secpassgen:latest new --count 3
```

## License

MIT — based on [Marzlio/pass-phrase-generator](https://github.com/Marzlio/pass-phrase-generator).
