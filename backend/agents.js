const { callLLM } = require("./llm");

// ─── Agent 1: Orchestrator ────────────────────────────────────────────────────
async function runOrchestrator(topic, provider, apiKey) {
  const text = await callLLM({
    provider,
    apiKey,
    systemPrompt: `You are a senior content strategist and orchestrator agent.
Your job is to receive a blog topic and produce a structured content plan.
You MUST respond with ONLY valid JSON — no preamble, no markdown fences, no extra text.
Return this exact schema:
{
  "title": "string",
  "target_audience": "string",
  "tone": "string",
  "word_count_target": number,
  "outline": ["section1", "section2"],
  "key_points": ["point1", "point2"],
  "rubric": {
    "clarity": "string",
    "accuracy": "string",
    "tone_match": "string",
    "structure": "string",
    "engagement": "string"
  }
}`,
    userMessage: `Blog topic: ${topic}`,
  });

  const raw = text.replace(/```json|```/g, "").trim();
  return JSON.parse(raw);
}

// ─── Agent 2: Writer ──────────────────────────────────────────────────────────
async function runWriter(plan, provider, apiKey) {
  return await callLLM({
    provider,
    apiKey,
    systemPrompt: `You are an expert blog writer. You receive a content plan in JSON and write a full blog post following it precisely.
Write the full post in Markdown. Match the tone and outline exactly.
Do NOT include any JSON, preamble, or meta-commentary — just the Markdown blog post.`,
    userMessage: `Here is the content plan:\n${JSON.stringify(plan, null, 2)}\n\nWrite the full blog post now.`,
  });
}

// ─── Agent 3: Critic ──────────────────────────────────────────────────────────
async function runCritic(plan, draft, provider, apiKey) {
  const text = await callLLM({
    provider,
    apiKey,
    systemPrompt: `You are a ruthlessly honest editorial critic agent.
Score the draft on each rubric criterion from 1-10 and list specific actionable issues.
You MUST respond with ONLY valid JSON — no preamble, no markdown fences.
Return this exact schema:
{
  "overall_score": number,
  "scores": {
    "clarity": number,
    "accuracy": number,
    "tone_match": number,
    "structure": number,
    "engagement": number
  },
  "issues": [
    { "criterion": "string", "issue": "string", "fix": "string" }
  ],
  "strengths": ["string"],
  "verdict": "string"
}`,
    userMessage: `CONTENT PLAN:\n${JSON.stringify(plan, null, 2)}\n\nDRAFT:\n${draft}\n\nEvaluate now.`,
  });

  const raw = text.replace(/```json|```/g, "").trim();
  return JSON.parse(raw);
}

// ─── Agent 4: Merge ───────────────────────────────────────────────────────────
async function runMerge(plan, draft, critique, provider, apiKey) {
  return await callLLM({
    provider,
    apiKey,
    systemPrompt: `You are a senior editor and merge agent.
Produce the final polished version of the blog post addressing every issue raised by the critic.
Write in Markdown only — no JSON, no preamble.`,
    userMessage: `CONTENT PLAN:\n${JSON.stringify(plan, null, 2)}\n\nORIGINAL DRAFT:\n${draft}\n\nCRITIQUE:\n${JSON.stringify(critique, null, 2)}\n\nWrite the final revised post now.`,
  });
}

// ─── Key Verifier ─────────────────────────────────────────────────────────────
async function verifyKey(provider, apiKey) {
  await callLLM({
    provider,
    apiKey,
    systemPrompt: "You are a helpful assistant.",
    userMessage: "Reply with only the word: ok",
  });
}

module.exports = { runOrchestrator, runWriter, runCritic, runMerge, verifyKey };
