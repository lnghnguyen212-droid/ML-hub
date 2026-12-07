import json
import joblib
import pandas as pd

from pathlib import Path
from fastapi import FastAPI
from pydantic import BaseModel, Field, FiniteFloat
from sklearn.datasets import load_breast_cancer

app = FastAPI(title="DA2 - Breast Cancer SVM")

BASE_DIR = Path(__file__).resolve().parent

# Đọc mô hình và metadata
model = joblib.load(
    BASE_DIR / "breast_cancer_svm.joblib"
)

metadata = json.loads(
    (BASE_DIR / "metadata.json").read_text(encoding="utf-8")
)

feature_names = metadata["feature_names"]
class_mapping = metadata["class_mapping"]


# Dữ liệu đầu vào gồm 30 đặc trưng
class CancerInput(BaseModel):
    features: list[FiniteFloat] = Field(
        min_length=30,
        max_length=30
    )


# Kiểm tra trạng thái API
@app.get("/health")
def health():
    return {
        "service": "DA2",
        "model_ready": True,
        "kernel": "rbf",
        "number_of_features": len(feature_names)
    }


# Cung cấp tên các đặc trưng
@app.get("/features")
def features():
    return {"features": feature_names}


# Lấy mẫu dữ liệu để kiểm thử
@app.get("/sample")
def sample():
    dataset = load_breast_cancer()

    return {
        "features": dataset.data[0].tolist(),
        "actual_class": class_mapping[str(dataset.target[0])]
    }


# Dự đoán
@app.post("/predict")
def predict(data: CancerInput):

    X = pd.DataFrame(
        [data.features],
        columns=feature_names
    )

    prediction = int(model.predict(X)[0])
    probabilities = model.predict_proba(X)[0]

    return {
        "prediction": prediction,
        "label": class_mapping[str(prediction)],
        "result": "Lành tính" if prediction == 1 else "Ác tính",
        "kernel": "rbf",
        "probabilities": {
            class_mapping[str(int(c))]: round(float(p) * 100, 2)
            for c, p in zip(model.classes_, probabilities)
        },
        "warning": "Chỉ phục vụ học tập, không thay thế chẩn đoán y khoa."
    }