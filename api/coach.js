// Vercel serverless function: one Ask K turn.
// Agent loop: the model reads the chat (+ a few facts about the user), and either answers or calls
// suggest_workout; after a tool call it sees the result and writes its reply. Up to MAX_MODEL_CALLS rounds.
// Uses the same OpenAI-style chat API and key as api/intake.js. Env: DEEPSEEK_API_KEY, DEEPSEEK_MODEL (optional).
import { MAX_MODEL_CALLS, MAX_TURNS, SYSTEM_PROMPT, TOOLS, contextNote, readWorkout } from "../src/lib/coach/askKSpec.js";

const MODEL = process.env.DEEPSEEK_MODEL || "deepseek-chat";
const ENDPOINT = "https://api.deepseek.com/chat/completions";

const tools = TOOLS.map((t) => ({ type: "function", function: { name: t.name, description: t.description, parameters: t.input_schema } }));

async function chat(key, body) {
  const r = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({ model: MODEL, ...body }),
  });
  if (!r.ok) throw Object.assign(new Error(`Model error ${r.status}`), { status: r.status });
  const data = await r.json();
  return data.choices?.[0]?.message || {};
}

function parseArgs(s) {
  try {
    return typeof s === "string" ? JSON.parse(s || "{}") : s || {};
  } catch {
    return null;
  }
}

// Runs one turn. Exported so tests can pass a fake model.
export async function runTurn({ messages, ctx, callModel }) {
  const convo = messages
    .filter((m) => (m.role === "user" || m.role === "assistant") && m.text)
    .slice(-20)
    .map((m) => ({ role: m.role, content: String(m.text).slice(0, 1500) }));
  const system = { role: "system", content: SYSTEM_PROMPT + contextNote(ctx) };
  const cards = [];
  const trace = [];

  for (let i = 0; i < MAX_MODEL_CALLS; i += 1) {
    const last = i === MAX_MODEL_CALLS - 1;
    const msg = await callModel({
      messages: [system, ...convo],
      ...(last ? {} : { tools, tool_choice: "auto" }),
      temperature: 0.5,
      max_tokens: 500,
    });
    const calls = msg.tool_calls || [];
    if (!calls.length) {
      trace.push({ step: "reply" });
      return { reply: (msg.content || "").trim(), cards, trace };
    }
    convo.push({ role: "assistant", content: msg.content || "", tool_calls: calls });
    for (const c of calls) {
      const name = c.function?.name;
      const args = parseArgs(c.function?.arguments);
      let result;
      if (name === "suggest_workout" && !cards.length) {
        const out = readWorkout(args);
        if (out.ok) {
          cards.push(out.card);
          result = { shown: true, note: "The card is on screen with a Start button. Now reply briefly and point to it." };
        } else result = { shown: false, error: out.error };
      } else if (name === "suggest_workout") {
        result = { shown: false, error: "Only one workout card per reply." };
      } else {
        result = { error: `Unknown tool ${name}` };
      }
      trace.push({ step: "tool", name, shown: !!result.shown });
      convo.push({ role: "tool", tool_call_id: c.id, content: JSON.stringify(result) });
    }
  }
  return { reply: "", cards, trace };
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  const key = process.env.DEEPSEEK_API_KEY;
  if (!key) return res.status(503).json({ error: "AI key is not set" });
  const { messages = [], ctx = {} } = req.body || {};
  if (!Array.isArray(messages) || !messages.length || messages.at(-1)?.role !== "user") {
    return res.status(400).json({ error: "Send the chat, ending with the user's message" });
  }
  if (messages.filter((m) => m.role === "user").length > MAX_TURNS) {
    return res.status(400).json({ error: "This chat is long. Start a new one." });
  }
  try {
    const out = await runTurn({ messages, ctx, callModel: (body) => chat(key, body) });
    if (!out.reply && !out.cards.length) return res.status(502).json({ error: "No reply" });
    return res.json(out);
  } catch (e) {
    return res.status(e.status ? 502 : 500).json({ error: "K couldn't answer just now" });
  }
}
