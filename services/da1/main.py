from fastapi import FastAPI, HTTPException

app = FastAPI(title="DA1")

@app.get("/health")
def health():
    return {"service": "DA1", "model_ready": False}

@app.post("/predict")
def predict():
    raise HTTPException(503, "Model not configured")
