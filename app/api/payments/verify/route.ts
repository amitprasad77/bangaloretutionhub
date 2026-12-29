import { NextResponse } from "next/server";

// Payment integration temporarily disabled
// Uncomment when Razorpay and Stripe are configured

export async function POST(request: Request) {
  return NextResponse.json(
    { error: "Payment verification is not yet configured. Please contact support." },
    { status: 503 }
  );
}
