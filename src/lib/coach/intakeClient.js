// Runs one intake turn from the browser.
//   Typed message: ① red-flag words (code, here) -> server: ② safety classifier -> ③ agent
//   Tapped answer: already saved by applyPicks(); if all 6 are in, done here; otherwise -> server ③
// The model is DeepSeek, called only from the server (/api/intake), so the API key never reaches the browser.
// If the server can't answer, this throws and the page says the coach is unavailable (no offline fallback).
import { CLOSING_DONE, SAFETY_MESSAGE, buttonGroup, defaultAsk, hardRedFlag, missingSlots, openingLine, readSameAsLast, readTypedAnswers } from "./intakeSpec";

// If they asked for more than 45 or fewer than 15 minutes, the closing line says what it was set to.
function closing(slots) {
  const raw = String(slots?.minutes?.raw || "");
  const nums = (raw.match(/\d+/g) || []).map(Number);
  const over = nums.some((n) => n > 45) || /\b(an|one|two) hours?\b|小时/i.test(raw);
  const under = !over && nums.length && nums.every((n) => n < 15);
  if (over) return `45 minutes is the most a session can be, so I've set it to 45. ${CLOSING_DONE}`;
  if (under) return `15 minutes is the shortest session, so I've set it to 15. ${CLOSING_DONE}`;
  return CLOSING_DONE;
}

const unavailable = () => Object.assign(new Error("The coach isn't available right now."), { code: "coach_unavailable" });

async function serverTurn({ messages, state, ctx }) {
  let res;
  try {
    res = await fetch("/api/intake", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages, state, ctx }),
    });
  } catch {
    throw unavailable();
  }
  if (!res.ok) throw unavailable();
  return res.json();
}

/**
 * @returns {Promise<{ reply: string, state: object }>}
 * state.status: "active" | "done" | "safety"; state.safetySource: "rules" | "safety_ai" | "agent"
 */
export async function runIntakeTurn(args) {
  const trace = [];
  const t0 = performance.now();
  const out = await intakeTurn(args, trace);
  // Final check (code): what decided the end of this turn. Shown on the developer playground.
  const missing = missingSlots(out.state.slots);
  const result = out.state.status === "safety" ? `safety page (${out.state.safetySource || "rules"})`
    : out.state.status === "done" ? "all slots filled, workout built"
    : `${missing.length} missing, reply asks ${out.state.ui?.groups?.map((g) => g.slot).join(" + ") || "in words"}`;
  trace.push({ type: "CODE", name: "final_check", result, ms: 0 });
  return { ...out, trace, ms: Math.round(performance.now() - t0) };
}

