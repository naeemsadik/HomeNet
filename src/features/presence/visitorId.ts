const KEY = "homenet.presence";
/** Away longer than this, a visitor is given a new number, so it cannot follow anyone from day to day. */
const IDLE_MS = 30 * 60 * 1000;

let inMemory: { id: string; seen: number } | null = null;

function newId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function read() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null") as { id?: unknown; seen?: unknown } | null;
    if (typeof saved?.id === "string" && /^[0-9a-f]{32}$/.test(saved.id) && typeof saved.seen === "number") {
      return { id: saved.id, seen: saved.seen };
    }
  } catch {
    // Storage is blocked or holds something else.
  }
  return inMemory;
}

/**
 * The random number this browser is counted by, shared by its tabs so that one
 * person with five tabs is one visitor. It says nothing about who they are.
 */
export function currentVisitorId(now = Date.now()): string {
  const last = read();
  const id = last && now - last.seen >= 0 && now - last.seen < IDLE_MS ? last.id : newId();
  inMemory = { id, seen: now };
  try {
    localStorage.setItem(KEY, JSON.stringify(inMemory));
  } catch {
    // Storage is blocked: this tab keeps its own number until it closes.
  }
  return id;
}
