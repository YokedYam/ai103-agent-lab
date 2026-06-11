// AI generator for the AI-103 Agent Lab. Strictly button-triggered:
//   { action: "question", source } -> a fresh quiz question similar to source
//   { action: "pbq",      source } -> a fresh PBQ of the same kind
// Same Azure OpenAI Responses API pattern as the rest of the lab family.
const MODEL = process.env.OPENAI_MODEL || "johnny-copilot";
const BASE_URL = (process.env.OPENAI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
const OPENAI_URL = `${BASE_URL}/responses`;
const IS_AZURE = BASE_URL.includes("azure.com");

const RATE_WINDOW_MS = 60_000;
const RATE_MAX_PER_WINDOW = Number(process.env.GEN_MAX_PER_MINUTE || 5);
const RATE_MAX_PER_DAY_IP = Number(process.env.GEN_MAX_PER_DAY_IP || 30);
const RATE_MAX_PER_DAY_GLOBAL = Number(process.env.GEN_MAX_PER_DAY_GLOBAL || 150);
const hits = new Map();
const dayHits = new Map();
let globalDay = { key: "", count: 0 };
const dayKey = () => new Date().toISOString().slice(0, 10);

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

const VOICE = `Voice rules: plain English, contractions fine, no em dashes anywhere. Spell out every acronym in full on first use. Explanations teach, not just assert.`;

const QUESTION_INSTRUCTIONS = `You write practice questions for the Microsoft AI-103 exam (Azure AI Apps and Agents Developer Associate: Microsoft Foundry, generative AI, agents, RAG, vision, text, information extraction).

You'll get one existing question as a reference. Write ONE new question on the same topic at the same difficulty, distinctly different: new scenario, new specifics, don't reuse the reference's wording or answer text. The deciding constraint hides in the scenario, exam style.

${VOICE}

Output: a single JSON object, nothing else. No markdown fences. Schema:
{ "question": "scenario plus question", "scenario": "the setup paragraph", "choices": ["four plausible choices"], "answer": 0, "explanation": "why the winner wins and why the tempting losers lose" }

Rules:
- Exactly 4 choices, every wrong one a real Azure/Foundry capability used out of context.
- "answer" is the zero-based index of the correct choice. Vary its position.
- The explanation must address at least one tempting wrong choice.`;

const PBQ_INSTRUCTIONS = `You write performance-based questions (PBQs) for a Microsoft AI-103 study app (Foundry, agents, RAG, deployments, safety).

You'll get one existing PBQ as a reference. Write ONE new PBQ of the SAME kind on the same topic family with fresh content.

${VOICE}

Output: one JSON object, no fences. Schema by kind:

kind "ordering":
{ "kind": "ordering", "title": "...", "scenario": "...", "instruction": "...",
  "items": [ { "text": "step text" } ] }   // listed in the CORRECT order, 5 to 8 items

kind "matching":
{ "kind": "matching", "title": "...", "scenario": "...", "instruction": "...",
  "options": ["pool with 0 to 2 plausible decoys"],
  "prompts": [ { "text": "...", "correct": "one of options", "why": "one-line reason" } ] }  // 4 to 8 prompts

kind "category-sort":
{ "kind": "category-sort", "title": "...", "scenario": "...", "instruction": "...",
  "categories": ["2 to 4 categories"],
  "items": [ { "text": "...", "category": "one of categories", "why": "one-line reason" } ] }  // 5 to 8 items

Every "correct" must appear in options; every "category" must appear in categories; every "why" teaches in one sentence.`;

function json(status, body) {
  return { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }, body };
}

function extractText(response) {
  if (typeof response.output_text === "string" && response.output_text.trim()) return response.output_text.trim();
  const chunks = [];
  for (const item of response.output || []) {
    if (item.type !== "message") continue;
    for (const part of item.content || []) {
      if (part.type === "output_text" && typeof part.text === "string") chunks.push(part.text);
    }
  }
  return chunks.join("\n").trim();
}

