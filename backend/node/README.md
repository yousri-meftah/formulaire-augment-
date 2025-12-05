# Nexus Form Architect – Node/Express Backend

Groq-powered Express API that returns the Nexus dynamic form JSON.

## Setup

```bash
cd backend/node
npm install
```

Configure your Groq key (fallback hard-coded to `XXXXXXX`, replace it):

```bash
export GROQ_API_KEY=your_real_key
export PORT=8000          # optional, defaults to 8000
export GROQ_MODEL=llama-3.1-8b-instant  # optional
```

## Run

```bash
npm run dev
# server listens on http://localhost:8000 by default
```

API endpoints:
- `GET /api/health` – health check
- `POST /api/nexus` – body `{ "message": string, "lang": "en" }`, returns NexusResponse JSON
