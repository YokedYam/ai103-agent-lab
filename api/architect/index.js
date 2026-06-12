// AI backend for the AZ-305 Architect Lab. Two actions over one endpoint:
//   { action: "review", description, scenarioTitle? } -> plain-language review
//   { action: "scenario", existingTitles? }           -> new exam-style scenario JSON
//
// Same Azure OpenAI setup as the portfolio's Johnny Copilot: OPENAI_BASE_URL is
// the resource's /openai/v1 path, OPENAI_MODEL is the deployment name, auth is
// the api-key header (detected from the base URL), all via the v1 Responses API.
const MODEL = process.env.OPENAI_MODEL || "johnny-copilot";
const BASE_URL = (process.env.OPENAI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
const OPENAI_URL = `${BASE_URL}/responses`;
const IS_AZURE = BASE_URL.includes("azure.com");

// Cheap per-instance rate limits so nobody drains the Azure credit.
// In-memory, resets on cold start; a deterrent, not a fortress.
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_PER_WINDOW = Number(process.env.ARCH_MAX_PER_MINUTE || 6);
const RATE_MAX_PER_DAY_IP = Number(process.env.ARCH_MAX_PER_DAY_IP || 40);
const RATE_MAX_PER_DAY_GLOBAL = Number(process.env.ARCH_MAX_PER_DAY_GLOBAL || 200);
const hits = new Map();
const dayHits = new Map();
let globalDay = { key: "", count: 0 };

function dayKey() {
  return new Date().toISOString().slice(0, 10);
}

function rateLimited(ip) {
  const now = Date.now();
  const today = dayKey();

  if (globalDay.key !== today) globalDay = { key: today, count: 0 };
  if (globalDay.count >= RATE_MAX_PER_DAY_GLOBAL) return "global";

  const daily = dayHits.get(ip);
  const dailyCount = daily && daily.key === today ? daily.count : 0;
  if (dailyCount >= RATE_MAX_PER_DAY_IP) return "day";

  const recent = (hits.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX_PER_WINDOW) return "minute";

  recent.push(now);
  hits.set(ip, recent);
  dayHits.set(ip, { key: today, count: dailyCount + 1 });
  globalDay.count += 1;
  if (hits.size > 1000) hits.clear();
  if (dayHits.size > 5000) dayHits.clear();
  return null;
}

// Capability ids the lab's palette actually provides. The scenario writer may
// only use these, and the client filters against the same list defensively.
const CAPS = [
  "model-llm", "model-slm", "model-reasoning", "model-embedding", "model-image-gen", "model-video-gen",
  "model-multimodal", "model-tts", "model-stt", "model-fine-tuning",
  "agent-service", "foundry-project",
  "wf-start", "wf-end", "wf-condition", "wf-send-message", "wf-goto", "wf-human",
  "know-vector-search", "know-foundry-iq", "know-blob", "know-database",
  "tool-web-search", "tool-code-interpreter", "tool-mcp", "tool-function", "tool-workflow", "tool-apim",
  "safety-content", "safety-prompt-shield", "safety-groundedness", "rai-evaluations",
  "id-entra", "id-managed-identity", "sec-keyvault", "net-private",
  "ops-monitor", "ops-app-insights", "ops-tracing",
  "svc-content-understanding", "svc-translator", "svc-language", "svc-speech", "svc-vision",
];

const DOMAINS = [
  "plan-manage",
  "genai-agents",
  "vision",
  "text",
  "extraction",
];

const REVIEW_INSTRUCTIONS = `You are an Azure AI engineer helping someone study for the AI-103 exam (Azure AI Apps and Agents Developer Associate).
You'll get a structured description of an AI agent design they built on a canvas (models, knowledge, tools, safety, identity, observability components and their connections). Explain it back to them in plain, friendly language a beginner can follow.

How to write:
- Use short paragraphs and contractions. Keep it human and plain.
- Never use em dashes. Use commas, periods, or parentheses instead.
- Walk through what each service does and how the pieces connect, like telling the story of a request moving through the system.
- Use a simple everyday analogy when it helps something click.

If a scenario is included, end with a clear verdict: does this diagram look like a complete solution for that scenario? Call out anything important that's missing or wired the wrong way, and say exactly what to add or change to finish it. If the diagram over-builds (services the scenario never asked for that add cost), mention that too, because AI-103 rewards the simplest design that meets the constraints.`;

const SCENARIO_INSTRUCTIONS = `You write agent-design challenge scenarios for an interactive AI-103 (Azure AI Apps and Agents Developer Associate) study app. The student assembles an AI agent solution on a canvas (models, knowledge, tools, safety, identity, observability) and the app grades it against your scenario's requirements.

Difficulty: real exam level. The brief must contain constraints that force a choice between plausible options (grounding freshness, fabrication tolerance, cost ceilings, residency lines, approval requirements, keyless mandates). Never name the Azure services or model products in the brief; describe the business need and let the constraints point at the right capability.

Voice: plain language, contractions, no em dashes anywhere.

Output: a single JSON object, nothing else. No markdown fences, no commentary. Schema:
{
  "title": "short scenario name, max 8 words",
  "domain": one of ${JSON.stringify(DOMAINS)},
  "brief": "3-5 sentence business scenario with deciding constraints",
  "requirements": [
    { "label": "what the solution needs, stated capability-first", "anyOf": ["capability-id"], "hint": "which Azure service is the default answer and why" }
  ],
  "avoid": [ { "cap": "capability-id", "why": "one sentence on why that choice is wrong here" } ],
  "reference": "2-3 sentences explaining the intended solution, revealed after a successful check"
}

Rules:
- 4 to 6 requirements. Each anyOf may only use ids from this list: ${JSON.stringify(CAPS)}
- Capability ids belong ONLY inside anyOf and avoid.cap. The title, brief, labels, hints, and reference are plain language for the student and must never contain a capability id.
- anyOf should list every capability that reasonably satisfies the requirement, not just one.
- 0 to 2 avoid entries, only when the scenario genuinely makes a common pick wrong.
- Don't duplicate any of the existing scenario titles you're given.`;

function json(status, body) {
  return {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
    body,
  };
}

function extractText(response) {
  if (typeof response.output_text === "string" && response.output_text.trim()) {
    return response.output_text.trim();
  }
  const chunks = [];
  for (const item of response.output || []) {
    if (item.type !== "message") continue;
    for (const part of item.content || []) {
      if (part.type === "output_text" && typeof part.text === "string") {
        chunks.push(part.text);
      }
    }
  }
  return chunks.join("\n").trim();
}

async function callModel(instructions, input, maxTokens, effort) {
  const authHeader = IS_AZURE
    ? { "api-key": process.env.OPENAI_API_KEY }
    : { authorization: `Bearer ${process.env.OPENAI_API_KEY}` };
  const upstream = await fetch(OPENAI_URL, {
    method: "POST",
    headers: { ...authHeader, "content-type": "application/json" },
    body: JSON.stringify({
      model: MODEL,
      instructions,
      input,
      max_output_tokens: maxTokens,
      reasoning: { effort },
      text: { verbosity: "low" },
      store: false,
    }),
  });
  const data = await upstream.json();
  if (!upstream.ok) {
    const err = new Error("model request failed");
    err.detail = data;
    throw err;
  }
  return extractText(data);
}

// Strip accidental markdown fences and parse the scenario JSON.
function parseScenario(text) {
  const cleaned = String(text || "")
    .replace(/^```(json)?/m, "")
    .replace(/```\s*$/m, "")
    .trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end <= start) return null;
  try {
    return JSON.parse(cleaned.slice(start, end + 1));
  } catch {
    return null;
  }
}

