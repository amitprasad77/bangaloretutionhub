// Razorpay integration - temporarily disabled
// Uncomment when ready to accept payments

export const razorpay = null;

export interface RazorpayOrderOptions {
  amount: number;
  currency?: string;
  receipt?: string;
  notes?: Record<string, string>;
}

export async function createRazorpayOrder(options: RazorpayOrderOptions) {
  return { success: false, error: "Payment system not configured" };
}

export function verifyRazorpaySignature(orderId: string, paymentId: string, signature: string): boolean {
  return false;
}

export async function fetchRazorpayPayment(paymentId: string) {
  return { success: false, error: "Payment system not configured" };
}

export async function captureRazorpayPayment(paymentId: string, amount: number) {
  return { success: false, error: "Payment system not configured" };
}

export async function refundRazorpayPayment(paymentId: string, amount?: number, notes?: Record<string, string>) {
  return { success: false, error: "Payment system not configured" };
}
