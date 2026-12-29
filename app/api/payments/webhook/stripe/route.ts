import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { constructStripeWebhookEvent, handleStripeWebhookEvent } from "@/lib/payments/stripe";

export async function POST(request: Request) {
  try {
    const body = await request.text();
    const headersList = headers();
    const signature = headersList.get("stripe-signature");

    if (!signature) {
      return NextResponse.json(
        { error: "Missing signature." },
        { status: 400 }
      );
    }

    // Construct and verify webhook event
    const event = constructStripeWebhookEvent(body, signature);
    if (!event) {
      return NextResponse.json(
        { error: "Invalid signature." },
        { status: 400 }
      );
    }

    // Handle event
    const result = handleStripeWebhookEvent(event);

    if (result.type === "success" && result.paymentIntent) {
      const paymentIntentId = result.paymentIntent.id;
      const paymentId = result.paymentIntent.metadata?.paymentId;

      if (paymentId) {
        // Update payment status
        await prisma.payment.update({
          where: { id: paymentId },
          data: {
            status: "paid",
            paymentMethod: "stripe",
            transactionId: paymentIntentId,
            paidAt: new Date(),
          },
        });

        console.log(`Payment ${paymentId} marked as paid via Stripe webhook`);
      }
    } else if (result.type === "failed" && result.paymentIntent) {
      const paymentId = result.paymentIntent.metadata?.paymentId;

      if (paymentId) {
        await prisma.payment.update({
          where: { id: paymentId },
          data: { status: "failed" },
        });

        console.log(`Payment ${paymentId} marked as failed via Stripe webhook`);
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Stripe webhook error:", error);
    return NextResponse.json(
      { error: "Webhook processing failed." },
      { status: 500 }
    );
  }
}
