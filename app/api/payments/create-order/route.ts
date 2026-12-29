import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth/user";
import { createRazorpayOrder } from "@/lib/payments/razorpay";
import { createStripePaymentIntent } from "@/lib/payments/stripe";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Please log in." }, { status: 401 });
  }

  if (user.role !== "PARENT") {
    return NextResponse.json(
      { error: "Only parents can make payments." },
      { status: 403 }
    );
  }

  let body: any;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { paymentId, gateway } = body; // paymentId is the Payment record ID

  if (!paymentId || !gateway) {
    return NextResponse.json(
      { error: "Payment ID and gateway are required." },
      { status: 400 }
    );
  }

  if (gateway !== "razorpay" && gateway !== "stripe") {
    return NextResponse.json(
      { error: "Invalid payment gateway. Use 'razorpay' or 'stripe'." },
      { status: 400 }
    );
  }

  try {
    // Fetch payment record
    const payment = await prisma.payment.findUnique({
      where: { id: paymentId },
      include: {
        booking: {
          include: {
            parent: { include: { user: true } },
            student: true,
            tutor: { include: { user: true } },
          },
        },
      },
    });

    if (!payment) {
      return NextResponse.json({ error: "Payment not found." }, { status: 404 });
    }

    if (payment.booking.parent.userId !== user.id) {
      return NextResponse.json({ error: "Not authorized." }, { status: 403 });
    }

    if (payment.status === "paid") {
      return NextResponse.json(
        { error: "This payment is already completed." },
        { status: 400 }
      );
    }

    const amount = payment.amount;
    const receipt = `payment_${payment.id}_${Date.now()}`;
    const description = `Payment for ${payment.booking.student.name} - ${payment.month}`;

    if (gateway === "razorpay") {
      const result = await createRazorpayOrder({
        amount,
        receipt,
        notes: {
          paymentId: payment.id,
          bookingId: payment.bookingId,
          month: payment.month,
        },
      });

      if (!result.success) {
        return NextResponse.json(
          { error: result.error || "Failed to create Razorpay order." },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        gateway: "razorpay",
        orderId: result.orderId,
        amount: result.amount,
        currency: result.currency,
        keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      });
    } else {
      // Stripe
      const result = await createStripePaymentIntent({
        amount,
        description,
        customerEmail: user.email,
        metadata: {
          paymentId: payment.id,
          bookingId: payment.bookingId,
          month: payment.month,
        },
      });

      if (!result.success) {
        return NextResponse.json(
          { error: result.error || "Failed to create Stripe payment intent." },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        gateway: "stripe",
        clientSecret: result.clientSecret,
        paymentIntentId: result.paymentIntentId,
        publishableKey: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY,
      });
    }
  } catch (error) {
    console.error("Payment order creation error:", error);
    return NextResponse.json(
      { error: "Failed to create payment order. Please try again." },
      { status: 500 }
    );
  }
}
