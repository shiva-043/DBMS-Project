import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function PUT(
  request: Request,
  { params }: { params: { trainId: string } }
) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const trainId = parseInt(params.trainId, 10);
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

    await query(
      `UPDATE trains 
       SET train_number = ?, train_name = ?, source_station_id = ?, destination_station_id = ?,
           departure_time = ?, arrival_time = ?, total_seats = ?, fare = ?
       WHERE train_id = ?`,
      [
        train_number.trim(),
        train_name.trim(),
        source_station_id,
        destination_station_id,
        departure_time,
        arrival_time,
        total_seats,
        fare,
        trainId,
      ]
    );

    return NextResponse.json({ success: true, message: 'Train updated successfully' });
  } catch (error: any) {
    console.error('Error updating train:', error);
    return NextResponse.json({ error: 'Failed to update train' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { trainId: string } }
) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const trainId = parseInt(params.trainId, 10);

    // Check if there are active bookings
    const active = (await query(
      "SELECT booking_id FROM bookings WHERE train_id = ? AND booking_status IN ('CONFIRMED', 'PENDING_PAYMENT') LIMIT 1",
      [trainId]
    )) as any[];

    if (active && active.length > 0) {
      return NextResponse.json(
        { error: 'Cannot delete train with active or pending bookings' },
        { status: 409 }
      );
    }

    await query('DELETE FROM trains WHERE train_id = ?', [trainId]);

    return NextResponse.json({ success: true, message: 'Train deleted successfully' });
  } catch (error: any) {
    console.error('Error deleting train:', error);
    return NextResponse.json({ error: 'Failed to delete train' }, { status: 500 });
  }
}
