// Prototype-grade local session, matching the design handoff: any non-empty
// username/password signs in; the username persists across refreshes.
// Single-user local app — no real auth by design (see docs/website-design-spec.md).
const USER_KEY = "d2a-user";

export function getUser(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(USER_KEY);
  } catch {
    return null;
  }
}

export function signIn(name: string): void {
  try {
    localStorage.setItem(USER_KEY, name);
  } catch {
    /* ignore */
  }
}

export function signOut(): void {
  try {
    localStorage.removeItem(USER_KEY);
  } catch {
    /* ignore */
  }
}
