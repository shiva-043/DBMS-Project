import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { calculateDuration } from '@/lib/train-utils';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const filter = searchParams.get('filter') || 'all';

    let sql = `
      SELECT 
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
        COUNT(p.passenger_id) AS passenger_count
      FROM bookings b
      JOIN trains t ON b.train_id = t.train_id
      JOIN stations s1 ON t.source_station_id = s1.station_id
      JOIN stations s2 ON t.destination_station_id = s2.station_id
      LEFT JOIN passengers p ON b.booking_id = p.booking_id
      WHERE b.user_id = ?
    `;

    const params: any[] = [session.user_id];

    if (filter === 'upcoming') {
      sql += " AND b.booking_status = 'CONFIRMED' AND b.journey_date >= CURDATE()";
    } else if (filter === 'confirmed') {
      sql += " AND b.booking_status = 'CONFIRMED'";
    } else if (filter === 'cancelled') {
      sql += " AND b.booking_status = 'CANCELLED'";
    } else if (filter === 'pending') {
      sql += " AND b.booking_status = 'PENDING_PAYMENT' AND b.pending_expires_at > NOW()";
    }

    sql += ' GROUP BY b.booking_id ORDER BY b.booking_date DESC';

    const rawBookings = (await query(sql, params)) as any[];

    const bookings = rawBookings.map((b) => {
      const fare = Number(b.fare_per_passenger);
      const count = Number(b.passenger_count);
      const duration = calculateDuration(b.departure_time, b.arrival_time);

      return {
        ...b,
        fare_per_passenger: fare,
        passenger_count: count,
        total_amount: fare * count,
        duration_minutes: duration.durationMinutes,
        formatted_duration: duration.formattedDuration,
        is_next_day: duration.isNextDay,
      };
    });

    return NextResponse.json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error: any) {
    console.error('Error fetching bookings:', error);
    return NextResponse.json({ error: 'Failed to retrieve bookings' }, { status: 500 });
  }
}
