// Checks the owner key that unlocks "Rerun" on the developer evals page.
// Set DEV_OWNER_KEY in Vercel (Settings > Environment Variables). It never ships in the website's code.
import { timingSafeEqual } from "node:crypto";

function same(a, b) {
  const x = Buffer.from(String(a).trim());
  const y = Buffer.from(String(b).trim());
  return x.length === y.length && timingSafeEqual(x, y);
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  const secret = process.env.DEV_OWNER_KEY;
  if (!secret) return res.status(503).json({ error: "Owner key isn't set up yet." });
  const key = String(req.body?.key || "").slice(0, 200);
  if (!key || !same(key, secret)) {
    await new Promise((r) => setTimeout(r, 800)); // slows down guessing
    return res.status(401).json({ error: "That key isn't valid." });
  }
  return res.json({ ok: true });
}
