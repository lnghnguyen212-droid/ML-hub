
import os
import asyncio
import time
import httpx

from .config import PROJECTS


async def check_service(project_id, client):
    project = PROJECTS[project_id]
    start = time.perf_counter()

    try:
        response = await client.get(
            project["url"] + project["health"]
        )

        latency = round(
            (time.perf_counter() - start) * 1000, 2
        )

        return {
            "id": project_id,
            "name": project["name"],
            "status": "online" if response.is_success else "error",
            "latency": latency,
            "status_code": response.status_code
        }

    except httpx.RequestError:
        return {
            "id": project_id,
            "name": project["name"],
            "status": "unreachable",
            "latency": None
        }


async def check_all_services():
    async with httpx.AsyncClient(
        timeout=60,
        follow_redirects=True
    ) as client:

        tasks = [
            check_service(project_id, client)
            for project_id in PROJECTS
        ]

        return await asyncio.gather(*tasks)
    import os

async def predict_iris(data):
    url = os.getenv(
        "DA1_SERVICE_URL",
        "http://127.0.0.1:8001"
    )
    async with httpx.AsyncClient(timeout=60) as client:
        response = await client.post(
            url.rstrip("/") + "/predict",
            json=data
        )

        response.raise_for_status()

        return response.json()
async def predict_cancer(data):
    url = os.getenv(
        "DA2_SERVICE_URL",
        "http://127.0.0.1:8002"
    )

    async with httpx.AsyncClient(timeout=60) as client:
        response = await client.post(
            url.rstrip("/") + "/predict",
            json=data
        )

        response.raise_for_status()
        return response.json()


async def get_cancer_sample():
    url = os.getenv(
        "DA2_SERVICE_URL",
        "http://127.0.0.1:8002"
    )

    async with httpx.AsyncClient(timeout=60) as client:
        response = await client.get(
            url.rstrip("/") + "/sample"
        )

        response.raise_for_status()
        return response.json()
async def predict_air_quality(data):
    url = os.getenv(
        "DA3_SERVICE_URL",
        "http://127.0.0.1:8003"
    )

    async with httpx.AsyncClient(timeout=60) as client:
        response = await client.post(
            url.rstrip("/") + "/predict",
            json=data
        )

        response.raise_for_status()
        return response.json()

async def get_air_quality_sample():
    url = os.getenv(
        "DA3_SERVICE_URL",
        "http://127.0.0.1:8003"
    )

    async with httpx.AsyncClient(timeout=60) as client:
        response = await client.get(
            url.rstrip("/") + "/sample"
        )

        response.raise_for_status()
        return response.json()