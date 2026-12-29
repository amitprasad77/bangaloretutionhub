// Stripe integration - temporarily disabled
// Uncomment when ready to accept payments

export const stripe = null;

export interface StripePaymentIntentOptions {
  amount: number;
  currency?: string;
  metadata?: Record<string, string>;
  description?: string;
  customerEmail?: string;
}

export async function createStripePaymentIntent(options: StripePaymentIntentOptions) {
  return { success: false, error: "Payment system not configured" };
}

export async function retrieveStripePaymentIntent(paymentIntentId: string) {
  return { success: false, error: "Payment system not configured" };
}

export async function cancelStripePaymentIntent(paymentIntentId: string) {
  return { success: false, error: "Payment system not configured" };
}

export async function createStripeRefund(paymentIntentId: string, amount?: number, reason?: "duplicate" | "fraudulent" | "requested_by_customer") {
  return { success: false, error: "Payment system not configured" };
}

export function constructStripeWebhookEvent(rawBody: string | Buffer, signature: string): any | null {
  return null;
}

export function handleStripeWebhookEvent(event: any) {
  return { type: "unhandled", eventType: "unknown" };
}
