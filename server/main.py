import os
from pathlib import Path

import google.generativeai as genai
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

load_dotenv(dotenv_path=Path(__file__).with_name(".env"))

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)
SYSTEM_INSTRUCTION = (
    "Sen objektif, pohpohlamayan, analitik bir psikologsun. "
    "Kullanıcıyı anla, yansıt ama onaylama. "
    "Sorunların kök nedenine inmek için net, gerçekçi sorular sor."
)

MODEL_CANDIDATES = [
    "gemini-2.5-flash",
    "gemini-2.0-flash",
    "gemini-1.5-flash-latest",
]

app = FastAPI(title="Seriously Support Gemini API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatRequest(BaseModel):
    message: str


class ChatResponse(BaseModel):
    reply: str


def generate_gemini_reply(message: str) -> str:
    errors = []

    for model_name in MODEL_CANDIDATES:
        try:
            model = genai.GenerativeModel(
                model_name,
                system_instruction=SYSTEM_INSTRUCTION,
            )
            response = model.generate_content(message)
            reply = (response.text or "").strip()

            if reply:
                return reply

            errors.append(f"{model_name}: boş yanıt döndürdü")
        except Exception as error:
            errors.append(f"{model_name}: {error}")

    raise RuntimeError("Desteklenen Gemini modeli bulunamadı. Denenen modeller: " + " | ".join(errors))


@app.get("/health")
def health():
    return {"ok": True, "service": "gemini-chat-api"}


@app.post("/chat", response_model=ChatResponse)
def chat(request: ChatRequest):
    message = request.message.strip()

    if not GEMINI_API_KEY:
        raise HTTPException(
            status_code=500, detail="GEMINI_API_KEY .env dosyasında tanımlı değil.")

    if not message:
        raise HTTPException(status_code=422, detail="Mesaj boş olamaz.")

    try:
        reply = generate_gemini_reply(message)
    except Exception as error:
        raise HTTPException(
            status_code=500, detail=f"Gemini yanıtı alınamadı: {error}") from error

    return ChatResponse(reply=reply)
