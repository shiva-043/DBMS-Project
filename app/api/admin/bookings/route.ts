import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getSession } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Admin access required' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const search = searchParams.get('search');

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
        u.full_name AS user_name,
        u.email AS user_email,
        t.train_number,
        t.train_name,
        s1.station_code AS source_code,
        s2.station_code AS destination_code,
        COUNT(p.passenger_id) AS passenger_count,
        pay.provider_order_id,
        pay.provider_payment_id,
        pay.payment_status,
        pay.amount AS paid_amount
      FROM bookings b
      JOIN users u ON b.user_id = u.user_id
      JOIN trains t ON b.train_id = t.train_id
      JOIN stations s1 ON t.source_station_id = s1.station_id
      JOIN stations s2 ON t.destination_station_id = s2.station_id
      LEFT JOIN passengers p ON b.booking_id = p.booking_id
      LEFT JOIN payments pay ON b.booking_id = pay.booking_id
      WHERE 1=1
    `;

    const params: any[] = [];

    if (status && status !== 'ALL') {
      sql += ' AND b.booking_status = ?';
      params.push(status);
    }

    if (search) {
      sql += ' AND (b.pnr LIKE ? OR u.email LIKE ? OR u.full_name LIKE ? OR t.train_number LIKE ?)';
      const s = `%${search}%`;
      params.push(s, s, s, s);
    }

    sql += ' GROUP BY b.booking_id, pay.payment_id ORDER BY b.booking_date DESC LIMIT 100';

    const bookings = (await query(sql, params)) as any[];

    return NextResponse.json({
      success: true,
      count: bookings.length,
      bookings: bookings.map((b) => ({
        ...b,
        total_amount: Number(b.fare_per_passenger) * Number(b.passenger_count),
      })),
    });
  } catch (error: any) {
    console.error('Error fetching admin bookings:', error);
    return NextResponse.json({ error: 'Failed to fetch bookings' }, { status: 500 });
  }
}
