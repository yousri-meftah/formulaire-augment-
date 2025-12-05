# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/4409aaa9-e262-4078-a6ec-0ab7600bd7d3

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/4409aaa9-e262-4078-a6ec-0ab7600bd7d3) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the frontend dev server with auto-reloading and an instant preview.
npm run dev
```

## Frontend ↔ Backend integration

- The frontend calls `POST /api/nexus` defined by the backend.
- Dev proxy: Vite proxies `/api/*` to `http://localhost:8000`, so you can run frontend on 8080 and backend on 8000 with no CORS issues.
- Default API base URL: uses `VITE_API_BASE_URL` when set; otherwise falls back to the current origin (works with the dev proxy). Copy `.env.example` if you want an explicit value.

### Node/Express backend (Groq)

```
cd backend/node
npm install
GROQ_API_KEY=XXXXXXX npm run dev   # replace with your key; listens on http://localhost:8000
```

### Python/FastAPI backend (alternative)

```
cd backend
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Point the frontend at whichever backend you run by adjusting `VITE_API_BASE_URL`.
