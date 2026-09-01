import express from "express";

const app = express();
app.use(express.json());

const API_URL = process.env.FORGEKIT_API_URL ?? "https://useforgekit.dev";
const API_KEY = process.env.FORGEKIT_API_KEY;
const PORT = Number(process.env.PORT ?? 4000);

async function pollJob(jobId) {
  for (let i = 0; i < 30; i++) {
    const res = await fetch(`${API_URL}/api/v1/jobs/${jobId}`, {
      headers: { Authorization: `Bearer ${API_KEY}` },
    });
    const data = await res.json();
    if (data.status === "completed" && data.resultUrl) return data.resultUrl;
    if (data.status === "failed") throw new Error("Screenshot job failed");
    await new Promise((r) => setTimeout(r, 2000));
  }
  throw new Error("Screenshot job timed out");
}

app.post("/screenshot", async (req, res) => {
  if (!API_KEY) {
    return res.status(500).json({ error: "FORGEKIT_API_KEY not set" });
  }
  const { url } = req.body ?? {};
  if (!url) return res.status(400).json({ error: "url required" });

  const create = await fetch(`${API_URL}/api/v1/screenshot`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ url, width: 1280 }),
  });

  if (!create.ok) {
    return res.status(create.status).json(await create.json());
  }

  const { jobId } = await create.json();
  const resultUrl = await pollJob(jobId);
  return res.json({ jobId, resultUrl });
});

app.listen(PORT, () => {
  console.log(`Listening on http://localhost:${PORT}`);
});
