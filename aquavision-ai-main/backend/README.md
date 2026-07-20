# AquaVision AI — Backend

FastAPI service that loads `basic_cnn_binary.h5` and classifies underwater
images as **Fish** or **Coral**.

## Setup

1. Place the trained model at `backend/model/basic_cnn_binary.h5`
   (create the `model/` folder if needed).
2. Install dependencies:
   ```bash
   cd backend
   python -m venv .venv && source .venv/bin/activate
   pip install -r requirements.txt
   ```
3. Run the server:
   ```bash
   uvicorn app:app --reload --port 8000
   ```

The API will be available at `http://localhost:8000` with interactive docs
at `http://localhost:8000/docs`.

## Endpoints

- `GET /health` — health + model presence check
- `POST /predict` — multipart form field `file` (image); returns
  `{ label, confidence, raw_score, classes }`

## Docker

```bash
docker build -t aquavision-backend .
docker run -p 8000:8000 -v $(pwd)/model:/app/model aquavision-backend
```

## Frontend wiring

Set the frontend env var to point at this backend:

```
VITE_API_URL=http://localhost:8000
```

## Preprocessing

Matches training:
- Resize to 224×224 (bilinear)
- float32 pixels 0–255 (the model's built-in `Rescaling(1/255)` layer
  handles normalization)

## Class mapping

`train_ds.class_names = ['Fish', 'coral']` → sigmoid `>0.5` = Coral,
`≤0.5` = Fish.
