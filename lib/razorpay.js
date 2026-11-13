const Razorpay = require('razorpay');
const crypto = require('crypto');
require('dotenv').config();

const key_id = process.env.RAZORPAY_KEY_ID || process.env.key_id;
const key_secret = process.env.RAZORPAY_KEY_SECRET || process.env.key_secret;

if (!key_id || !key_secret) {
  console.warn('Warning: Razorpay key_id or key_secret is missing from environment variables.');
}

const razorpay = new Razorpay({
  key_id: key_id || '',
  key_secret: key_secret || '',
});

/**
 * Create a Razorpay Order
 * @param {Object} options
 * @param {number} options.amountInRupees - Amount in INR (e.g. 500 for Rs. 500)
 * @param {string} options.receipt - Unique internal receipt/booking ID
 * @param {Object} [options.notes] - Additional metadata notes
 */
async function createOrder({ amountInRupees, receipt, notes = {} }) {
  const amountInPaisa = Math.round(Number(amountInRupees) * 100);
  const options = {
    amount: amountInPaisa,
    currency: 'INR',
    receipt: String(receipt),
    notes,
  };

  return await razorpay.orders.create(options);
}

/**
 * Verify Razorpay Checkout Signature
 * Formula: HMAC_SHA256(order_id + "|" + payment_id, secret) == signature
 * @param {Object} params
 * @param {string} params.order_id
 * @param {string} params.payment_id
 * @param {string} params.signature
 * @returns {boolean}
 */
function verifyPaymentSignature({ order_id, payment_id, signature }) {
  if (!order_id || !payment_id || !signature) {
    return false;
  }

  const generatedSignature = crypto
    .createHmac('sha256', key_secret)
    .update(`${order_id}|${payment_id}`)
    .digest('hex');

  return crypto.timingSafeEqual(
    Buffer.from(generatedSignature, 'utf-8'),
    Buffer.from(signature, 'utf-8')
  );
}

/**
 * Verify Razorpay Webhook Signature
 * @param {string|Buffer} rawBody
 * @param {string} signature
 * @param {string} webhookSecret
 * @returns {boolean}
 */
function verifyWebhookSignature(rawBody, signature, webhookSecret) {
  if (!rawBody || !signature || !webhookSecret) {
    return false;
  }

  const expectedSignature = crypto
    .createHmac('sha256', webhookSecret)
    .update(rawBody)
    .digest('hex');

  return crypto.timingSafeEqual(
    Buffer.from(expectedSignature, 'utf-8'),
    Buffer.from(signature, 'utf-8')
  );
}

/**
 * Test Razorpay API connection by fetching recent orders
 */
async function testRazorpayConnection() {
  try {
    const orders = await razorpay.orders.all({ count: 1 });
    return { success: true, count: orders.items ? orders.items.length : 0 };
  } catch (error) {
    return { success: false, error: error.message || error.description || error };
  }
}

module.exports = {
  razorpay,
  createOrder,
  verifyPaymentSignature,
  verifyWebhookSignature,
  testRazorpayConnection,
  key_id,
};
