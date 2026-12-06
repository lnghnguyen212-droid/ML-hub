from pathlib import Path
import joblib
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import Literal

app = FastAPI(title="DA1 - Iris Classifier")

BASE_DIR = Path(__file__).resolve().parent

models = joblib.load(BASE_DIR / "svm_multi_kernels.pkl")

species = [
    "Iris setosa",
    "Iris versicolor",
    "Iris virginica"
]


class IrisInput(BaseModel):
    sepal_length: float
    sepal_width: float
    petal_length: float
    petal_width: float
    kernel: Literal["linear", "rbf", "poly", "sigmoid"] = "linear"


@app.get("/health")
def health():
    return {
        "service": "DA1",
        "model_ready": True,
        "kernels": list(models.keys())
    }


@app.post("/predict")
def predict(data: IrisInput):
    try:
        model = models[data.kernel]

        features = [[
            data.sepal_length,
            data.sepal_width,
            data.petal_length,
            data.petal_width
        ]]

        prediction = int(model.predict(features)[0])

        probabilities = model.predict_proba(features)[0]

        return {
            "name": species[prediction],
            "kernel": data.kernel,
            "probabilities": [
                round(float(p) * 100, 2)
                for p in probabilities
            ]
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )