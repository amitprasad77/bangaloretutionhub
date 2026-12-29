import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth/user";
import { verifyRazorpaySignature, fetchRazorpayPayment } from "@/lib/payments/razorpay";
import { retrieveStripePaymentIntent } from "@/lib/payments/stripe";
import { notifyUser } from "@/lib/notifications";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Please log in." }, { status: 401 });
  }

  let body: any;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { paymentId, gateway } = body;

  if (!paymentId || !gateway) {
    return NextResponse.json(
      { error: "Payment ID and gateway are required." },
      { status: 400 }
    );
  }

  try {
    if (gateway === "razorpay") {
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;

      if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        return NextResponse.json(
          { error: "Missing Razorpay payment details." },
          { status: 400 }
        );
      }

      // Verify signature
      const isValid = verifyRazorpaySignature(
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature
      );

      if (!isValid) {
        return NextResponse.json(
          { error: "Invalid payment signature." },
          { status: 400 }
        );
      }

      // Fetch payment details
      const paymentDetails = await fetchRazorpayPayment(razorpay_payment_id);
      if (!paymentDetails.success || paymentDetails.payment?.status !== "captured") {
        return NextResponse.json(
          { error: "Payment not completed." },
          { status: 400 }
        );
      }

      // Update payment record
      const payment = await prisma.payment.update({
        where: { id: paymentId },
        data: {
          status: "paid",
          paymentMethod: "razorpay",
          transactionId: razorpay_payment_id,
          paidAt: new Date(),
        },
        include: {
          booking: {
            include: {
              tutor: { include: { user: true } },
              student: true,
            },
          },
        },
      });

      // Notify tutor
      await notifyUser(
        payment.booking.tutor.userId,
        "payment",
        "Payment received",
        `Payment of ₹${payment.amount} received for ${payment.booking.student.name} (${payment.month}).`,
        "/tutor-dashboard"
      );

      return NextResponse.json({ success: true, payment });
    } else if (gateway === "stripe") {
      const { payment_intent_id } = body;

      if (!payment_intent_id) {
        return NextResponse.json(
          { error: "Missing Stripe payment intent ID." },
          { status: 400 }
        );
      }

      // Retrieve payment intent
      const result = await retrieveStripePaymentIntent(payment_intent_id);
      if (!result.success || result.paymentIntent?.status !== "succeeded") {
        return NextResponse.json(
          { error: "Payment not completed." },
          { status: 400 }
        );
      }

      // Update payment record
      const payment = await prisma.payment.update({
        where: { id: paymentId },
        data: {
          status: "paid",
          paymentMethod: "stripe",
          transactionId: payment_intent_id,
          paidAt: new Date(),
        },
        include: {
          booking: {
            include: {
              tutor: { include: { user: true } },
              student: true,
            },
          },
        },
      });

      // Notify tutor
      await notifyUser(
        payment.booking.tutor.userId,
        "payment",
        "Payment received",
        `Payment of ₹${payment.amount} received for ${payment.booking.student.name} (${payment.month}).`,
        "/tutor-dashboard"
      );

      return NextResponse.json({ success: true, payment });
    } else {
      return NextResponse.json({ error: "Invalid gateway." }, { status: 400 });
    }
  } catch (error) {
    console.error("Payment verification error:", error);
    return NextResponse.json(
      { error: "Failed to verify payment. Please contact support." },
      { status: 500 }
    );
  }
}