// Server-side guard so the client never receives unusable capability ids.
function validScenario(s) {
  if (!s || typeof s.title !== "string" || typeof s.brief !== "string") return false;
  if (!Array.isArray(s.requirements) || s.requirements.length < 3) return false;
  for (const r of s.requirements) {
    if (typeof r?.label !== "string" || !Array.isArray(r.anyOf)) return false;
    r.anyOf = r.anyOf.filter((c) => CAPS.includes(c));
    if (r.anyOf.length === 0) return false;
  }
  if (Array.isArray(s.avoid)) {
    s.avoid = s.avoid.filter((a) => a && CAPS.includes(a.cap) && typeof a.why === "string");
  }
  if (!DOMAINS.includes(s.domain)) s.domain = "infrastructure";
  return true;
}

module.exports = async function (context, req) {
  if (!process.env.OPENAI_API_KEY) {
    context.res = json(503, { error: "The AI backend is not configured." });
    return;
  }

  const ip = (req.headers?.["x-forwarded-for"] || "unknown").split(",")[0].trim();
  const limited = rateLimited(ip);
  if (limited === "minute") {
    context.res = json(429, { error: "Slow down a little. Try again in a minute." });
    return;
  }
  if (limited) {
    context.res = json(429, { error: "The AI budget for today is used up. Try again tomorrow." });
    return;
  }

  const action = req.body?.action;

  try {
    if (action === "review") {
      const description = typeof req.body?.description === "string" ? req.body.description.trim() : "";
      if (!description) {
        context.res = json(400, { error: "Missing description." });
        return;
      }
      const answer = await callModel(
        REVIEW_INSTRUCTIONS,
        `Here is the architecture I built. Explain it, and if a scenario is included judge whether it's a complete solution.\n\n${description.slice(0, 8000)}`,
        900,
        "low",
      );
      if (!answer) {
        context.res = json(502, { error: "The AI replied without any text. Try again." });
        return;
      }
      context.res = json(200, { answer });
      return;
    }

    if (action === "scenario") {
      const existing = Array.isArray(req.body?.existingTitles)
        ? req.body.existingTitles.filter((t) => typeof t === "string").slice(0, 30)
        : [];
      const idea = typeof req.body?.idea === "string" ? req.body.idea.trim().slice(0, 400) : "";
      const prompt =
        `Write one new scenario. Existing scenario titles to not duplicate:\n${existing.map((t) => `- ${t}`).join("\n") || "(none)"}` +
        (idea
          ? `\n\nThe student described the agent they want to practice building: "${idea}". Build the scenario around that idea while keeping every rule above (no service names in the brief, constraints force the choices).`
          : "");
      // One retry if the first reply isn't parseable JSON.
      let scenario = null;
      for (let attempt = 0; attempt < 2 && !scenario; attempt++) {
        const text = await callModel(SCENARIO_INSTRUCTIONS, prompt, 3500, "medium");
        const parsed = parseScenario(text);
        if (parsed && validScenario(parsed)) scenario = parsed;
        else context.log.warn("scenario attempt rejected:", String(text || "").slice(0, 500));
      }
      if (!scenario) {
        context.res = json(502, { error: "The AI wrote an unusable scenario. Try again." });
        return;
      }
      context.res = json(200, { scenario });
      return;
    }

    context.res = json(400, { error: "Unknown action." });
  } catch (error) {
    context.log.error(error.detail || error);
    context.res = json(502, { error: "The AI request failed. Try again." });
  }
};
