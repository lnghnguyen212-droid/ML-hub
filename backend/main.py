import os
import httpx
from importlib import import_module
from pathlib import Path
from fastapi import FastAPI, HTTPException, Query
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import ValidationError
from .config import PROJECTS

BASE_DIR = Path(__file__).resolve().parent.parent
app = FastAPI(title="ML Hub Guest", docs_url=None, redoc_url=None, openapi_url=None)


@app.get("/health")
def health():
    return {"service": "ML Hub Guest", "status": "online"}


# Load only the selected bundled model. Guest predictions never use the account DB.
LABS = {"da1": "IrisInput", "da2": "CancerInput", "da3": "AirQualityInput"}


def lab(project):
    if project not in LABS:
        raise HTTPException(404, "Không có mô hình này")
    try:
        return import_module(f"services.{project}.main")
    except Exception as exc:
        raise HTTPException(503, f"Chưa tải được mô hình {project.upper()}") from exc


@app.get("/api/{project}/sample")
def sample(project: str):
    if project not in ("da2", "da3"):
        raise HTTPException(404)
    return lab(project).sample()


@app.post("/api/{project}/predict")
def predict(project: str, data: dict):
    module = lab(project)
    try:
        inputs = getattr(module, LABS[project])(**data)
    except ValidationError:
        raise HTTPException(422, "Thông số đầu vào không hợp lệ")
    return module.predict(inputs)


async def movie_api(path, params=None):

    api_key = os.getenv("MLHUB_API_KEY")

    guest_url = os.getenv("MOVIEMATCH_GUEST_URL", "").strip().rstrip("/")
    if not guest_url and not api_key:
        raise HTTPException(
            503, "Chưa cấu hình kết nối MovieMatch"
        )

    url = guest_url or PROJECTS["da4"]["url"]

    try:
        async with httpx.AsyncClient(timeout=60) as client:

            response = await client.get(
                url + path,
                params=params,
                headers={} if guest_url else {"X-MLHub-Key": api_key}
            )

            response.raise_for_status()

            return response.json()

    except httpx.RequestError:
        raise HTTPException(
            503, "Không thể kết nối MovieMatch"
        )

    except httpx.HTTPStatusError:
        raise HTTPException(
            502, "MovieMatch không thể xử lý yêu cầu"
        )


@app.get("/api/da4/movies")
async def da4_movies(
    q: str = Query("", max_length=150)
):


    return await movie_api(
        "/api/movies",
        {"q": q}
    )


@app.get("/api/da4/recommendations/{movie_id}")
async def da4_recommendations(
    movie_id: int,
    limit: int = Query(10, ge=1, le=20)
):


    return await movie_api(
        f"/api/recommendations/{movie_id}",
        {"limit": limit}
    )


@app.get("/api/da4/images/{movie_id}")
async def da4_images(
    movie_id: int,
):


    return await movie_api(
        f"/api/images/{movie_id}"
    )
# Ket noi CSS
app.mount(
    "/css",
    StaticFiles(directory=BASE_DIR / "css"),
    name="css"
)


# Ket noi JavaScript
app.mount(
    "/js",
    StaticFiles(directory=BASE_DIR / "js"),
    name="js"
)


# Trang chu
@app.get("/")
def home():
    return FileResponse(BASE_DIR / "index.html")

