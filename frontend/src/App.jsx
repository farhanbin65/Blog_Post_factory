import { useState, useRef } from "react";
import ReactMarkdown from "react-markdown";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:3001";

const AGENTS = [
  {
    id: "orchestrator",
    label: "Orchestrator",
    icon: "⬡",
    desc: "Builds the content plan & rubric",
    color: "#7c6af7",
  },
  {
    id: "writer",
    label: "Writer",
    icon: "✍",
    desc: "Drafts the full blog post",
    color: "#3ecfcf",
  },
  {
    id: "critic",
    label: "Critic",
    icon: "⚖",
    desc: "Scores & critiques the draft",
    color: "#f7a04a",
  },
  {
    id: "merge",
    label: "Merge",
    icon: "✦",
    desc: "Produces the final revised post",
    color: "#6af78a",
  },
];

function ScoreBadge({ label, score }) {
  const color =
    score >= 8 ? "#6af78a" : score >= 6 ? "#f7a04a" : "#f76a6a";
  return (
    <div className="flex flex-col items-center gap-1">
      <div
        className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-mono font-bold"
        style={{ border: `2px solid ${color}`, color }}
      >
        {score}
      </div>
      <span className="text-xs text-gray-400 capitalize">{label}</span>
    </div>
  );
}

function AgentCard({ agent, status, result }) {
  const [open, setOpen] = useState(false);
  const isRunning = status === "running";
  const isDone = status === "done";

  return (
    <div
      className="rounded-xl border transition-all duration-300"
      style={{
        borderColor: isDone
          ? agent.color + "66"
          : isRunning
          ? agent.color
          : "#2a2a3a",
        background: isRunning
          ? agent.color + "0d"
          : isDone
          ? "#13131e"
          : "#0d0d16",
        boxShadow: isRunning ? `0 0 24px ${agent.color}33` : "none",
      }}
    >
      <div
        className="flex items-center gap-4 p-4 cursor-pointer select-none"
        onClick={() => isDone && setOpen((o) => !o)}
      >
        <div
          className="text-2xl w-10 h-10 flex items-center justify-center rounded-lg"
          style={{ background: agent.color + "22", color: agent.color }}
        >
          {agent.icon}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span
              className="font-display font-bold text-base"
              style={{ color: isDone || isRunning ? agent.color : "#666" }}
            >
              {agent.label}
            </span>
            {isRunning && (
              <span
                className="text-xs px-2 py-0.5 rounded-full font-mono animate-pulse"
                style={{ background: agent.color + "22", color: agent.color }}
              >
                running
              </span>
            )}
            {isDone && (
              <span
                className="text-xs px-2 py-0.5 rounded-full font-mono"
                style={{ background: "#6af78a22", color: "#6af78a" }}
              >
                done
              </span>
            )}
          </div>
          <p className="text-xs text-gray-500 mt-0.5">{agent.desc}</p>
        </div>
        {isDone && (
          <span className="text-gray-500 text-sm">{open ? "▲" : "▼"}</span>
        )}
      </div>

      {isDone && open && result && (
        <div
          className="border-t px-4 pb-4 pt-3"
          style={{ borderColor: agent.color + "33" }}
        >
          <AgentResult agentId={agent.id} result={result} color={agent.color} />
        </div>
      )}
    </div>
  );
}

