
import os
from fastapi import Query
from .config import PROJECTS
import secrets
from fastapi.responses import RedirectResponse
from urllib.parse import urlencode
from pathlib import Path
from fastapi import FastAPI, Request, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from starlette.middleware.sessions import SessionMiddleware
from pydantic import BaseModel, Field
from .sso import (
    init_sso,
    create_code,
    verify_code,
    CLIENTS
)
from .gateway import (
    check_all_services,
    predict_iris,
    predict_cancer,
    get_cancer_sample,
    predict_air_quality,
    get_air_quality_sample
)
import httpx
from .database import init_db
from .auth import register_user, login_user


BASE_DIR = Path(__file__).resolve().parent.parent

app = FastAPI(
    title="ML Hub API",
    version="1.0.0"
)


# Cau hinh phien dang nhap
app.add_middleware(
    SessionMiddleware,
    secret_key=os.getenv("SESSION_SECRET") or secrets.token_hex(32),
    same_site="lax",
    https_only=os.getenv("RENDER") == "true"
)


# Khoi tao database
@app.on_event("startup")
def startup():
    init_db()
    init_sso()


# Du lieu dang nhap va dang ky
class UserInput(BaseModel):
    username: str = Field(min_length=1, max_length=255)
    password: str = Field(min_length=8, max_length=128)


# API dang ky
@app.post("/api/register")
def register(data: UserInput):
    success, message = register_user(
        data.username, data.password
    )

    if not success:
        raise HTTPException(400, message)

    return {
        "success": True,
        "message": message
    }


# API dang nhap
@app.post("/api/login")
def login(data: UserInput, request: Request):
    success, message = login_user(
        data.username, data.password
    )

    if not success:
        raise HTTPException(401, message)

    request.session["user"] = data.username

    return {
        "success": True,
        "message": message,
        "username": data.username
    }


# Kiem tra tai khoan dang nhap
@app.get("/api/me")
def get_current_user(request: Request):
    username = request.session.get("user")

    if not username:
        raise HTTPException(401, "Chưa đăng nhập")

    return {"username": username}


# API dang xuat
@app.post("/api/logout")
def logout(request: Request):
    request.session.clear()

    return {
        "success": True,
        "message": "Đăng xuất thành công!"
    }


# Kiem tra trang thai DA4
@app.get("/health")
def health():
    return {
        "service": "ML Hub",
        "status": "online"
    }


# Kiem tra trang thai DA1, DA2, DA3
@app.get("/api/services")
async def services(request: Request):
    if not request.session.get("user"):
        raise HTTPException(
            status_code=401,
            detail="Vui lòng đăng nhập!"
        )

    return await check_all_services()
# du doan da1
@app.post("/api/da1/predict")
async def da1_predict(data: dict, request: Request):

    if not request.session.get("user"):
        raise HTTPException(
            status_code=401,
            detail="Vui lòng đăng nhập!"
        )

    try:
        return await predict_iris(data)

    except httpx.RequestError:
        raise HTTPException(
            status_code=503,
            detail="Không thể kết nối dịch vụ DA1!"
        )

    except httpx.HTTPStatusError as e:
        raise HTTPException(
            status_code=e.response.status_code,
            detail="Dịch vụ DA1 không thể xử lý yêu cầu!"
        )
    # API du doan DA2
@app.post("/api/da2/predict")
async def da2_predict(data: dict, request: Request):

    if not request.session.get("user"):
        raise HTTPException(
            status_code=401,
            detail="Vui lòng đăng nhập!"
        )

    try:
        return await predict_cancer(data)

    except httpx.RequestError:
        raise HTTPException(
            status_code=503,
            detail="Không thể kết nối dịch vụ DA2!"
        )

    except httpx.HTTPStatusError as e:
        raise HTTPException(
            status_code=e.response.status_code,
            detail="Dịch vụ DA2 không thể xử lý yêu cầu!"
        )


# API lay du lieu mau DA2
@app.get("/api/da2/sample")
async def da2_sample(request: Request):

    if not request.session.get("user"):
        raise HTTPException(
            status_code=401,
            detail="Vui lòng đăng nhập!"
        )

    try:
        return await get_cancer_sample()

    except httpx.RequestError:
        raise HTTPException(
            status_code=503,
            detail="Không thể kết nối dịch vụ DA2!"
        )

    except httpx.HTTPStatusError as e:
        raise HTTPException(
            status_code=e.response.status_code,
            detail="Không thể lấy dữ liệu mẫu!"
        )
    # API du doan DA3
