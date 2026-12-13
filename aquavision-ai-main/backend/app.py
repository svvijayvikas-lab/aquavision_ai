"""AquaVision AI — FastAPI inference backend.

Loads the trained Keras CNN (basic_cnn_binary.h5) and serves a /predict
endpoint that accepts an image upload and returns the predicted class
(Fish / Coral) with a confidence score.

Preprocessing matches training exactly:
  - Resize to 224x224 (tf.keras.utils.image_dataset_from_directory default:
    bilinear resize, no aspect-ratio preservation)
  - Convert to float32
  - Rescaling(1/255) is baked into the model as its first layer, so we do
    NOT divide by 255 here.

Class order follows train_ds.class_names = ['Fish', 'coral']:
  sigmoid > 0.5 -> index 1 -> Coral
  sigmoid <= 0.5 -> index 0 -> Fish
"""
from __future__ import annotations

import io
import os
from pathlib import Path

import numpy as np
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image

# TensorFlow is heavy — import lazily so the module still loads for docs.
import tensorflow as tf  # noqa: E402

MODEL_PATH = Path(os.environ.get("MODEL_PATH", "model/basic_cnn_binary.h5"))
IMG_SIZE = (224, 224)
CLASS_NAMES = ["Fish", "Coral"]  # index 0, index 1 (matches train_ds.class_names order)

app = FastAPI(title="AquaVision AI", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

_model: tf.keras.Model | None = None


def get_model() -> tf.keras.Model:
    global _model
    if _model is None:
        if not MODEL_PATH.exists():
            raise RuntimeError(
                f"Model file not found at {MODEL_PATH.resolve()}. "
                "Place basic_cnn_binary.h5 there or set MODEL_PATH."
            )
        _model = tf.keras.models.load_model(str(MODEL_PATH), compile=False)
    return _model


def preprocess(image_bytes: bytes) -> np.ndarray:
    img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    img = img.resize(IMG_SIZE, Image.BILINEAR)
    arr = np.asarray(img, dtype=np.float32)  # Rescaling is inside the model
    return np.expand_dims(arr, axis=0)


@app.get("/")
def root() -> dict:
    return {"service": "AquaVision AI", "status": "ok", "model_loaded": _model is not None}


@app.get("/health")
def health() -> dict:
    return {"status": "healthy", "model_exists": MODEL_PATH.exists()}


@app.post("/predict")
async def predict(file: UploadFile = File(...)) -> dict:
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")

    try:
        model = get_model()
    except RuntimeError as e:
        raise HTTPException(status_code=503, detail=str(e))

    contents = await file.read()
    try:
        x = preprocess(contents)
    except Exception as e:  # noqa: BLE001
        raise HTTPException(status_code=400, detail=f"Invalid image: {e}")

    prob = float(model.predict(x, verbose=0)[0][0])  # sigmoid output
    if prob > 0.5:
        label = CLASS_NAMES[1]  # Coral
        confidence = prob
    else:
        label = CLASS_NAMES[0]  # Fish
        confidence = 1.0 - prob

    fish_pct = round((1.0 - prob) * 100, 2)
    coral_pct = round(prob * 100, 2)

    return {
        "label": label,
        "confidence": round(confidence * 100, 2),
        "scores": {
            "Fish": fish_pct,
            "Coral": coral_pct,
        },
        "raw_score": round(prob, 6),
        "classes": CLASS_NAMES,
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=int(os.environ.get("PORT", "8000")))
