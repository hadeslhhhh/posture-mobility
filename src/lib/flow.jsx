import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { accountsOn, loadRemote, saveRemote, supabase } from "@/lib/supabase";

// Lives in this browser. When someone logs in, it is also saved to their account (Supabase,
// table user_state) and merged with what the account already has.
const STORAGE_KEY = "pmt.flow.v2";

// One run = one session, from chat to check-in.
const EMPTY_RUN = {
  chat: null, // { messages, tags, done }
  safety: null, // { flags, at }
  plan: null, // { title, note, items, totalSeconds }
  session: null, // { outcome, items, discomfortEvents, completedAt }
  checkin: null, // { stiffness, note, skipped }
};

const EMPTY = {
  clientId: null,
  consent: null, // { at }
  lastCheck: null, // { tests: {head, arms, hips}, patterns, at }
  profile: null, // latest focus / duration / avoid, carried over for returning users
  history: [], // [{ at, stiffness, testsPassed, areas, outcome, discomfortCount }]
  prefs: { voice: true },
  askK: { messages: [] }, // Ask K chat
  ...EMPTY_RUN,
};

const FlowContext = createContext(null);

// Merge this browser's data into the account's: keep every past workout once, and prefer the
// account's settings where it has them.
function merge(local, remote) {
  if (!remote) return local;
  const seen = new Set();
  const history = [...(remote.history || []), ...(local.history || [])]
    .filter((h) => {
      const k = h.at;
      if (!k || seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .sort((a, b) => new Date(a.at) - new Date(b.at));
  return {
    ...local,
    ...remote,
    consent: remote.consent || local.consent,
    clientId: remote.clientId || local.clientId,
    profile: remote.profile || local.profile,
    lastCheck: remote.lastCheck || local.lastCheck,
    prefs: { ...(local.prefs || {}), ...(remote.prefs || {}) },
    history,
  };
}

export function FlowProvider({ children }) {
  const [state, setState] = useState(EMPTY);
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState(null); // signed-in account, or null for guests
  const [synced, setSynced] = useState(false); // account data loaded and merged
  const saveTimer = useRef(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setState({ ...EMPTY, ...JSON.parse(raw) });
    } catch {
      /* unreadable local state: start fresh */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage may be unavailable (private mode) */
    }
  }, [state, ready]);

  // Accounts: follow the sign-in state.
  useEffect(() => {
    if (!accountsOn) return;
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user || null));
    const { data } = supabase.auth.onAuthStateChange((_e, session) => setUser(session?.user || null));
    return () => data.subscription.unsubscribe();
  }, []);

  // On sign-in: load the account's data and merge this browser's into it.
  useEffect(() => {
    if (!ready || !user) {
      setSynced(false);
      return;
    }
    let live = true;
    loadRemote(user.id)
      .then((remote) => {
        if (!live) return;
        setState((prev) => ({ ...EMPTY, ...merge(prev, remote) }));
        setSynced(true);
      })
      .catch((e) => console.warn("Couldn't load account data", e));
    return () => {
      live = false;
    };
  }, [ready, user]);

  // While signed in, save changes to the account (a second after the last change).
  useEffect(() => {
    if (!user || !synced) return;
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => saveRemote(user.id, state).catch((e) => console.warn("Couldn't save to account", e)), 1000);
    return () => clearTimeout(saveTimer.current);
  }, [state, user, synced]);

  const value = useMemo(
    () => ({
      ...state,
      ready,
      user,
      accountsOn,
      signUp: async (email, password) => {
        const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/today` } });
        if (error) throw error;
        return { needsConfirm: !data.session }; // true only if "Confirm email" is still on in Supabase
      },
      signIn: async (email, password) => {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      },
      signInWithGoogle: async () => {
        const { error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${window.location.origin}/today` } });
        if (error) throw error;
      },
      // Logging out clears this browser; the data stays in the account.
      signOut: async () => {
        clearTimeout(saveTimer.current);
        if (user && synced) await saveRemote(user.id, state).catch(() => {});
        await supabase.auth.signOut();
        setState(EMPTY);
        try {
          window.localStorage.removeItem(STORAGE_KEY);
        } catch {
          /* noop */
        }
      },
      isReturning: state.history.length > 0,
      // Done the chat assessment at least once (the chat saves a profile when it finishes).
      assessed: !!state.profile?.focus,
      update: (patch) => setState((prev) => ({ ...prev, ...patch })),
      newRun: () => setState((prev) => ({ ...prev, ...EMPTY_RUN })),
      forgetEverything: () => {
        setState(EMPTY);
        try {
          window.localStorage.removeItem(STORAGE_KEY);
        } catch {
          /* noop */
        }
      },
    }),
    [state, ready, user, synced]
  );

  return <FlowContext.Provider value={value}>{children}</FlowContext.Provider>;
}

export function useFlow() {
  const ctx = useContext(FlowContext);
  if (!ctx) throw new Error("useFlow must be used inside FlowProvider");
  return ctx;
}

export function newClientId() {
  return typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `c-${Date.now()}`;
}

const WEEK = 7 * 24 * 60 * 60 * 1000;
export function movementCheckDue(lastCheck) {
  if (!lastCheck?.at) return true;
  return Date.now() - new Date(lastCheck.at).getTime() > WEEK;
}
