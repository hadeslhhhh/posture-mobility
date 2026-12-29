// Tests the Ask K loop with a fake model (no API calls).
import { runTurn } from "../../api/coach.js";
import { SYSTEM_PROMPT } from "../../src/lib/coach/askKSpec.js";
let fail = 0;
const ok = (c, m) => { if (!c) { fail++; console.log("FAIL", m); } else console.log("ok  ", m); };
const script = (steps) => { let i = 0; const seen = []; return { seen, call: async (b) => { seen.push(b); return steps[i++]; } }; };

// 1. Plain answer, no tool
let m = script([{ content: "Stiffness after sitting is common." }]);
let o = await runTurn({ messages: [{ role: "user", text: "why is my neck stiff?" }], ctx: {}, callModel: m.call });
ok(o.reply.startsWith("Stiffness") && !o.cards.length, "plain answer");
ok(m.seen[0].messages[0].content.includes("<file name=\"neck.md\">"), "knowledge in prompt");

// 2. Tool then reply
m = script([
  { content: "", tool_calls: [{ id: "a", function: { name: "suggest_workout", arguments: JSON.stringify({ areas: ["neck", "upper_back", "bogus"], minutes: 20, reason: "Loosens and strengthens" }) } }] },
  { content: "Here's a 20-minute session for it." },
]);
o = await runTurn({ messages: [{ role: "user", text: "neck tight, 20 min" }], ctx: { checkin: { areas: ["neck"] } }, callModel: m.call });
ok(o.cards.length === 1 && o.cards[0].areas.join() === "neck,upper_back" && o.cards[0].minutes === 20, "card cleaned");
ok(o.reply.includes("20-minute"), "reply after tool");
ok(m.seen[1].messages.at(-1).role === "tool", "tool result sent back");
ok(m.seen[0].messages[0].content.includes("last check-in: neck"), "context note");

// 3. Bad args -> error to model, then retry
m = script([
  { content: "", tool_calls: [{ id: "a", function: { name: "suggest_workout", arguments: "{bad json" } }] },
  { content: "", tool_calls: [{ id: "b", function: { name: "suggest_workout", arguments: JSON.stringify({ areas: ["knees"], minutes: 99, reason: "x" }) } }] },
  { content: "Try this." },
]);
o = await runTurn({ messages: [{ role: "user", text: "knees" }], ctx: {}, callModel: m.call });
ok(o.cards.length === 1 && o.cards[0].minutes === 15, "recovers from bad args, minutes defaulted");
ok(!m.seen[2].tools, "last round has no tools (forces a reply)");

// 4. Two cards -> second refused
m = script([
  { content: "", tool_calls: [
    { id: "a", function: { name: "suggest_workout", arguments: JSON.stringify({ areas: ["hips"], minutes: 15, reason: "x" }) } },
    { id: "b", function: { name: "suggest_workout", arguments: JSON.stringify({ areas: ["knees"], minutes: 15, reason: "y" }) } },
  ] },
  { content: "Here you go." },
]);
o = await runTurn({ messages: [{ role: "user", text: "hips and knees" }], ctx: {}, callModel: m.call });
ok(o.cards.length === 1 && o.cards[0].areas[0] === "hips", "one card per reply");
ok(SYSTEM_PROMPT.includes("RED FLAGS"), "red-flag rule present");
console.log(fail ? `${fail} failed` : "all passed"); process.exit(fail ? 1 : 0);
