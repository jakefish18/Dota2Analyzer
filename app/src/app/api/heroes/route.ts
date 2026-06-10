import { NextResponse } from "next/server";
import { HEROES } from "@/lib/heroes";

export function GET() {
  return NextResponse.json(HEROES);
}
