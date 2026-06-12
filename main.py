from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from gmail_reader import get_emails
from classifier import analizar_emails

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/emails")
def emails(max_results: int = 10):
    raw = get_emails(max_results)
    clasificados = analizar_emails(raw)
    return {"emails": clasificados}

@app.get("/")
def root():
    return {"status": "ok", "message": "Mail AI Automation API"}