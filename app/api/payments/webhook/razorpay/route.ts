import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { verifyRazorpaySignature } from "@/lib/payments/razorpay";

export async function POST(request: Request) {
  try {
    const body = await request.text();
    const headersList = headers();
    const signature = headersList.get("x-razorpay-signature");

    if (!signature) {
      return NextResponse.json(
        { error: "Missing signature." },
        { status: 400 }
      );
    }

    // Parse webhook payload
    const payload = JSON.parse(body);
    const event = payload.event;
    const paymentEntity = payload.payload?.payment?.entity;

    if (event === "payment.captured" && paymentEntity) {
      // Extract payment ID from notes
      const paymentId = paymentEntity.notes?.paymentId;
      if (!paymentId) {
        console.log("No paymentId in notes, skipping...");
        return NextResponse.json({ received: true });
      }

      // Update payment status
      await prisma.payment.update({
        where: { id: paymentId },
        data: {
          status: "paid",
          paymentMethod: "razorpay",
          transactionId: paymentEntity.id,
          paidAt: new Date(paymentEntity.created_at * 1000),
        },
      });

      console.log(`Payment ${paymentId} marked as paid via webhook`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Razorpay webhook error:", error);
    return NextResponse.json(
      { error: "Webhook processing failed." },
      { status: 500 }
    );
  }
}