async function intakeTurn({ messages, state, ctx }, trace) {
  const shownUi = state.ui; // buttons that were on screen when the user answered
  state = { ...state, ui: null };
  const last = messages.at(-1);

  if (last?.tapped) {
    trace.push({ type: "CODE", name: "tap_saved", result: "saved by code, no AI", ms: 0 });
    // Tap path: answers were saved directly. All 6 in -> done, no model call.
    if (!missingSlots(state.slots).length) return { reply: closing(state.slots), state: { ...state, status: "done" } };
  } else {
    // Typed path, layer ①: red-flag words. Checked here too so it works even if the server is down.
    const flag = hardRedFlag(last?.text);
    if (flag) {
      trace.push({ type: "CODE", name: "red_flag_words", result: `match: ${flag}`, ms: 0 });
      return { reply: SAFETY_MESSAGE, state: { ...state, status: "safety", safetyKind: flag, safetySource: "rules" } };
    }
    // Code saves clear typed answers itself: "60" when minutes buttons are up, "same as last time", etc.
    // The message still goes through the safety checks on the server.
    let slots = readTypedAnswers(last?.text || "", shownUi, state.slots || {});
    slots = readSameAsLast(last?.text || "", ctx, slots);
    const added = Object.keys(slots).filter((k) => !state.slots?.[k]);
    if (added.length) trace.push({ type: "CODE", name: "easy_answers", result: `saved ${added.join(", ")}`, ms: 0 });
    state = { ...state, slots };
  }

  // Layers ② and ③ run on the server.
  const t0 = performance.now();
  const out = await serverTurn({ messages, state, ctx });
  trace.push(...(out.trace || []));
  delete out.trace;
  trace.serverMs = Math.round(performance.now() - t0);

  // The user only said "back": the AI may not pick upper or lower for them. Undo the guess and ask with buttons.
  if (!last?.tapped && /\bback\b/i.test(last?.text || "") && !/upper|lower|mid/i.test(last?.text || "") && !state.slots?.focus) {
    const f = out.state.slots?.focus?.labels || [];
    if (f.length === 1 && ["upper_back", "lower_back"].includes(f[0])) {
      const { focus, ...rest } = out.state.slots;
      const ui = { question: "Got it. Upper back, lower back, or somewhere else?", groups: [buttonGroup("focus", ["upper_back", "lower_back"])] };
      return { ...out, state: { ...out.state, slots: rest, ui }, reply: ui.question };
    }
  }

  // Code decides the ending and owns the fixed texts.
  if (out.state.status === "safety") return { ...out, state: { ...out.state, ui: null }, reply: SAFETY_MESSAGE };
  if (!missingSlots(out.state.slots).length) return { ...out, state: { ...out.state, status: "done", ui: null }, reply: closing(out.state.slots) };
  if (out.state.ui) return { ...out, reply: out.state.ui.question };
  // Answers are still missing but the model wrote nothing, sounded finished, or asked nothing:
  // code asks for what's missing. (Not after the user asked to stop.)
  const userStopped = !last?.tapped && STOP.test(last?.text || "");
  if (!userStopped && (!out.reply || SOUNDS_DONE.test(out.reply) || !out.reply.includes("?"))) {
    const ui = defaultAsk(out.state);
    return { ...out, state: { ...out.state, ui: ui.groups.length ? ui : null }, reply: ui.question };
  }
  // The model asked in plain text: code adds buttons for the missing items it asked about.
  const ui = buttonsFor(out.reply, out.state);
  return ui ? { ...out, state: { ...out.state, ui } } : out;
}

const STOP = /\b(stop|don'?t want|no more|leave me|not now|enough)\b/i;

// Words that sound like the end. Only code may end the intake.
const SOUNDS_DONE = /\b(ready to go|routine is ready|that'?s (everything|all i need)|you'?re all set|all set|good to go|let'?s get started|enjoy (the|your) (session|routine|workout))\b/i;

// Which missing item a plain-text question is about. Feeling is never given buttons.
const ASKS = {
  focus: /\b(focus|where|anywhere|which (part|area)|work on)\b/i,
  duration: /how long (has|have|did) (it|this|that|they|your|you been)|been (like this|feeling)|since when/i,
  energy: /\benergy\b/i,
  avoid: /\b(skip|avoid)\b/i,
  minutes: /\bminutes?\b|how much time|how long (do|have) you (got|want|have)|time (do )?you have/i,
};
function buttonsFor(reply, state) {
  const missing = missingSlots(state.slots);
  const asked = ["focus", "duration", "energy", "avoid", "minutes"].filter((k) => missing.includes(k) && ASKS[k].test(reply)).slice(0, 2);
  if (!asked.length) return null;
  const groups = asked.map((slot) => buttonGroup(slot));
  return { question: reply, groups };
}

// First message. Returning users get a recap (DeepSeek-written, or code-written from labels if the
// server can't answer) plus two buttons: same / changed. Never assume today is the same.
export async function runOpening({ ctx }) {
  if (!ctx.profile?.focus) return { text: openingLine(null), ui: null };
  let text = null;
  try {
    const r = await fetch("/api/intake", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "opening", ctx }),
    });
    if (r.ok) text = (await r.json()).reply || null;
  } catch {
    /* fall back below */
  }
  text = text || openingLine(ctx.profile);
  return { text, ui: { question: text, groups: [{ slot: "confirm_last", options: ["same", "changed"], multi: false, other: false, selected: [] }] } };
}
