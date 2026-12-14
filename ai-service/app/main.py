import hashlib
import os
from urllib.parse import urlparse

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, Header, HTTPException, status
from pydantic import BaseModel, HttpUrl

load_dotenv()

API_KEY = os.getenv("AI_SERVICE_API_KEY", "change-me-service-secret")
MODEL_VERSION = os.getenv("MODEL_VERSION", "greentrack-waste-v1-stub")
ALLOWED_HOSTS = {
    h.strip().lower()
    for h in os.getenv("ALLOWED_IMAGE_HOSTS", "res.cloudinary.com,localhost,127.0.0.1").split(",")
    if h.strip()
}

CATEGORIES = [
    "ORGANIC",
    "PLASTIC",
    "PAPER",
    "METAL",
    "GLASS",
    "ELECTRONIC",
    "TEXTILE",
    "RESIDUAL",
]

app = FastAPI(
    title="GreenTrack AI Classification Service",
    version="1.0.0",
)


class PredictRequest(BaseModel):
    image_url: HttpUrl


class PredictionData(BaseModel):
    category: str
    confidence: float
    model_version: str


class PredictResponse(BaseModel):
    success: bool
    prediction: PredictionData


def verify_service_key(x_api_key: str | None = Header(default=None)) -> None:
    if not x_api_key or x_api_key != API_KEY:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or missing service API key",
        )


@app.get("/health")
def health():
    return {
        "success": True,
        "service": "greentrack-ai-service",
        "model_version": MODEL_VERSION,
        "categories": CATEGORIES,
    }


@app.post("/predict", response_model=PredictResponse, dependencies=[Depends(verify_service_key)])
def predict(payload: PredictRequest):
    parsed = urlparse(str(payload.image_url))
    hostname = (parsed.hostname or "").lower()
    if ALLOWED_HOSTS and hostname not in ALLOWED_HOSTS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Image URL host is not in allowed verified storage hosts",
        )

    # Stub deterministic classifier (replace with PyTorch MobileNet/EfficientNet inference)
    digest = hashlib.sha256(str(payload.image_url).encode("utf-8")).hexdigest()
    idx = int(digest[:2], 16) % len(CATEGORIES)
    confidence = round(0.75 + (int(digest[2:4], 16) % 24) / 100.0, 4)

    return PredictResponse(
        success=True,
        prediction=PredictionData(
            category=CATEGORIES[idx],
            confidence=min(confidence, 0.99),
            model_version=MODEL_VERSION,
        ),
    )
