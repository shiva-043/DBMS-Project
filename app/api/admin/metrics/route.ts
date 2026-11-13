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

    // Real DB aggregations
    const [bookingStats] = (await query(`
      SELECT 
        COUNT(*) AS total_bookings,
        SUM(CASE WHEN booking_status = 'CONFIRMED' THEN 1 ELSE 0 END) AS confirmed_bookings,
        SUM(CASE WHEN booking_status = 'CANCELLED' THEN 1 ELSE 0 END) AS cancelled_bookings,
        SUM(CASE WHEN booking_status = 'PENDING_PAYMENT' THEN 1 ELSE 0 END) AS pending_bookings
      FROM bookings
    `)) as any[];

    const [revenueStats] = (await query(`
      SELECT COALESCE(SUM(amount), 0) AS total_revenue
      FROM payments
      WHERE payment_status = 'SUCCESS'
    `)) as any[];

    const [userCount] = (await query('SELECT COUNT(*) AS total_users FROM users WHERE role = "USER"')) as any[];
    const [trainCount] = (await query('SELECT COUNT(*) AS total_trains FROM trains')) as any[];
    const [stationCount] = (await query('SELECT COUNT(*) AS total_stations FROM stations')) as any[];

    // Recent 10 bookings
    const recentBookings = (await query(`
      SELECT 
        b.booking_id,
        b.pnr,
        b.booking_status,
        b.journey_date,
        b.booking_date,
        b.fare_per_passenger,
        u.full_name AS user_name,
        u.email AS user_email,
        t.train_number,
        t.train_name,
        s1.station_code AS source_code,
        s2.station_code AS destination_code,
        COUNT(p.passenger_id) AS passenger_count
      FROM bookings b
      JOIN users u ON b.user_id = u.user_id
      JOIN trains t ON b.train_id = t.train_id
      JOIN stations s1 ON t.source_station_id = s1.station_id
      JOIN stations s2 ON t.destination_station_id = s2.station_id
      LEFT JOIN passengers p ON b.booking_id = p.booking_id
      GROUP BY b.booking_id
      ORDER BY b.booking_date DESC
      LIMIT 10
    `)) as any[];

    return NextResponse.json({
      success: true,
      metrics: {
        total_bookings: Number(bookingStats?.total_bookings || 0),
        confirmed_bookings: Number(bookingStats?.confirmed_bookings || 0),
        cancelled_bookings: Number(bookingStats?.cancelled_bookings || 0),
        pending_bookings: Number(bookingStats?.pending_bookings || 0),
        total_revenue: Number(revenueStats?.total_revenue || 0),
        total_users: Number(userCount?.total_users || 0),
        total_trains: Number(trainCount?.total_trains || 0),
        total_stations: Number(stationCount?.total_stations || 0),
      },
      recent_bookings: recentBookings.map((b) => ({
        ...b,
        total_amount: Number(b.fare_per_passenger) * Number(b.passenger_count),
      })),
    });
  } catch (error: any) {
    console.error('Error fetching admin metrics:', error);
    return NextResponse.json({ error: 'Failed to fetch admin metrics' }, { status: 500 });
  }
}
