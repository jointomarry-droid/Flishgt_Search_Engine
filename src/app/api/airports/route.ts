import { NextResponse } from "next/server";
import { searchAirports, getAirportByCode } from "@/server/airports";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const q = url.searchParams.get("q")?.trim() ?? "";
  const code = url.searchParams.get("code")?.trim();

  if (code) {
    const airport = getAirportByCode(code);
    return NextResponse.json({ airports: airport ? [airport] : [] });
  }

  if (q.length < 2) {
    return NextResponse.json({ airports: [] });
  }

  const airports = searchAirports(q, 10);
  return NextResponse.json({ airports });
}
