# RemitChain

Embeddable remittance widget powered by Stellar path payments. Built for fintechs and NGOs in high-fee corridors (Nigeria ↔ diaspora, etc.).

See [docs/README.md](docs/README.md) for full setup, API reference, and architecture notes.

## Quick start

```bash
cp .env.example server/.env
cd server && npm install && npm run dev
cd ../client && npm install && npm run dev
```

Widget runs at `http://localhost:5173`. API at `http://localhost:3001`.
