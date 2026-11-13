import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { calculateDuration } from '@/lib/train-utils';

export async function GET(
  request: Request,
  { params }: { params: { trainId: string } }
) {
  try {
    const trainId = parseInt(params.trainId, 10);
    if (isNaN(trainId)) {
      return NextResponse.json({ error: 'Invalid train ID' }, { status: 400 });
    }

    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');

    const trainRows = (await query(
      `SELECT 
        t.train_id,
        t.train_number,
        t.train_name,
        t.source_station_id,
        t.destination_station_id,
        TIME_FORMAT(t.departure_time, '%H:%i') AS departure_time,
        TIME_FORMAT(t.arrival_time, '%H:%i') AS arrival_time,
        t.total_seats,
        t.fare,
        s1.station_name AS source_station_name,
        s1.station_code AS source_station_code,
        s2.station_name AS destination_station_name,
        s2.station_code AS destination_station_code
      FROM trains t
      JOIN stations s1 ON t.source_station_id = s1.station_id
      JOIN stations s2 ON t.destination_station_id = s2.station_id
      WHERE t.train_id = ?
      LIMIT 1`,
      [trainId]
    )) as any[];

    if (!trainRows || trainRows.length === 0) {
      return NextResponse.json({ error: 'Train not found' }, { status: 404 });
    }

    const train = trainRows[0];
    const duration = calculateDuration(train.departure_time, train.arrival_time);

    let availableSeats = Number(train.total_seats);
    if (date) {
      const bookedCountQuery = `
        SELECT COUNT(p.passenger_id) AS active_booked
        FROM bookings b
        JOIN passengers p ON b.booking_id = p.booking_id
        WHERE b.train_id = ?
          AND b.journey_date = ?
          AND (
            b.booking_status = 'CONFIRMED'
            OR (b.booking_status = 'PENDING_PAYMENT' AND b.pending_expires_at > NOW())
          )
      `;
      const countRows = (await query(bookedCountQuery, [train.train_id, date])) as any[];
      const activeBooked = countRows[0]?.active_booked ? Number(countRows[0].active_booked) : 0;
      availableSeats = Math.max(0, train.total_seats - activeBooked);
    }

    return NextResponse.json({
      success: true,
      train: {
        ...train,
        fare: Number(train.fare),
        total_seats: Number(train.total_seats),
        available_seats: availableSeats,
        is_available: availableSeats > 0,
        duration_minutes: duration.durationMinutes,
        formatted_duration: duration.formattedDuration,
        is_next_day: duration.isNextDay,
      },
    });
  } catch (error: any) {
    console.error('Error fetching train details:', error);
    return NextResponse.json({ error: 'Failed to retrieve train details' }, { status: 500 });
  }
}
