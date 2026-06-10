import { NextRequest, NextResponse } from "next/server";
import { registerUser } from "@/lib/users";
import { createSession, SESSION_COOKIE, SESSION_MAX_AGE } from "@/lib/session";

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const b = (typeof body === "object" && body !== null ? body : {}) as Record<string, unknown>;
  const result = registerUser(b.username, b.password);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });

  const token = createSession(result.id);
  const res = NextResponse.json({ ok: true, username: result.username }, { status: 201 });
  res.cookies.set(SESSION_COOKIE, token, { httpOnly: true, sameSite: "lax", path: "/", maxAge: SESSION_MAX_AGE });
  return res;
}
