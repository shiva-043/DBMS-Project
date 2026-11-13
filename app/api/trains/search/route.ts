import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { calculateDuration } from '@/lib/train-utils';
import type { TrainSearchResult } from '@/types';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const source = searchParams.get('source');
    const destination = searchParams.get('destination');
    const date = searchParams.get('date');

    if (!source || !destination || !date) {
      return NextResponse.json(
        { error: 'Source station, destination station, and journey date are required' },
        { status: 400 }
      );
    }

    // Verify valid date (cannot be past date)
    const journeyDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (isNaN(journeyDate.getTime())) {
      return NextResponse.json({ error: 'Invalid journey date format' }, { status: 400 });
    }

    // Resolve source station ID
    let sourceId: number | null = null;
    if (/^\d+$/.test(source)) {
      sourceId = parseInt(source, 10);
    } else {
      const srcRows = (await query('SELECT station_id FROM stations WHERE station_code = ? LIMIT 1', [
        source.toUpperCase(),
      ])) as any[];
      if (srcRows && srcRows.length > 0) sourceId = srcRows[0].station_id;
    }

    // Resolve destination station ID
    let destId: number | null = null;
    if (/^\d+$/.test(destination)) {
      destId = parseInt(destination, 10);
    } else {
      const dstRows = (await query('SELECT station_id FROM stations WHERE station_code = ? LIMIT 1', [
        destination.toUpperCase(),
      ])) as any[];
      if (dstRows && dstRows.length > 0) destId = dstRows[0].station_id;
    }

    if (!sourceId || !destId) {
      return NextResponse.json({ error: 'One or both stations could not be found' }, { status: 404 });
    }

    if (sourceId === destId) {
      return NextResponse.json(
        { error: 'Source and destination stations cannot be the same' },
        { status: 400 }
      );
    }

    // Fetch trains connecting source and destination
    const trainsQuery = `
      SELECT 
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
      WHERE t.source_station_id = ? AND t.destination_station_id = ?
      ORDER BY t.departure_time ASC
    `;

    const trains = (await query(trainsQuery, [sourceId, destId])) as any[];

    // For each train, calculate active holds & confirmed bookings for the given journey_date
    const results: TrainSearchResult[] = [];

    for (const train of trains) {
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
      const availableSeats = Math.max(0, train.total_seats - activeBooked);

      const duration = calculateDuration(train.departure_time, train.arrival_time);

      results.push({
        ...train,
        fare: Number(train.fare),
        total_seats: Number(train.total_seats),
        available_seats: availableSeats,
        is_available: availableSeats > 0,
        duration_minutes: duration.durationMinutes,
        formatted_duration: duration.formattedDuration,
        is_next_day: duration.isNextDay,
      });
    }

    return NextResponse.json({
      success: true,
      journey_date: date,
      count: results.length,
      trains: results,
    });
  } catch (error: any) {
    console.error('Error in train search:', error);
    return NextResponse.json({ error: 'Failed to search trains' }, { status: 500 });
  }
}
