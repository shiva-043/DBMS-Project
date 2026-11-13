import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { createOrder, key_id } from '@/lib/razorpay';

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { booking_id } = body;

    if (!booking_id) {
      return NextResponse.json({ error: 'Booking ID is required' }, { status: 400 });
    }

    // Verify booking
    const bookingRows = (await query(
      `SELECT b.booking_id, b.pnr, b.user_id, b.fare_per_passenger, b.booking_status, b.pending_expires_at,
              COUNT(p.passenger_id) AS passenger_count
       FROM bookings b
       LEFT JOIN passengers p ON b.booking_id = p.booking_id
       WHERE b.booking_id = ?
       GROUP BY b.booking_id
       LIMIT 1`,
      [booking_id]
    )) as any[];

    if (!bookingRows || bookingRows.length === 0) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    const booking = bookingRows[0];

    if (booking.user_id !== session.user_id && session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    if (booking.booking_status !== 'PENDING_PAYMENT') {
      return NextResponse.json(
        { error: `Booking cannot be paid for because its status is '${booking.booking_status}'` },
        { status: 400 }
      );
    }

    // Check if hold expired
    if (booking.pending_expires_at && new Date(booking.pending_expires_at).getTime() <= Date.now()) {
      await query("UPDATE bookings SET booking_status = 'PAYMENT_FAILED' WHERE booking_id = ?", [
        booking_id,
      ]);
      return NextResponse.json(
        { error: 'Seat hold has expired. Please initiate a new booking.' },
        { status: 410 }
      );
    }

    const totalAmount = Number(booking.fare_per_passenger) * Number(booking.passenger_count);

    // Create Razorpay Order
    const orderReceipt = `rcpt_b${booking.booking_id}_${Date.now()}`.slice(0, 40);
    const order = await createOrder({
      amountInRupees: totalAmount,
      receipt: orderReceipt,
      notes: {
        booking_id: String(booking.booking_id),
        pnr: booking.pnr,
        user_id: String(session.user_id),
      },
    });

    // Record or update in payments table
    await query(
      `INSERT INTO payments (
        booking_id, provider, provider_order_id, amount, currency, payment_status
      ) VALUES (?, 'RAZORPAY', ?, ?, 'INR', 'CREATED')
      ON DUPLICATE KEY UPDATE 
        amount = VALUES(amount),
        payment_status = 'CREATED',
        updated_at = NOW()`,
      [booking.booking_id, order.id, totalAmount]
    );

    return NextResponse.json({
      success: true,
      order_id: order.id,
      amount: order.amount, // amount in paisa
      currency: order.currency,
      key_id: key_id || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      total_amount_in_rupees: totalAmount,
      booking_id: booking.booking_id,
      pnr: booking.pnr,
    });
  } catch (error: any) {
    console.error('Error creating Razorpay order:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to initialize payment order' },
      { status: 500 }
    );
  }
}