@app.post("/api/da3/predict")
async def da3_predict(data: dict, request: Request):

    if not request.session.get("user"):
        raise HTTPException(
            status_code=401,
            detail="Vui lòng đăng nhập!"
        )

    try:
        return await predict_air_quality(data)

    except httpx.RequestError:
        raise HTTPException(
            status_code=503,
            detail="Không thể kết nối dịch vụ DA3!"
        )

    except httpx.HTTPStatusError as e:
        raise HTTPException(
            status_code=e.response.status_code,
            detail="Dịch vụ DA3 không thể xử lý yêu cầu!"
        )

# API lay du lieu mau DA3
@app.get("/api/da3/sample")
async def da3_sample(request: Request):

    if not request.session.get("user"):
        raise HTTPException(
            status_code=401,
            detail="Vui lòng đăng nhập!"
        )

    try:
        return await get_air_quality_sample()

    except httpx.RequestError:
        raise HTTPException(
            status_code=503,
            detail="Không thể kết nối dịch vụ DA3!"
        )

    except httpx.HTTPStatusError as e:
        raise HTTPException(
            status_code=e.response.status_code,
            detail="Không thể lấy dữ liệu mẫu DA3!"
        )
    # Du lieu xac minh SSO
class SSOInput(BaseModel):
    code: str
    project: str
    client_secret: str


# Cap ma xac thuc
@app.post("/api/sso/create/{project}")
def sso_create(project: str, request: Request):

    username = request.session.get("user")

    if not username:
        raise HTTPException(401, "Chưa đăng nhập!")

    if project not in CLIENTS:
        raise HTTPException(404, "Dự án không tồn tại!")

    if request.headers.get("origin") != \
            "https://mlhub-da4-app.onrender.com":
        raise HTTPException(403, "Origin không hợp lệ!")

    code = create_code(username, project)

    return {"code": code}


# Xac minh ma xac thuc
@app.post("/api/sso/verify")
def sso_verify(data: SSOInput):

    username = verify_code(
        data.code,
        data.project,
        data.client_secret
    )

    if not username:
        raise HTTPException(
            401,
            "Mã xác thực không hợp lệ!"
        )

    return {
        "success": True,
        "username": username
    }
@app.get("/sso/authorize/{project}")
def sso_authorize(
    project: str,
    state: str,
    request: Request
):
    username = request.session.get("user")

    if not username:
        raise HTTPException(401, "Vui lòng đăng nhập DA4!")

    if project not in CLIENTS:
        raise HTTPException(404, "Dự án không tồn tại!")

    code = create_code(username, project)

    params = urlencode({
        "code": code,
        "state": state
    })

    url = CLIENTS[project]["url"]

    return RedirectResponse(
        f"{url}/sso/callback?{params}",
        status_code=303,
        headers={"Cache-Control": "no-store"}
    )
    # =========================
# DA4 - MOVIEMATCH
# =========================

async def movie_api(path, params=None):

    api_key = os.getenv("MLHUB_API_KEY")

    if not api_key:
        raise HTTPException(
            503, "Chưa cấu hình kết nối MovieMatch"
        )

    url = PROJECTS["da4"]["url"]

    try:
        async with httpx.AsyncClient(timeout=60) as client:

            response = await client.get(
                url + path,
                params=params,
                headers={
                    "X-MLHub-Key": api_key
                }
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
    request: Request,
    q: str = Query("", max_length=150)
):

    if not request.session.get("user"):
        raise HTTPException(401, "Vui lòng đăng nhập!")

    return await movie_api(
        "/api/movies",
        {"q": q}
    )


@app.get("/api/da4/recommendations/{movie_id}")
async def da4_recommendations(
    movie_id: int,
    request: Request,
    limit: int = Query(10, ge=1, le=20)
):

    if not request.session.get("user"):
        raise HTTPException(401, "Vui lòng đăng nhập!")

    return await movie_api(
        f"/api/recommendations/{movie_id}",
        {"limit": limit}
    )


@app.get("/api/da4/images/{movie_id}")
async def da4_images(
    movie_id: int,
    request: Request
):

    if not request.session.get("user"):
        raise HTTPException(401, "Vui lòng đăng nhập!")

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
