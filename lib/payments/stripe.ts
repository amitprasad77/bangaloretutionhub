// import Stripe from "stripe";

// // Initialize Stripe
// export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
//   apiVersion: "2025-02-24.acacia",
//   typescript: true,
// });

export const stripe = null; // Placeholder - uncomment above when ready to use Stripe


export interface StripePaymentIntentOptions {
  amount: number; // in rupees
  currency?: string;
  metadata?: Record<string, string>;
  description?: string;
  customerEmail?: string;
}

/**
 * Create a Stripe Payment Intent
 * Amount should be in rupees (will be converted to smallest currency unit)
 */
export async function createStripePaymentIntent(options: StripePaymentIntentOptions) {
  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(options.amount * 100), // Convert to paise/cents
      currency: options.currency || "inr",
      metadata: options.metadata || {},
      description: options.description,
      receipt_email: options.customerEmail,
      automatic_payment_methods: {
        enabled: true,
      },
    });

    return {
      success: true,
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
      amount: paymentIntent.amount,
      currency: paymentIntent.currency,
    };
  } catch (error) {
    console.error("Stripe payment intent creation error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to create payment intent",
    };
  }
}

/**
 * Retrieve a Payment Intent
 */
export async function retrieveStripePaymentIntent(paymentIntentId: string) {
  try {
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    return {
      success: true,
      paymentIntent: {
        id: paymentIntent.id,
        status: paymentIntent.status,
        amount: Number(paymentIntent.amount) / 100,
        currency: paymentIntent.currency,
        metadata: paymentIntent.metadata,
        created: new Date(paymentIntent.created * 1000),
      },
    };
  } catch (error) {
    console.error("Retrieve payment intent error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to retrieve payment intent",
    };
  }
}

/**
 * Cancel a Payment Intent
 */
export async function cancelStripePaymentIntent(paymentIntentId: string) {
  try {
    const paymentIntent = await stripe.paymentIntents.cancel(paymentIntentId);

    return {
      success: true,
      paymentIntent: {
        id: paymentIntent.id,
        status: paymentIntent.status,
      },
    };
  } catch (error) {
    console.error("Cancel payment intent error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to cancel payment intent",
    };
  }
}

/**
 * Create a refund
 */
export async function createStripeRefund(
  paymentIntentId: string,
  amount?: number, // Partial refund amount in rupees (optional)
  reason?: "duplicate" | "fraudulent" | "requested_by_customer"
) {
  try {
    const refund = await stripe.refunds.create({
      payment_intent: paymentIntentId,
      amount: amount ? Math.round(amount * 100) : undefined,
      reason: reason || "requested_by_customer",
    });

    return {
      success: true,
      refund: {
        id: refund.id,
        paymentIntentId: refund.payment_intent as string,
        amount: Number(refund.amount) / 100,
        status: refund.status,
        reason: refund.reason,
      },
    };
  } catch (error) {
    console.error("Stripe refund error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to create refund",
    };
  }
}

/**
 * Construct webhook event from raw body and signature
 */
export function constructStripeWebhookEvent(
  rawBody: string | Buffer,
  signature: string
): Stripe.Event | null {
  try {
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || "";
    return stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (error) {
    console.error("Webhook signature verification error:", error);
    return null;
  }
}

/**
 * Handle common webhook events
 */
export function handleStripeWebhookEvent(event: Stripe.Event) {
  switch (event.type) {
    case "payment_intent.succeeded":
      return {
        type: "success",
        paymentIntent: event.data.object as Stripe.PaymentIntent,
      };

    case "payment_intent.payment_failed":
      return {
        type: "failed",
        paymentIntent: event.data.object as Stripe.PaymentIntent,
      };

    case "charge.refunded":
      return {
        type: "refunded",
        charge: event.data.object as Stripe.Charge,
      };

    default:
      return {
        type: "unhandled",
        eventType: event.type,
      };
  }
}
