import { NextResponse } from 'next/server';
import { getConnection, query } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { verifyPaymentSignature } from '@/lib/razorpay';

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { booking_id, razorpay_order_id, razorpay_payment_id, razorpay_signature, method } = body;

    if (!booking_id || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        { error: 'Missing required payment verification parameters' },
        { status: 400 }
      );
    }

    // Verify cryptographic signature
    const isValidSignature = verifyPaymentSignature({
      order_id: razorpay_order_id,
      payment_id: razorpay_payment_id,
      signature: razorpay_signature,
    });

    if (!isValidSignature) {
      // Record failed verification attempt
      await query(
        `UPDATE payments 
         SET payment_status = 'FAILED', failure_reason = 'Cryptographic signature mismatch', updated_at = NOW()
         WHERE booking_id = ? AND provider_order_id = ?`,
        [booking_id, razorpay_order_id]
      );

      return NextResponse.json(
        { error: 'Payment signature verification failed. Tampering detected.' },
        { status: 400 }
      );
    }

    // Begin database transaction for confirmation
    const conn = await getConnection();
    try {
      await conn.beginTransaction();

      // Check current booking status
      const [bookingRows] = (await conn.execute(
        'SELECT booking_id, pnr, user_id, booking_status FROM bookings WHERE booking_id = ? FOR UPDATE',
        [booking_id]
      )) as any[];

      if (!bookingRows || bookingRows.length === 0) {
        await conn.rollback();
        conn.release();
        return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
      }

      const booking = bookingRows[0];

      // If already confirmed, return success idempotently
      if (booking.booking_status === 'CONFIRMED') {
        await conn.commit();
        conn.release();
        return NextResponse.json({
          success: true,
          message: 'Booking already confirmed',
          pnr: booking.pnr,
        });
      }

      // Update booking to CONFIRMED
      await conn.execute(
        "UPDATE bookings SET booking_status = 'CONFIRMED', updated_at = NOW() WHERE booking_id = ?",
        [booking_id]
      );

      // Update payment record to SUCCESS
      await conn.execute(
        `UPDATE payments 
         SET payment_status = 'SUCCESS',
             provider_payment_id = ?,
             payment_method = ?,
             paid_at = NOW(),
             updated_at = NOW()
         WHERE booking_id = ? AND provider_order_id = ?`,
        [razorpay_payment_id, method || 'ONLINE', booking_id, razorpay_order_id]
      );

      await conn.commit();
      conn.release();

      return NextResponse.json({
        success: true,
        message: 'Payment verified and booking confirmed successfully!',
        pnr: booking.pnr,
        booking_id: booking.booking_id,
      });
    } catch (err: any) {
      await conn.rollback();
      conn.release();
      throw err;
    }
  } catch (error: any) {
    console.error('Error during payment verification:', error);
    return NextResponse.json(
      { error: 'Server error during payment verification' },
      { status: 500 }
    );
  }
}
