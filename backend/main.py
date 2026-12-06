import os
import secrets

from pathlib import Path
from fastapi import FastAPI, Request, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from starlette.middleware.sessions import SessionMiddleware
from pydantic import BaseModel, Field

from .gateway import check_all_services
from .database import init_db
from .auth import register_user, login_user

app = FastAPI(
    title="ML Nexus API",
    version="1.0.0"
)

@app.on_event("startup")
def startup():
    init_db()


class UserInput(BaseModel):
    username: str = Field(min_length=1, max_length=255)
    password: str = Field(min_length=8, max_length=128)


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


@app.get("/api/me")
def get_current_user(request: Request):
    username = request.session.get("user")

    if not username:
        raise HTTPException(401, "Chưa đăng nhập")

    return {"username": username}

@app.post("/api/logout")
def logout(request: Request):
    request.session.clear()

    return {
        "success": True,
        "message": "Đăng xuất thành công!"
    }
@app.get("/health")
def health():
    return {
        "service": "ML Nexus",
        "status": "online"
    }


@app.get("/api/services")
async def services():
    return await check_all_services()


BASE_DIR = Path(__file__).resolve().parent.parent

app.mount(
    "/css",
    StaticFiles(directory=BASE_DIR / "css"),
    name="css"
)

app.mount(
    "/js",
    StaticFiles(directory=BASE_DIR / "js"),
    name="js"
)


@app.get("/")
def home():
    from fastapi.responses import FileResponse

    return FileResponse(BASE_DIR / "index.html")