async function callModel(instructions, input, maxTokens) {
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
      reasoning: { effort: "medium" },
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

function parseJsonObject(text) {
  const cleaned = String(text || "").replace(/^```(json)?/m, "").replace(/```\s*$/m, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end <= start) return null;
  try { return JSON.parse(cleaned.slice(start, end + 1)); } catch { return null; }
}

function validQuestion(q) {
  return q && typeof q.question === "string" && typeof q.scenario === "string" &&
    Array.isArray(q.choices) && q.choices.length === 4 &&
    q.choices.every((c) => typeof c === "string" && c.trim()) &&
    Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4 &&
    typeof q.explanation === "string" && q.explanation.length > 30;
}

function validPbq(p, kind) {
  if (!p || p.kind !== kind) return false;
  if (typeof p.title !== "string" || typeof p.scenario !== "string" || typeof p.instruction !== "string") return false;
  if (kind === "ordering") {
    return Array.isArray(p.items) && p.items.length >= 4 && p.items.length <= 10 &&
      p.items.every((r) => r && typeof r.text === "string" && r.text.trim());
  }
  if (kind === "matching") {
    return Array.isArray(p.options) && Array.isArray(p.prompts) && p.prompts.length >= 3 && p.prompts.length <= 10 &&
      p.prompts.every((r) => r && typeof r.text === "string" && typeof r.why === "string" && p.options.includes(r.correct));
  }
  if (kind === "category-sort") {
    return Array.isArray(p.categories) && p.categories.length >= 2 && Array.isArray(p.items) &&
      p.items.length >= 4 && p.items.length <= 10 &&
      p.items.every((r) => r && typeof r.text === "string" && typeof r.why === "string" && p.categories.includes(r.category));
  }
  return false;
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
  const source = req.body?.source;

  try {
    if (action === "question") {
      if (!source || typeof source.question !== "string") {
        context.res = json(400, { error: "Missing source question." });
        return;
      }
      const prompt = `Reference question:\n${JSON.stringify({
        scenario: String(source.scenario || "").slice(0, 700),
        question: String(source.question).slice(0, 400),
        options: (source.options || []).slice(0, 5),
      }, null, 2)}\n\nWrite one new, different question on the same topic.`;
      let out = null;
      for (let attempt = 0; attempt < 2 && !out; attempt++) {
        const parsed = parseJsonObject(await callModel(QUESTION_INSTRUCTIONS, prompt, 2800));
        if (parsed && validQuestion(parsed)) out = parsed;
        else context.log.warn("question attempt rejected");
      }
      if (!out) {
        context.res = json(502, { error: "The AI wrote an unusable question. Try again." });
        return;
      }
      context.res = json(200, { question: out });
      return;
    }

    if (action === "pbq") {
      const kind = source?.kind;
      if (!["ordering", "matching", "category-sort"].includes(kind)) {
        context.res = json(400, { error: "Unsupported PBQ kind." });
        return;
      }
      const prompt = `Reference PBQ (kind: ${kind}):\n${JSON.stringify({
        title: source.title, scenario: source.scenario, instruction: source.instruction,
        options: source.options, categories: source.categories,
        prompts: source.prompts, items: source.items,
      }, null, 2).slice(0, 4000)}\n\nWrite one new, different PBQ of the same kind on the same topic family.`;
      let out = null;
      for (let attempt = 0; attempt < 2 && !out; attempt++) {
        const parsed = parseJsonObject(await callModel(PBQ_INSTRUCTIONS, prompt, 3500));
        if (parsed && validPbq(parsed, kind)) out = parsed;
        else context.log.warn("pbq attempt rejected");
      }
      if (!out) {
        context.res = json(502, { error: "The AI wrote an unusable PBQ. Try again." });
        return;
      }
      context.res = json(200, { pbq: out });
      return;
    }

    context.res = json(400, { error: "Unknown action." });
  } catch (error) {
    context.log.error(error.detail || error);
    context.res = json(502, { error: "The AI request failed. Try again." });
  }
};
