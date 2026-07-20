# AquaVision AI

AI-powered underwater image classification (Fish vs Coral) using CLAHE-style
enhancement + a custom CNN trained in TensorFlow/Keras.

- **Frontend**: React + TanStack Start + Tailwind (this repo root)
- **Backend**: FastAPI + TensorFlow, in [`backend/`](./backend)
- **Model**: `basic_cnn_binary.h5` (place in `backend/model/`)

## Quick start (local)

**Backend**
```bash
cd backend
# put basic_cnn_binary.h5 into backend/model/
pip install -r requirements.txt
uvicorn app:app --reload --port 8000
```

**Frontend**
```bash
cp .env.example .env         # sets VITE_API_URL=http://localhost:8000
bun install
bun run dev
```

Open the app, go to **Upload**, drop an image, click **Classify Image** —
the request hits `POST /predict` on the backend and the result page shows
the real class + confidence.

## Deployment

- **Backend**: any container host (Fly.io, Render, Railway, Google Cloud Run,
  AWS App Runner). A `Dockerfile` is provided. Mount or bake in the `.h5`
  file. Set `CORS_ORIGINS` to your frontend URL.
- **Frontend**: publish from Lovable (or any static/edge host). Set the
  build-time env var `VITE_API_URL` to your deployed backend URL.

## Preprocessing (matches training)

Resize to 224×224 (bilinear) → float32 pixels 0–255. The model's built-in
`Rescaling(1/255)` layer normalizes internally. Sigmoid output > 0.5 →
Coral, ≤ 0.5 → Fish (class order from `train_ds.class_names`:
`['Fish', 'coral']`).
