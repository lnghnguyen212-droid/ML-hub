
import joblib
import pandas as pd
import sklearn
import logging

from pathlib import Path
from fastapi import FastAPI
from pydantic import BaseModel, FiniteFloat
from database import init_db, save_prediction

app = FastAPI(title="DA3 - Air Quality Estimation")

@app.on_event("startup")
def startup():
    init_db()

BASE_DIR = Path(__file__).resolve().parent

model = joblib.load(
    BASE_DIR / "air_quality_rf_ensemble.pkl"
)

feature_names = list(model.feature_names_in_)

class AirQualityInput(BaseModel):
    PM10: FiniteFloat
    SO2: FiniteFloat
    NO2: FiniteFloat
    CO: FiniteFloat
    O3: FiniteFloat
    TEMP: FiniteFloat
    PRES: FiniteFloat
    DEWP: FiniteFloat
    RAIN: FiniteFloat
    WSPM: FiniteFloat

@app.get("/health")
def health():
    return {
        "service": "DA3",
        "model_ready": True,
        "model": "Voting Regressor",
        "sklearn_version": sklearn.__version__,
        "number_of_features": len(feature_names)
    }

@app.get("/features")
def features():
    return {"features": feature_names}

@app.get("/sample")
def sample():
    return {
        "PM10": 85,
        "SO2": 12,
        "NO2": 35,
        "CO": 800,
        "O3": 45,
        "TEMP": 25,
        "PRES": 1012,
        "DEWP": 18,
        "RAIN": 0,
        "WSPM": 2.5
    }

@app.post("/predict")
def predict(data: AirQualityInput):

    X = pd.DataFrame(
        [data.model_dump()],
        columns=feature_names
    )

    prediction = float(model.predict(X)[0])

    try:
        save_prediction(
            data.model_dump(),
            round(prediction, 2)
        )
    except Exception:
        logging.exception("Khong luu duoc du bao DA3")

    return {
        "pm25": round(prediction, 2),
        "unit": "ug/m3",
        "model": "Random Forest + Gradient Boosting",
        "method": "Voting Regressor",
        "warning": "Mo hinh huan luyen tren du lieu mo phong."
    }