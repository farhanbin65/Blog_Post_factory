# Blog Post Factory 🏭

A multi-agent AI pipeline that turns a topic into a polished blog post using **four specialist agents** built on the Anthropic API.

## Architecture

```
User Topic
   ↓
[Orchestrator] — builds content plan + rubric (JSON)
   ↓
[Writer] — drafts the full blog post (Markdown)
   ↓
[Critic] — scores each criterion, flags issues (JSON)
   ↓
[Merge] — revises the draft against critique (Markdown)
```

Each agent has a role-specific system prompt. Outputs are passed as structured state to the next agent — demonstrating the **orchestrator + specialist** pattern used in production AI systems.

## Stack

| Layer | Tech |
|---|---|
| Frontend | React + Tailwind + Vite |
| Backend | Node.js + Express |
| AI | Anthropic Claude API (claude-sonnet-4) |
| Frontend Deploy | Vercel |
| Backend Deploy | Render |

## Local Development

### Backend

```bash
cd backend
npm install
cp .env.example .env   # add your ANTHROPIC_API_KEY
npm run dev            # runs on port 3001
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env   # set VITE_BACKEND_URL=http://localhost:3001
npm run dev            # runs on port 5173
```

## Deployment

**Backend → Render**
1. Push to GitHub
2. New Web Service on Render → connect repo → Root Dir: `backend`
3. Build: `npm install`, Start: `node index.js`
4. Add env var: `ANTHROPIC_API_KEY`

**Frontend → Vercel**
1. Import repo on Vercel → Root Dir: `frontend`
2. Add env var: `VITE_BACKEND_URL=https://your-render-url.onrender.com`
3. Deploy

## Key Concepts Demonstrated

- **Orchestrator + specialist pattern** — industry-standard multi-agent design
- **Structured JSON handoffs** — machine-readable state passing between agents
- **Rubric-based evaluation** — the Critic is an eval agent, relevant to AI evaluation work
- **Server-Sent Events (SSE)** — real-time streaming of each agent's output to the frontend
