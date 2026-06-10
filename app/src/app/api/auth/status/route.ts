import { NextResponse } from "next/server";
import { hasUsers } from "@/lib/users";

export function GET() {
  return NextResponse.json({ hasUsers: hasUsers() });
}
