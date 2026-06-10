// Client-side session marker for this local single-user app. It is set only
// after the server validates credentials (/api/auth/login or /register —
// accounts live in SQLite with scrypt-hashed passwords) and persists across
// refreshes. Deliberately not a server-side session: the app runs on
// localhost for one person (see docs/website-design-spec.md).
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
