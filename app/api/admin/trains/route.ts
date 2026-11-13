import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getSession } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Admin access required' }, { status: 403 });
    }

    const trains = (await query(`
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
      ORDER BY t.train_number ASC
    `)) as any[];

    return NextResponse.json({
      success: true,
      trains: trains.map((t) => ({
        ...t,
        fare: Number(t.fare),
        total_seats: Number(t.total_seats),
      })),
    });
  } catch (error: any) {
    console.error('Error fetching admin trains:', error);
    return NextResponse.json({ error: 'Failed to fetch trains' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Admin access required' }, { status: 403 });
    }

    const body = await request.json();
    const {
      train_number,
      train_name,
      source_station_id,
      destination_station_id,
      departure_time,
      arrival_time,
      total_seats,
      fare,
    } = body;

    if (
      !train_number ||
      !train_name ||
      !source_station_id ||
      !destination_station_id ||
      !departure_time ||
      !arrival_time ||
      !total_seats ||
      fare === undefined
    ) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }

    if (source_station_id === destination_station_id) {
      return NextResponse.json(
        { error: 'Source and destination stations cannot be the same' },
        { status: 400 }
      );
    }

    const result = (await query(
      `INSERT INTO trains (
        train_number, train_name, source_station_id, destination_station_id,
        departure_time, arrival_time, total_seats, fare
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        train_number.trim(),
        train_name.trim(),
        source_station_id,
        destination_station_id,
        departure_time,
        arrival_time,
        total_seats,
        fare,
      ]
    )) as any;

    return NextResponse.json({
      success: true,
      train_id: result.insertId,
      message: 'Train created successfully',
    });
  } catch (error: any) {
    console.error('Error creating train:', error);
    if (error.code === 'ER_DUP_ENTRY') {
      return NextResponse.json({ error: 'A train with this number already exists' }, { status: 409 });
    }
    return NextResponse.json({ error: 'Failed to create train' }, { status: 500 });
  }
}
