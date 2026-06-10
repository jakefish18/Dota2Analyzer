// Client helpers for the cookie-based session (httpOnly d2a_session cookie,
// set by /api/auth/login and /register, validated server-side per request —
// all match/trainer data is scoped to the signed-in user).

export async function fetchMe(): Promise<string | null> {
  try {
    const res = await fetch("/api/auth/me");
    if (!res.ok) return null;
    const data = (await res.json()) as { username?: string };
    return data.username ?? null;
  } catch {
    return null;
  }
}

export async function logout(): Promise<void> {
  try {
    await fetch("/api/auth/logout", { method: "POST" });
  } catch {
    /* ignore — worst case the cookie dies at maxAge */
  }
}
