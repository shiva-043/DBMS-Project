import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { calculateDuration } from '@/lib/train-utils';

export async function GET(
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
      `SELECT 
        b.booking_id,
        b.pnr,
        b.user_id,
        b.train_id,
        DATE_FORMAT(b.journey_date, '%Y-%m-%d') AS journey_date,
        b.booking_date,
        b.fare_per_passenger,
        b.booking_status,
        b.pending_expires_at,
        b.updated_at,
        t.train_number,
        t.train_name,
        TIME_FORMAT(t.departure_time, '%H:%i') AS departure_time,
        TIME_FORMAT(t.arrival_time, '%H:%i') AS arrival_time,
        s1.station_name AS source_station_name,
        s1.station_code AS source_station_code,
        s2.station_name AS destination_station_name,
        s2.station_code AS destination_station_code,
        u.full_name AS user_name,
        u.email AS user_email
      FROM bookings b
      JOIN trains t ON b.train_id = t.train_id
      JOIN stations s1 ON t.source_station_id = s1.station_id
      JOIN stations s2 ON t.destination_station_id = s2.station_id
      JOIN users u ON b.user_id = u.user_id
      WHERE b.booking_id = ?
      LIMIT 1`,
      [bookingId]
    )) as any[];

    if (!bookingRows || bookingRows.length === 0) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    const booking = bookingRows[0];

    // Authorization: User must own the booking OR be an ADMIN
    if (booking.user_id !== session.user_id && session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Check if pending hold has expired
    let currentStatus = booking.booking_status;
    if (
      currentStatus === 'PENDING_PAYMENT' &&
      booking.pending_expires_at &&
      new Date(booking.pending_expires_at).getTime() <= Date.now()
    ) {
      await query(
        "UPDATE bookings SET booking_status = 'PAYMENT_FAILED' WHERE booking_id = ?",
        [bookingId]
      );
      currentStatus = 'PAYMENT_FAILED';
    }

    // Fetch passengers
    const passengers = (await query(
      'SELECT passenger_id, passenger_name, age, gender FROM passengers WHERE booking_id = ? ORDER BY passenger_id ASC',
      [bookingId]
    )) as any[];

    // Fetch payment record if any
    const paymentRows = (await query(
      `SELECT payment_id, provider_order_id, provider_payment_id, amount, currency, payment_status, payment_method, paid_at 
       FROM payments 
       WHERE booking_id = ? 
       ORDER BY payment_id DESC LIMIT 1`,
      [bookingId]
    )) as any[];

    const duration = calculateDuration(booking.departure_time, booking.arrival_time);
    const fare = Number(booking.fare_per_passenger);
    const totalAmount = fare * passengers.length;

    return NextResponse.json({
      success: true,
      booking: {
        ...booking,
        booking_status: currentStatus,
        fare_per_passenger: fare,
        total_amount: totalAmount,
        passenger_count: passengers.length,
        duration_minutes: duration.durationMinutes,
        formatted_duration: duration.formattedDuration,
        is_next_day: duration.isNextDay,
        passengers,
        payment: paymentRows[0] || null,
      },
    });
  } catch (error: any) {
    console.error('Error fetching booking:', error);
    return NextResponse.json({ error: 'Failed to retrieve booking' }, { status: 500 });
  }
}
