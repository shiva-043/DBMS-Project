import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function PUT(
  request: Request,
  { params }: { params: { stationId: string } }
) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const stationId = parseInt(params.stationId, 10);
    const body = await request.json();
    const { station_name, station_code, city } = body;

    await query(
      'UPDATE stations SET station_name = ?, station_code = ?, city = ? WHERE station_id = ?',
      [station_name.trim(), station_code.trim().toUpperCase(), city.trim(), stationId]
    );

    return NextResponse.json({ success: true, message: 'Station updated successfully' });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to update station' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { stationId: string } }
) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const stationId = parseInt(params.stationId, 10);

    const relatedTrains = (await query(
      'SELECT train_id FROM trains WHERE source_station_id = ? OR destination_station_id = ? LIMIT 1',
      [stationId, stationId]
    )) as any[];

    if (relatedTrains && relatedTrains.length > 0) {
      return NextResponse.json(
        { error: 'Cannot delete station linked to scheduled trains' },
        { status: 409 }
      );
    }

    await query('DELETE FROM stations WHERE station_id = ?', [stationId]);

    return NextResponse.json({ success: true, message: 'Station deleted successfully' });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to delete station' }, { status: 500 });
  }
}
