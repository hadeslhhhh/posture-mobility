// Hardware access requests. Set VITE_ACCESS_FORM_ENDPOINT (for example a
// Formspree form) to receive them by email. Without it, nothing is sent.
const ENDPOINT = import.meta.env.VITE_ACCESS_FORM_ENDPOINT;

// Checks an access code on the server. Returns the confidential details, or throws with a message.
export async function unlockHardware(code) {
  let res;
  try {
    res = await fetch("/api/hardware", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    });
  } catch {
    throw new Error("Couldn't check the code. Please try again.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "That code isn't valid.");
  return data;
}

export async function sendAccessRequest({ name, email, note }) {
  if (!ENDPOINT) {
    console.info("Access request (no endpoint set, not sent):", { name, email, note });
    return { sent: false };
  }
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ name, email, note, source: "hardware-access" }),
  });
  if (!res.ok) throw new Error("Request failed");
  return { sent: true };
}
