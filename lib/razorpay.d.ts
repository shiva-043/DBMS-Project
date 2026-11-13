import Razorpay from 'razorpay';

export const razorpay: Razorpay;
export const key_id: string | undefined;
export const key_secret: string | undefined;

export interface CreateOrderParams {
  amountInRupees: number;
  receipt: string | number;
  notes?: Record<string, any>;
}

export function createOrder(options: CreateOrderParams): Promise<any>;

export function verifyPaymentSignature(params: {
  order_id: string;
  payment_id: string;
  signature: string;
}): boolean;

export function verifyWebhookSignature(
  rawBody: string | Buffer,
  signature: string,
  webhookSecret: string
): boolean;

export function testRazorpayConnection(): Promise<{
  success: boolean;
  count?: number;
  error?: any;
}>;
