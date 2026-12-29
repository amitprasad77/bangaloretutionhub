// import Razorpay from "razorpay";

// // Initialize Razorpay instance
// export const razorpay = new Razorpay({
//   key_id: process.env.RAZORPAY_KEY_ID || "",
//   key_secret: process.env.RAZORPAY_KEY_SECRET || "",
// });

export const razorpay = null; // Placeholder - uncomment above when ready to use Razorpay

export interface RazorpayOrderOptions {
  amount: number; // in rupees
  currency?: string;
  receipt?: string;
  notes?: Record<string, string>;
}

/**
 * Create a Razorpay order
 * Amount should be in rupees (will be converted to paise internally)
 */
export async function createRazorpayOrder(options: RazorpayOrderOptions) {
  try {
    const order = await razorpay.orders.create({
      amount: Math.round(options.amount * 100), // Convert to paise
      currency: options.currency || "INR",
      receipt: options.receipt || `receipt_${Date.now()}`,
      notes: options.notes || {},
    });

    return {
      success: true,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
    };
  } catch (error) {
    console.error("Razorpay order creation error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to create order",
    };
  }
}

/**
 * Verify Razorpay payment signature
 */
export function verifyRazorpaySignature(
  orderId: string,
  paymentId: string,
  signature: string
): boolean {
  try {
    const crypto = require("crypto");
    const text = `${orderId}|${paymentId}`;
    const generated = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || "")
      .update(text)
      .digest("hex");

    return generated === signature;
  } catch (error) {
    console.error("Signature verification error:", error);
    return false;
  }
}

/**
 * Fetch payment details from Razorpay
 */
export async function fetchRazorpayPayment(paymentId: string) {
  try {
    const payment = await razorpay.payments.fetch(paymentId);
    return {
      success: true,
      payment: {
        id: payment.id,
        orderId: payment.order_id,
        status: payment.status,
        amount: Number(payment.amount) / 100, // Convert from paise to rupees
        currency: payment.currency,
        method: payment.method,
        email: payment.email,
        contact: payment.contact,
        createdAt: new Date(payment.created_at * 1000),
      },
    };
  } catch (error) {
    console.error("Fetch payment error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to fetch payment",
    };
  }
}

/**
 * Capture a payment (for authorized payments)
 */
export async function captureRazorpayPayment(paymentId: string, amount: number) {
  try {
    const payment = await razorpay.payments.capture(
      paymentId,
      Math.round(amount * 100), // Convert to paise
      "INR"
    );

    return {
      success: true,
      payment: {
        id: payment.id,
        status: payment.status,
        amount: Number(payment.amount) / 100,
      },
    };
  } catch (error) {
    console.error("Payment capture error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to capture payment",
    };
  }
}

/**
 * Refund a payment
 */
export async function refundRazorpayPayment(
  paymentId: string,
  amount?: number, // Partial refund amount in rupees (optional)
  notes?: Record<string, string>
) {
  try {
    const refund = await razorpay.payments.refund(paymentId, {
      amount: amount ? Math.round(amount * 100) : undefined,
      notes: notes || {},
    });

    return {
      success: true,
      refund: {
        id: refund.id,
        paymentId: refund.payment_id,
        amount: Number(refund.amount) / 100,
        status: refund.status,
      },
    };
  } catch (error) {
    console.error("Refund error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to process refund",
    };
  }
}
