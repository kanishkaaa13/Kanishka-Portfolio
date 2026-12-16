from collections import defaultdict, deque
from pathlib import Path
import json
import os
import re
import time

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

FACTS = json.loads(Path(__file__).with_name("facts.json").read_text(encoding="utf-8"))
FALLBACK = "I don't have that information. You can email me at kanishkaarde99@gmail.com."
WINDOW_SECONDS = 60
REQUESTS_PER_WINDOW = 10
visits: dict[str, deque[float]] = defaultdict(deque)

app = FastAPI(title="Ask Kanishka", version="1.0.0")
origins = [origin.strip() for origin in os.getenv("CHAT_CORS_ORIGINS", "http://localhost:5000,http://localhost:5173").split(",") if origin.strip()]
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_methods=["POST", "GET"], allow_headers=["Content-Type"])


class AskRequest(BaseModel):
    question: str = Field(min_length=2, max_length=500)


def fact_chunks() -> list[str]:
    chunks = list(FACTS.get("education", []))
    chunks.extend(FACTS.get("hackathons", []))
    chunks.extend(FACTS.get("projects", []))
    chunks.append(f"Email: {FACTS['email']}. Location: {FACTS['location']}.")
    chunks.extend(f"{skill} is listed as a skill." for skill in FACTS.get("skills", []))
    return chunks


CHUNKS = fact_chunks()
STOPWORDS = {"what", "where", "when", "which", "who", "does", "with", "about", "have", "has", "tell", "more", "your", "you", "the", "and", "for", "how", "can", "is", "are", "was", "were", "a", "an", "to", "of", "in", "on", "me", "please"}


def retrieve(question: str) -> str:
    raw_tokens = {word for word in re.findall(r"[a-z0-9+#]+", question.lower()) if len(word) > 1 and word not in STOPWORDS}
    tokens = {word[:-1] if word.endswith("s") and len(word) > 4 else word for word in raw_tokens}
    if not tokens:
        return FALLBACK
    if tokens == {"project"}:
        return " ".join(FACTS.get("projects", [])) or FALLBACK
    if tokens == {"hackathon"}:
        return " ".join(FACTS.get("hackathons", [])) or FALLBACK
    scored = []
    for chunk in CHUNKS:
        words = set(re.findall(r"[a-z0-9+#]+", chunk.lower()))
        score = len(tokens & words)
        if score:
            scored.append((score, chunk))
    if not scored:
        return FALLBACK
    scored.sort(key=lambda item: item[0], reverse=True)
    top_score = scored[0][0]
    matches = [chunk for score, chunk in scored if score >= max(1, top_score - 1)][:2]
    return " ".join(matches)


@app.get("/health")
def health():
    return {"ok": True}


@app.post("/ask")
def ask(payload: AskRequest, request: Request):
    now = time.monotonic()
    client_ip = request.client.host if request.client else "unknown"
    history = visits[client_ip]
    while history and now - history[0] > WINDOW_SECONDS:
        history.popleft()
    if len(history) >= REQUESTS_PER_WINDOW:
        raise HTTPException(status_code=429, detail="Please wait a moment before asking another question.")
    history.append(now)
    return {"answer": retrieve(payload.question)}
