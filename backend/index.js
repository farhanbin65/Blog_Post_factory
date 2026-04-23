require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { runOrchestrator, runWriter, runCritic, runMerge, verifyKey } = require("./agents");

const VALID_PROVIDERS = ["anthropic", "openai", "groq", "gemini"];

const app = express();
app.use(cors());
app.use(express.json());

// ─── SSE Pipeline Endpoint ────────────────────────────────────────────────────
app.get("/api/generate", async (req, res) => {
  const { topic, key, provider } = req.query;

  if (!topic) return res.status(400).json({ error: "topic required" });
  if (!key) return res.status(401).json({ error: "API key required" });
  if (!VALID_PROVIDERS.includes(provider)) {
    return res.status(400).json({ error: "Invalid provider" });
  }

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  const send = (event, data) => {
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  };

  try {
    send("stage", { agent: "orchestrator", status: "running" });
    const plan = await runOrchestrator(topic, provider, key);
    send("result", { agent: "orchestrator", data: plan });

    send("stage", { agent: "writer", status: "running" });
    const draft = await runWriter(plan, provider, key);
    send("result", { agent: "writer", data: draft });

    send("stage", { agent: "critic", status: "running" });
    const critique = await runCritic(plan, draft, provider, key);
    send("result", { agent: "critic", data: critique });

    send("stage", { agent: "merge", status: "running" });
    const final = await runMerge(plan, draft, critique, provider, key);
    send("result", { agent: "merge", data: final });

    send("done", { message: "Pipeline complete" });
  } catch (err) {
    console.error(err);
    send("error", { message: err.message });
  } finally {
    res.end();
  }
});

// ─── Key Verification Endpoint ────────────────────────────────────────────────
app.post("/api/verify-key", async (req, res) => {
  const { provider, key } = req.body;

  if (!key || !provider) {
    return res.status(400).json({ valid: false, error: "Missing key or provider" });
  }

  try {
    await verifyKey(provider, key);
    res.json({ valid: true });
  } catch (err) {
    const msg = err.message || "";
    if (msg.includes("401") || msg.includes("invalid") || msg.includes("API key")) {
      res.json({ valid: false, error: "Invalid API key — check and try again" });
    } else if (msg.includes("429")) {
      res.json({ valid: false, error: "Rate limited — your key works but has no quota" });
    } else {
      res.json({ valid: false, error: `Error: ${msg}` });
    }
  }
});

app.get("/health", (_, res) => res.json({ status: "ok" }));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
