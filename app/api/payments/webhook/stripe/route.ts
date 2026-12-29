import { NextResponse } from "next/server";

// Payment webhook temporarily disabled

export async function POST(request: Request) {
  return NextResponse.json({ received: true });
}
