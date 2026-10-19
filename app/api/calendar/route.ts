import { NextResponse } from "next/server";
import { economicEvents } from "@/app/data/economicEvents";

export async function GET() {
  return NextResponse.json(economicEvents);
}