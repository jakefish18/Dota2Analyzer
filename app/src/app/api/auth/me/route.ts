import { NextRequest, NextResponse } from "next/server";
import { sessionUser } from "@/lib/session";

export function GET(req: NextRequest) {
  const user = sessionUser(req);
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  return NextResponse.json({ username: user.username });
}
