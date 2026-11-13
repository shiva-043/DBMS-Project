import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { calculateDuration } from '@/lib/train-utils';

export async function GET(
  request: Request,
  { params }: { params: { pnr: string } }
) {
  try {
    const pnr = params.pnr?.trim();
    if (!pnr) {
      return NextResponse.json({ error: 'PNR is required' }, { status: 400 });
    }

    const bookingRows = (await query(
      `SELECT 
        b.booking_id,
        b.pnr,
        DATE_FORMAT(b.journey_date, '%Y-%m-%d') AS journey_date,
        b.booking_date,
        b.fare_per_passenger,
        b.booking_status,
        b.pending_expires_at,
        t.train_number,
        t.train_name,
        TIME_FORMAT(t.departure_time, '%H:%i') AS departure_time,
        TIME_FORMAT(t.arrival_time, '%H:%i') AS arrival_time,
        s1.station_name AS source_station_name,
        s1.station_code AS source_station_code,
        s2.station_name AS destination_station_name,
        s2.station_code AS destination_station_code
      FROM bookings b
      JOIN trains t ON b.train_id = t.train_id
      JOIN stations s1 ON t.source_station_id = s1.station_id
      JOIN stations s2 ON t.destination_station_id = s2.station_id
      WHERE b.pnr = ?
      LIMIT 1`,
      [pnr]
    )) as any[];

    if (!bookingRows || bookingRows.length === 0) {
      return NextResponse.json({ error: 'Invalid PNR or booking not found' }, { status: 404 });
    }

    const booking = bookingRows[0];

    // Check if expired
    let currentStatus = booking.booking_status;
    if (
      currentStatus === 'PENDING_PAYMENT' &&
      booking.pending_expires_at &&
      new Date(booking.pending_expires_at).getTime() <= Date.now()
    ) {
      currentStatus = 'PAYMENT_FAILED';
    }

    // Fetch passengers
    const passengers = (await query(
      'SELECT passenger_id, passenger_name, age, gender FROM passengers WHERE booking_id = ? ORDER BY passenger_id ASC',
      [booking.booking_id]
    )) as any[];

    // Allocate simulated seat numbers for confirmed bookings (e.g. S1-23, S1-24)
    const passengersWithSeats = passengers.map((p, idx) => ({
      ...p,
      seat_number: currentStatus === 'CONFIRMED' ? `S3-${(booking.booking_id * 3 + idx + 12) % 72 + 1}` : 'N/A',
      status: currentStatus === 'CONFIRMED' ? 'CNF' : currentStatus,
    }));

    const duration = calculateDuration(booking.departure_time, booking.arrival_time);
    const fare = Number(booking.fare_per_passenger);

    return NextResponse.json({
      success: true,
      booking: {
        ...booking,
        booking_status: currentStatus,
        fare_per_passenger: fare,
        total_amount: fare * passengers.length,
        passenger_count: passengers.length,
        duration_minutes: duration.durationMinutes,
        formatted_duration: duration.formattedDuration,
        is_next_day: duration.isNextDay,
        passengers: passengersWithSeats,
      },
    });
  } catch (error: any) {
    console.error('Error in PNR lookup:', error);
    return NextResponse.json({ error: 'Failed to look up PNR' }, { status: 500 });
  }
}
