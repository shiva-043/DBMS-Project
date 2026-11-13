import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import type { Station } from '@/types';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get('q')?.trim() || '';

    let sql = 'SELECT station_id, station_name, station_code, city FROM stations';
    const params: any[] = [];

    if (q) {
      sql += ' WHERE station_name LIKE ? OR station_code LIKE ? OR city LIKE ?';
      const searchPattern = `%${q}%`;
      params.push(searchPattern, searchPattern, searchPattern);
    }

    sql += ' ORDER BY station_name ASC LIMIT 50';

    const stations = (await query(sql, params)) as Station[];

    return NextResponse.json({
      success: true,
      stations,
    });
  } catch (error: any) {
    console.error('Error fetching stations:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve stations' },
      { status: 500 }
    );
  }
}
