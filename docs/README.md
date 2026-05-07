# RemitChain

An embeddable remittance widget built on Stellar. Designed for fintechs and NGOs operating in high-fee corridors like Nigeria ↔ diaspora.

The goal is to make it easy to drop a working cross-border transfer UI into any web app without building the Stellar integration from scratch.

---

## Why this exists

Bank transfers between Nigeria and the UK/US can cost 5–10% and take 2–5 days. Stellar path payments settle in ~5 seconds with fees under $0.01. This project wraps that into a reusable widget.

---

## Stack

- **Frontend**: React + Vite + TypeScript
- **Backend**: Node.js + Express + TypeScript
- **Blockchain**: Stellar testnet (Horizon API)
- **Protocol concepts**: SEP-24 (interactive anchor), SEP-31 (direct payment)

---

## Project structure

```
remitchain/
├── client/          # React widget
│   └── src/
│       ├── api/         # fetch wrappers
│       ├── components/  # RemitWidget, TransactionStatus
│       └── hooks/       # useQuote
├── server/          # Express API
│   └── src/
│       ├── config/      # env config
│       ├── routes/      # payment endpoints
│       └── services/    # stellar.ts
└── docs/
```

---

## Setup

### 1. Clone and install

```bash
git clone https://github.com/BaseByMoore/remitchain.git
cd remitchain

cd server && npm install
cd ../client && npm install
```

### 2. Configure environment

```bash
cp .env.example server/.env
```

Edit `server/.env`. For testnet you can leave `SECRET_KEY` blank — the `/create-account` endpoint will generate one via Friendbot.

### 3. Run

```bash
# terminal 1
cd server && npm run dev

# terminal 2
cd client && npm run dev
```

Server runs on `http://localhost:3001`, client on `http://localhost:5173`.

---

## API

### POST /create-account

Creates a new Stellar keypair and funds it via Friendbot (testnet only).

```bash
curl -X POST http://localhost:3001/create-account
```

```json
{
  "publicKey": "G...",
  "secretKey": "S..."
}
```

### GET /balance/:publicKey

```bash
curl http://localhost:3001/balance/GABC...
```

### POST /quote

```bash
curl -X POST http://localhost:3001/quote \
  -H "Content-Type: application/json" \
  -d '{"sendAsset":"XLM","destAsset":"XLM","amount":"100"}'
```

```json
{
  "estimatedReceive": "99.5000000",
  "rate": "0.9950",
  "path": []
}
```

### POST /send

```bash
curl -X POST http://localhost:3001/send \
  -H "Content-Type: application/json" \
  -d '{
    "senderSecret": "S...",
    "destination": "G...",
    "amount": "10",
    "assetCode": "XLM"
  }'
```

### POST /path-payment

Stellar path payment (strict receive). Useful when sender and receiver hold different assets.

```bash
curl -X POST http://localhost:3001/path-payment \
  -H "Content-Type: application/json" \
  -d '{
    "senderSecret": "S...",
    "destination": "G...",
    "sendAssetCode": "XLM",
    "destAssetCode": "XLM",
    "destAmount": "10",
    "sendMax": "11"
  }'
```

---

## How Stellar path payments work

A path payment lets you send asset A and have the recipient receive asset B. Stellar's DEX finds a conversion path automatically — e.g. USDC → XLM → NGNT. The sender specifies a `sendMax` (max they're willing to spend) and the recipient gets an exact `destAmount`.

This is what makes it useful for remittances: the sender can pay in USD, the recipient gets local stablecoin, and the exchange happens on-chain in the same transaction.

---

## Roadmap

- [ ] SEP-24 anchor integration (deposit/withdraw via local bank)
- [ ] SEP-31 direct payment flow for business-to-business
- [ ] NGNT / USDC asset support
- [ ] Widget SDK (npm package)
- [ ] Mobile-friendly layout
- [ ] Fee transparency breakdown in UI
- [ ] Webhook support for transaction status updates
