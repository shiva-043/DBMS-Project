import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';
import { getSession } from '@/lib/auth';
import crypto from 'crypto';

function generatePNR(): string {
  // Generate authentic 10-digit railway-style numeric PNR
  const prefix = Math.floor(100 + Math.random() * 900); // 3 digits
  const suffix = Math.floor(1000000 + Math.random() * 9000000); // 7 digits
  return `${prefix}${suffix}`;
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        { error: 'You must be logged in to hold seats and book tickets.' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { train_id, journey_date, passengers } = body;

    if (!train_id || !journey_date || !Array.isArray(passengers) || passengers.length === 0) {
      return NextResponse.json(
        { error: 'Train ID, journey date, and at least one passenger are required' },
        { status: 400 }
      );
    }

    if (passengers.length > 6) {
      return NextResponse.json(
        { error: 'A maximum of 6 passengers are allowed per booking.' },
        { status: 400 }
      );
    }

    // Validate passenger data
    for (let i = 0; i < passengers.length; i++) {
      const p = passengers[i];
      if (!p.passenger_name || typeof p.passenger_name !== 'string' || !p.passenger_name.trim()) {
        return NextResponse.json(
          { error: `Passenger #${i + 1} name is required` },
          { status: 400 }
        );
      }
      const ageNum = parseInt(p.age, 10);
      if (isNaN(ageNum) || ageNum < 1 || ageNum > 120) {
        return NextResponse.json(
          { error: `Passenger #${i + 1} age must be between 1 and 120` },
          { status: 400 }
        );
      }
      const validGenders = ['MALE', 'FEMALE', 'OTHER'];
      if (!p.gender || !validGenders.includes(p.gender.toUpperCase())) {
        return NextResponse.json(
          { error: `Passenger #${i + 1} gender must be Male, Female, or Other` },
          { status: 400 }
        );
      }
    }

    // Concurrency safe transaction with SELECT ... FOR UPDATE
    const conn = await getConnection();
    try {
      await conn.beginTransaction();

      // Lock the train row
      const [trainRows] = (await conn.execute(
        'SELECT train_id, train_number, train_name, fare, total_seats FROM trains WHERE train_id = ? FOR UPDATE',
        [train_id]
      )) as any[];

      if (!trainRows || trainRows.length === 0) {
        await conn.rollback();
        conn.release();
        return NextResponse.json({ error: 'Train not found' }, { status: 404 });
      }

      const train = trainRows[0];
      const farePerPassenger = Number(train.fare);
      const totalSeats = Number(train.total_seats);

      // Clean up any expired pending holds on this train and date
      await conn.execute(
        `UPDATE bookings 
         SET booking_status = 'PAYMENT_FAILED' 
         WHERE train_id = ? 
           AND journey_date = ? 
           AND booking_status = 'PENDING_PAYMENT' 
           AND pending_expires_at <= NOW()`,
        [train_id, journey_date]
      );

      // Count active bookings (confirmed + unexpired holds)
      const [countRows] = (await conn.execute(
        `SELECT COUNT(p.passenger_id) AS active_booked
         FROM bookings b
         JOIN passengers p ON b.booking_id = p.booking_id
         WHERE b.train_id = ?
           AND b.journey_date = ?
           AND (
             b.booking_status = 'CONFIRMED'
             OR (b.booking_status = 'PENDING_PAYMENT' AND b.pending_expires_at > NOW())
           )`,
        [train_id, journey_date]
      )) as any[];

      const activeBooked = countRows[0]?.active_booked ? Number(countRows[0].active_booked) : 0;
      const availableSeats = totalSeats - activeBooked;

      if (availableSeats < passengers.length) {
        await conn.rollback();
        conn.release();
        return NextResponse.json(
          {
            error: `Only ${availableSeats} seat(s) available. Cannot accommodate ${passengers.length} passenger(s).`,
          },
          { status: 409 }
        );
      }

      // Generate unique PNR
      let pnr = generatePNR();
      let isUnique = false;
      let attempts = 0;
      while (!isUnique && attempts < 10) {
        const [existing] = (await conn.execute(
          'SELECT booking_id FROM bookings WHERE pnr = ? LIMIT 1',
          [pnr]
        )) as any[];
        if (!existing || existing.length === 0) {
          isUnique = true;
        } else {
          pnr = generatePNR();
          attempts++;
        }
      }

      // Insert Pending Booking with 10-minute hold
      const [bookingResult] = (await conn.execute(
        `INSERT INTO bookings (
          pnr, user_id, train_id, journey_date, fare_per_passenger, booking_status, pending_expires_at
        ) VALUES (?, ?, ?, ?, ?, 'PENDING_PAYMENT', DATE_ADD(NOW(), INTERVAL 10 MINUTE))`,
        [pnr, session.user_id, train_id, journey_date, farePerPassenger]
      )) as any;

      const bookingId = bookingResult.insertId;

      // Insert passengers
      for (const p of passengers) {
        await conn.execute(
          `INSERT INTO passengers (booking_id, passenger_name, age, gender)
           VALUES (?, ?, ?, ?)`,
          [bookingId, p.passenger_name.trim(), parseInt(p.age, 10), p.gender.toUpperCase()]
        );
      }

      // Query the exact expiration timestamp from DB
      const [expiryRows] = (await conn.execute(
        'SELECT pending_expires_at FROM bookings WHERE booking_id = ?',
        [bookingId]
      )) as any[];

      await conn.commit();
      conn.release();

      const totalAmount = farePerPassenger * passengers.length;

      return NextResponse.json({
        success: true,
        booking_id: bookingId,
        pnr,
        total_amount: totalAmount,
        fare_per_passenger: farePerPassenger,
        passenger_count: passengers.length,
        pending_expires_at: expiryRows[0]?.pending_expires_at,
        message: 'Seats held successfully for 10 minutes. Please complete payment.',
      });
    } catch (dbErr: any) {
      await conn.rollback();
      conn.release();
      console.error('Database transaction error in seat hold:', dbErr);
      return NextResponse.json(
        { error: 'Database transaction failed during seat hold' },
        { status: 500 }
      );
    }
  } catch (error: any) {
    console.error('Seat hold error:', error);
    return NextResponse.json(
      { error: 'Failed to reserve seat hold' },
      { status: 500 }
    );
  }
}
