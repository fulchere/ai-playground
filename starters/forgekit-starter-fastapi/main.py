import asyncio
import os

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

load_dotenv()

API_URL = os.getenv("FORGEKIT_API_URL", "https://useforgekit.dev")
API_KEY = os.getenv("FORGEKIT_API_KEY")

app = FastAPI(title="ForgeKit FastAPI starter")


class ScreenshotRequest(BaseModel):
    url: str


async def poll_job(client: httpx.AsyncClient, job_id: str) -> str:
    for _ in range(30):
        res = await client.get(
            f"{API_URL}/api/v1/jobs/{job_id}",
            headers={"Authorization": f"Bearer {API_KEY}"},
        )
        data = res.json()
        if data.get("status") == "completed" and data.get("resultUrl"):
            return data["resultUrl"]
        if data.get("status") == "failed":
            raise HTTPException(status_code=502, detail="Screenshot job failed")
        await asyncio.sleep(2)
    raise HTTPException(status_code=504, detail="Screenshot job timed out")


@app.post("/screenshot")
async def screenshot(body: ScreenshotRequest):
    if not API_KEY:
        raise HTTPException(status_code=500, detail="FORGEKIT_API_KEY not set")

    async with httpx.AsyncClient(timeout=30.0) as client:
        create = await client.post(
            f"{API_URL}/api/v1/screenshot",
            headers={
                "Authorization": f"Bearer {API_KEY}",
                "Content-Type": "application/json",
            },
            json={"url": body.url, "width": 1280},
        )
        if create.status_code >= 400:
            raise HTTPException(status_code=create.status_code, detail=create.text)
        job_id = create.json()["jobId"]
        result_url = await poll_job(client, job_id)
        return {"jobId": job_id, "resultUrl": result_url}
