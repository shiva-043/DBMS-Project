import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getSession } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const stations = await query('SELECT station_id, station_name, station_code, city FROM stations ORDER BY station_name ASC');
    return NextResponse.json({ success: true, stations });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to fetch stations' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const body = await request.json();
    const { station_name, station_code, city } = body;

    if (!station_name || !station_code || !city) {
      return NextResponse.json({ error: 'Station name, code, and city are required' }, { status: 400 });
    }

    const result = (await query(
      'INSERT INTO stations (station_name, station_code, city) VALUES (?, ?, ?)',
      [station_name.trim(), station_code.trim().toUpperCase(), city.trim()]
    )) as any;

    return NextResponse.json({
      success: true,
      station_id: result.insertId,
      message: 'Station added successfully',
    });
  } catch (error: any) {
    if (error.code === 'ER_DUP_ENTRY') {
      return NextResponse.json({ error: 'A station with this code already exists' }, { status: 409 });
    }
    return NextResponse.json({ error: 'Failed to create station' }, { status: 500 });
  }
}
