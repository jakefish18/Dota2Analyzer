import { NextRequest, NextResponse } from "next/server";
import { verifyUser } from "@/lib/users";

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const b = (typeof body === "object" && body !== null ? body : {}) as Record<string, unknown>;
  const username = verifyUser(b.username, b.password);
  if (!username) return NextResponse.json({ error: "Invalid username or password." }, { status: 401 });
  return NextResponse.json({ ok: true, username });
}
