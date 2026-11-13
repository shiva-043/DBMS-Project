import { NextResponse } from 'next/server';
import { query, getConnection } from '@/lib/db';
import { verifyWebhookSignature } from '@/lib/razorpay';

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get('x-razorpay-signature');
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

    // If webhook secret configured, verify HMAC signature
    if (webhookSecret && signature) {
      const isValid = verifyWebhookSignature(rawBody, signature, webhookSecret);
      if (!isValid) {
        console.warn('Invalid Razorpay webhook signature');
        return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 400 });
      }
    }

    let payload: any;
    try {
      payload = JSON.parse(rawBody);
    } catch (e) {
      return NextResponse.json({ error: 'Malformed JSON payload' }, { status: 400 });
    }

    const eventId = payload.id || `evt_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    const eventType = payload.event || 'unknown';

    // Idempotent insertion into payment_webhook_events
    try {
      await query(
        `INSERT INTO payment_webhook_events (
          provider, provider_event_id, event_type, processing_status
        ) VALUES ('RAZORPAY', ?, ?, 'RECEIVED')`,
        [eventId, eventType]
      );
    } catch (dupErr: any) {
      // If duplicate event, return 200 immediately (idempotent duplicate rejection)
      if (dupErr.code === 'ER_DUP_ENTRY') {
        return NextResponse.json({ status: 'duplicate_event_ignored' }, { status: 200 });
      }
      throw dupErr;
    }

    // Process event types
    if (eventType === 'payment.captured' || eventType === 'order.paid') {
      const paymentEntity = payload.payload?.payment?.entity;
      const orderId = paymentEntity?.order_id || payload.payload?.order?.entity?.id;
      const paymentId = paymentEntity?.id;
      const paymentMethod = paymentEntity?.method;

      if (orderId) {
        const conn = await getConnection();
        try {
          await conn.beginTransaction();

          const [payments] = (await conn.execute(
            'SELECT payment_id, booking_id FROM payments WHERE provider_order_id = ? LIMIT 1',
            [orderId]
          )) as any[];

          if (payments && payments.length > 0) {
            const bookingId = payments[0].booking_id;

            await conn.execute(
              `UPDATE payments 
               SET payment_status = 'SUCCESS',
                   provider_payment_id = COALESCE(?, provider_payment_id),
                   payment_method = COALESCE(?, payment_method),
                   paid_at = COALESCE(paid_at, NOW()),
                   updated_at = NOW()
               WHERE provider_order_id = ?`,
              [paymentId, paymentMethod, orderId]
            );

            await conn.execute(
              "UPDATE bookings SET booking_status = 'CONFIRMED', updated_at = NOW() WHERE booking_id = ?",
              [bookingId]
            );
          }

          await conn.commit();
          conn.release();
        } catch (dbErr) {
          await conn.rollback();
          conn.release();
          console.error('Webhook DB error processing captured payment:', dbErr);
        }
      }
    } else if (eventType === 'payment.failed') {
      const paymentEntity = payload.payload?.payment?.entity;
      const orderId = paymentEntity?.order_id;
      const reason = paymentEntity?.error_description || 'Payment transaction failed';

      if (orderId) {
        await query(
          `UPDATE payments 
           SET payment_status = 'FAILED', failure_reason = ?, updated_at = NOW() 
           WHERE provider_order_id = ?`,
          [reason, orderId]
        );
      }
    }

    // Mark event as processed
    await query(
      `UPDATE payment_webhook_events 
       SET processing_status = 'PROCESSED', processed_at = NOW() 
       WHERE provider_event_id = ?`,
      [eventId]
    );

    return NextResponse.json({ success: true, processed: true }, { status: 200 });
  } catch (error: any) {
    console.error('Webhook processing exception:', error);
    return NextResponse.json({ error: 'Webhook processing error' }, { status: 500 });
  }
}
