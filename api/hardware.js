// Unlocks the confidential equipment section. The access code and the content live only on the server,
// so they never ship in the website's code. Set HARDWARE_CODE in Vercel (Settings > Environment Variables).
import { timingSafeEqual } from "node:crypto";

// What an approved visitor sees. Kept here, not in the front end.
const DETAILS = {
  items: [
    "Adjusts resistance to the plan the software builds.",
    "Sensors and camera check your form as you move.",
    "Every session feeds back into the next routine.",
  ],
};

function same(a, b) {
  const x = Buffer.from(String(a).trim().toUpperCase());
  const y = Buffer.from(String(b).trim().toUpperCase());
  return x.length === y.length && timingSafeEqual(x, y);
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  const secret = process.env.HARDWARE_CODE;
  if (!secret) return res.status(503).json({ error: "Access codes aren't set up yet." });
  const code = String(req.body?.code || "").slice(0, 100);
  if (!code || !same(code, secret)) {
    await new Promise((r) => setTimeout(r, 800)); // slows down guessing
    return res.status(401).json({ error: "That code isn't valid." });
  }
  return res.json(DETAILS);
}
