from fastapi import FastAPI, HTTPException

app = FastAPI(title="DA4")

@app.get("/health")
def health():
    return {"service": "DA4", "model_ready": False}

@app.post("/predict")
def predict():
    raise HTTPException(503, "Model not configured")