function AgentResult({ agentId, result, color }) {
  if (agentId === "orchestrator") {
    return (
      <div className="space-y-3 text-sm">
        <div>
          <span
            className="font-mono text-xs uppercase tracking-widest"
            style={{ color }}
          >
            Title
          </span>
          <p className="mt-1 font-display text-lg font-semibold text-white">
            {result.title}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <span
              className="font-mono text-xs uppercase tracking-widest"
              style={{ color }}
            >
              Audience
            </span>
            <p className="text-gray-300 mt-1">{result.target_audience}</p>
          </div>
          <div>
            <span
              className="font-mono text-xs uppercase tracking-widest"
              style={{ color }}
            >
              Tone
            </span>
            <p className="text-gray-300 mt-1">{result.tone}</p>
          </div>
        </div>
        <div>
          <span
            className="font-mono text-xs uppercase tracking-widest"
            style={{ color }}
          >
            Outline
          </span>
          <ol className="mt-1 space-y-1 list-decimal list-inside text-gray-300">
            {result.outline?.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>
        </div>
        <div>
          <span
            className="font-mono text-xs uppercase tracking-widest"
            style={{ color }}
          >
            Rubric
          </span>
          <div className="mt-1 space-y-1">
            {Object.entries(result.rubric || {}).map(([k, v]) => (
              <div key={k} className="flex gap-2">
                <span className="capitalize text-gray-400 w-24 shrink-0">
                  {k}
                </span>
                <span className="text-gray-500 text-xs">{v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (agentId === "writer" || agentId === "merge") {
    return (
      <div className="prose prose-invert prose-sm max-w-none text-gray-300">
        <ReactMarkdown>{result}</ReactMarkdown>
      </div>
    );
  }

  if (agentId === "critic") {
    return (
      <div className="space-y-4 text-sm">
        <div>
          <span
            className="font-mono text-xs uppercase tracking-widest"
            style={{ color }}
          >
            Scores
          </span>
          <div className="flex gap-4 mt-2 flex-wrap">
            {Object.entries(result.scores || {}).map(([k, v]) => (
              <ScoreBadge key={k} label={k} score={v} />
            ))}
            <ScoreBadge label="overall" score={result.overall_score} />
          </div>
        </div>
        <div>
          <span
            className="font-mono text-xs uppercase tracking-widest"
            style={{ color }}
          >
            Issues
          </span>
          <div className="mt-2 space-y-2">
            {result.issues?.map((issue, i) => (
              <div
                key={i}
                className="rounded-lg p-3 border border-orange-900/30 bg-orange-950/20"
              >
                <div className="font-semibold capitalize text-orange-300">
                  {issue.criterion}
                </div>
                <div className="text-gray-400 mt-0.5">{issue.issue}</div>
                <div className="text-orange-200 mt-1 text-xs">
                  → {issue.fix}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div>
          <span
            className="font-mono text-xs uppercase tracking-widest"
            style={{ color }}
          >
            Strengths
          </span>
          <ul className="mt-1 space-y-1 list-disc list-inside text-gray-300">
            {result.strengths?.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-lg p-3 border border-purple-900/30 bg-purple-950/20">
          <span className="font-mono text-xs uppercase tracking-widest text-purple-400">
            Verdict
          </span>
          <p className="text-gray-300 mt-1">{result.verdict}</p>
        </div>
      </div>
    );
  }

  return null;
}

export default function App() {
  const [provider, setProvider] = useState("groq");
  const [apiKey, setApiKey] = useState("");
  const [keyStatus, setKeyStatus] = useState("idle"); // idle | checking | valid | invalid
  const [keyError, setKeyError] = useState("");
  const [topic, setTopic] = useState("");
  const [running, setRunning] = useState(false);
  const [agentStates, setAgentStates] = useState({});
  const [currentAgent, setCurrentAgent] = useState(null);
  const [error, setError] = useState(null);
  const [done, setDone] = useState(false);
  const eventSourceRef = useRef(null);

  const setAgentStatus = (id, status) =>
    setAgentStates((prev) => ({ ...prev, [id]: { ...prev[id], status } }));

  const setAgentResult = (id, data) =>
    setAgentStates((prev) => ({
      ...prev,
      [id]: { ...prev[id], status: "done", result: data },
    }));

  const verifyKey = async () => {
    if (!apiKey.trim()) return;
    setKeyStatus("checking");
    setKeyError("");
    try {
      const res = await fetch(`${BACKEND_URL}/api/verify-key`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider, key: apiKey }),
      });
      const data = await res.json();
      if (data.valid) {
        setKeyStatus("valid");
      } else {
        setKeyStatus("invalid");
        setKeyError(data.error || "Invalid key");
      }
    } catch {
      setKeyStatus("invalid");
      setKeyError("Could not reach server");
    }
  };

  const run = () => {
    if (!topic.trim()) return;
    if (!apiKey.trim()) {
      setError("Please add an API key before generating.");
      return;
    }
    setRunning(true);
    setDone(false);
    setError(null);
    setAgentStates({});
    setCurrentAgent(null);

    const es = new EventSource(
      `${BACKEND_URL}/api/generate?topic=${encodeURIComponent(topic)}&key=${encodeURIComponent(apiKey)}&provider=${provider}`
    );
    eventSourceRef.current = es;

    es.addEventListener("stage", (e) => {
      const { agent } = JSON.parse(e.data);
      setCurrentAgent(agent);
      setAgentStatus(agent, "running");
    });

    es.addEventListener("result", (e) => {
      const { agent, data } = JSON.parse(e.data);
      setAgentResult(agent, data);
    });

    es.addEventListener("done", () => {
      setDone(true);
      setRunning(false);
      setCurrentAgent(null);
      es.close();
    });

    es.addEventListener("error", (e) => {
      try {
        const { message } = JSON.parse(e.data);
        setError(message);
      } catch {
        setError("Pipeline error");
      }
      setRunning(false);
      es.close();
    });

    es.onerror = () => {
      if (running) {
        setError("Connection lost");
        setRunning(false);
        es.close();
      }
    };
  };

  const reset = () => {
    eventSourceRef.current?.close();
    setRunning(false);
    setDone(false);
    setError(null);
    setAgentStates({});
    setCurrentAgent(null);
    setTopic("");
    setKeyStatus("idle");
    setKeyError("");
  };

  const hasAnyResult = Object.values(agentStates).some((s) => s?.status);

  return (
    <div className="min-h-screen" style={{ background: "#0a0a0f" }}>
      {/* Header */}
      <div className="border-b border-white/5 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center text-base"
            style={{
              background: "linear-gradient(135deg, #7c6af7, #3ecfcf)",
            }}
          >
            ⬡
          </div>
          <span className="font-display font-bold text-white tracking-tight">
            Blog Post Factory
          </span>
          <span className="text-xs font-mono text-gray-600 border border-gray-700 px-2 py-0.5 rounded">
            multi-agent
          </span>
        </div>
        <a
          href="https://github.com/farhanbin65"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-mono text-gray-500 hover:text-gray-300 transition-colors"
        >
          github ↗
        </a>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-10 space-y-8">
        {/* Hero */}
        {!hasAnyResult && (
          <div className="text-center space-y-3 py-6">
            <h1 className="font-display text-4xl font-extrabold text-white leading-tight">
              Turn a topic into a
              <br />
              <span
                style={{
                  background: "linear-gradient(90deg, #7c6af7, #3ecfcf)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                polished blog post
              </span>
            </h1>
            <p className="text-gray-500 text-base max-w-md mx-auto font-body">
              Four AI agents — Orchestrator → Writer → Critic → Merge — each
              visible in real time.
            </p>
          </div>
        )}

        {/* Provider Selector + API Key Input */}
        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
          {/* Provider tabs */}
          <div className="grid grid-cols-4 gap-2">
            {[
              { id: "groq", label: "Groq", badge: "FREE" },
              { id: "gemini", label: "Gemini", badge: "FREE" },
              { id: "openai", label: "OpenAI", badge: null },
              { id: "anthropic", label: "Anthropic", badge: null },
            ].map((p) => (
              <button
                key={p.id}
                onClick={() => { setProvider(p.id); setApiKey(""); setKeyStatus("idle"); setKeyError(""); }}
                disabled={running}
                className="rounded-lg py-2 px-3 text-xs font-mono border transition-all flex flex-col items-center gap-1"
                style={{
                  borderColor: provider === p.id ? "#7c6af7" : "#2a2a3a",
                  background: provider === p.id ? "#7c6af722" : "transparent",
                  color: provider === p.id ? "#7c6af7" : "#666",
                }}
              >
                <span>{p.label}</span>
                {p.badge && (
                  <span className="text-green-400 text-[10px]">{p.badge}</span>
                )}
              </button>
            ))}
          </div>

          {/* Key input + Verify button */}
          <div className="space-y-2">
            <label className="text-xs font-mono uppercase tracking-widest text-gray-500">
              {provider.toUpperCase()} API KEY
            </label>
            <div className="flex gap-2">
              <input
                className="flex-1 bg-white/5 border rounded-lg px-4 py-2.5 text-white placeholder-gray-600 font-mono text-sm focus:outline-none transition-colors"
                style={{
                  borderColor:
                    keyStatus === "valid" ? "#6af78a" :
                    keyStatus === "invalid" ? "#f76a6a" :
                    "#ffffff1a",
                }}
                placeholder={
                  provider === "anthropic" ? "sk-ant-..." :
                  provider === "openai" ? "sk-..." :
                  provider === "groq" ? "gsk_..." :
                  "AIza..."
                }
                type="password"
                value={apiKey}
                onChange={(e) => { setApiKey(e.target.value); setKeyStatus("idle"); setKeyError(""); }}
                disabled={running}
              />
              <button
                onClick={verifyKey}
                disabled={!apiKey.trim() || keyStatus === "checking" || running}
                className="px-4 py-2.5 rounded-lg text-sm font-mono border transition-all disabled:opacity-40"
                style={{
                  borderColor:
                    keyStatus === "valid" ? "#6af78a" :
                    keyStatus === "invalid" ? "#f76a6a" :
                    "#ffffff1a",
                  color:
                    keyStatus === "valid" ? "#6af78a" :
                    keyStatus === "invalid" ? "#f76a6a" :
                    "#888",
                  background: "transparent",
                }}
              >
                {keyStatus === "checking" ? "..." :
                 keyStatus === "valid" ? "✓ Verified" :
                 keyStatus === "invalid" ? "✗ Invalid" :
                 "Verify"}
              </button>
            </div>

            {keyStatus === "valid" && (
              <p className="text-xs text-green-400">✓ Key verified — ready to generate</p>
            )}
            {keyStatus === "invalid" && (
              <p className="text-xs text-red-400">{keyError}</p>
            )}
            {keyStatus === "idle" && (
              <p className="text-xs text-gray-600">
                Your key is never stored — sent directly to the API and discarded.{" "}
                <a
                  href={
                    provider === "groq" ? "https://console.groq.com/keys" :
                    provider === "gemini" ? "https://aistudio.google.com/app/apikey" :
                    provider === "openai" ? "https://platform.openai.com/api-keys" :
                    "https://console.anthropic.com/keys"
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-purple-400 hover:text-purple-300"
                >
                  Get a free {provider.charAt(0).toUpperCase() + provider.slice(1)} key ↗
                </a>
              </p>
            )}
          </div>
        </div>

        {/* Input */}
        <div className="flex gap-3">
          <input
            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 font-body focus:outline-none focus:border-purple-500/60 transition-colors"
            placeholder="e.g. Why every developer should learn system design"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !running && run()}
            disabled={running}
          />
          {hasAnyResult && (
            <button
              onClick={reset}
              className="px-5 py-3 rounded-xl font-display font-semibold text-sm border border-white/10 text-gray-400 hover:text-white hover:border-white/20 transition-all"
            >
              Reset
            </button>
          )}
          <button
            onClick={run}
            disabled={running || !topic.trim() || keyStatus !== "valid"}
            className="px-6 py-3 rounded-xl font-display font-semibold text-sm text-white transition-all disabled:opacity-40"
            style={{
              background: running
                ? "#3a3a5a"
                : "linear-gradient(135deg, #7c6af7, #3ecfcf)",
            }}
          >
            {running ? "Running…" : "Generate"}
          </button>
        </div>

        {/* Pipeline flow indicator */}
        {hasAnyResult && (
          <div className="flex items-center gap-2 justify-center">
            {AGENTS.map((agent, i) => {
              const st = agentStates[agent.id]?.status;
              return (
                <div key={agent.id} className="flex items-center gap-2">
                  <div
                    className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono transition-all"
                    style={{
                      background:
                        st === "done"
                          ? agent.color + "22"
                          : st === "running"
                          ? agent.color + "33"
                          : "#1a1a2a",
                      color: st ? agent.color : "#444",
                      border: `1px solid ${st ? agent.color + "55" : "#2a2a3a"}`,
                    }}
                  >
                    <span>{agent.icon}</span>
                    <span>{agent.label}</span>
                  </div>
                  {i < AGENTS.length - 1 && (
                    <span className="text-gray-700">→</span>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Agent cards */}
        {hasAnyResult && (
          <div className="space-y-3">
            {AGENTS.map((agent) => {
              const state = agentStates[agent.id] || {};
              return (
                <AgentCard
                  key={agent.id}
                  agent={agent}
                  status={state.status || "pending"}
                  result={state.result}
                />
              );
            })}
          </div>
        )}

        {/* Done banner */}
        {done && (
          <div
            className="rounded-xl p-4 text-center border"
            style={{ borderColor: "#6af78a33", background: "#6af78a0a" }}
          >
            <p className="font-display font-semibold text-green-400">
              ✦ Pipeline complete — click each agent card to inspect its output
            </p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="rounded-xl p-4 border border-red-900/40 bg-red-950/20 text-red-400 text-sm font-mono">
            Error: {error}
          </div>
        )}

        {/* Architecture note */}
        {!hasAnyResult && (
          <div className="grid grid-cols-2 gap-3 pt-4">
            {AGENTS.map((agent) => (
              <div
                key={agent.id}
                className="rounded-xl p-4 border border-white/5 bg-white/[0.02]"
              >
                <div className="flex items-center gap-2 mb-1">
                  <span style={{ color: agent.color }}>{agent.icon}</span>
                  <span className="font-display font-semibold text-sm text-white">
                    {agent.label}
                  </span>
                </div>
                <p className="text-xs text-gray-500">{agent.desc}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
