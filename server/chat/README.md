# Ask Kanishka API

This is a small FastAPI service with keyword retrieval over `facts.json`. It uses no LLM and no API key. If no fact matches, it returns the required email fallback. The in-memory rate limiter allows 10 requests per client IP per minute.

## Run locally

From `server/chat`:

```sh
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000
```

Set `VITE_CHAT_API_URL=http://localhost:8000/ask` in `client/.env` and run the portfolio. The FastAPI CORS allowlist defaults to the local portfolio origins. For a deployed front end, set `CHAT_CORS_ORIGINS` to the exact deployed origin(s).

## Render deployment

Create a separate Render **Web Service** from the same repository:

- Root Directory: `server/chat`
- Build Command: `pip install -r requirements.txt`
- Start Command: `uvicorn main:app --host 0.0.0.0 --port $PORT --proxy-headers --forwarded-allow-ips='*'`
- Environment: `CHAT_CORS_ORIGINS=https://your-portfolio-domain`

Then set `VITE_CHAT_API_URL=https://your-chat-service.onrender.com/ask` in the portfolio service’s environment and redeploy the front end. The portfolio only sends the question; no secret is included in browser code.
