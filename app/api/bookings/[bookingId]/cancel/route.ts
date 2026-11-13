import { NextResponse } from 'next/server';
import { query, getConnection } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function POST(
  request: Request,
  { params }: { params: { bookingId: string } }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const bookingId = parseInt(params.bookingId, 10);
    if (isNaN(bookingId)) {
      return NextResponse.json({ error: 'Invalid booking ID' }, { status: 400 });
    }

    const bookingRows = (await query(
      `SELECT booking_id, user_id, booking_status, journey_date, fare_per_passenger 
       FROM bookings WHERE booking_id = ? LIMIT 1`,
      [bookingId]
    )) as any[];

    if (!bookingRows || bookingRows.length === 0) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    const booking = bookingRows[0];

    if (booking.user_id !== session.user_id && session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    if (booking.booking_status !== 'CONFIRMED') {
      return NextResponse.json(
        { error: `Cannot cancel a booking with status '${booking.booking_status}'. Only confirmed bookings can be cancelled.` },
        { status: 400 }
      );
    }

    // Cancellation transaction
    const conn = await getConnection();
    try {
      await conn.beginTransaction();

      await conn.execute(
        "UPDATE bookings SET booking_status = 'CANCELLED' WHERE booking_id = ?",
        [bookingId]
      );

      // In a real/simulated payment refund, update payment status if available
      await conn.execute(
        "UPDATE payments SET payment_status = 'FAILED', failure_reason = 'Booking cancelled by user' WHERE booking_id = ? AND payment_status = 'SUCCESS'",
        [bookingId]
      );

      await conn.commit();
      conn.release();

      return NextResponse.json({
        success: true,
        message: 'Booking cancelled successfully. Seats have been released.',
      });
    } catch (err: any) {
      await conn.rollback();
      conn.release();
      throw err;
    }
  } catch (error: any) {
    console.error('Error cancelling booking:', error);
    return NextResponse.json({ error: 'Failed to cancel booking' }, { status: 500 });
  }
}
