import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { query } from '@/lib/db';

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ authenticated: false, user: null });
    }

    // Refresh user profile details
    const users = (await query(
      'SELECT user_id, full_name, email, phone, role, created_at FROM users WHERE user_id = ? LIMIT 1',
      [session.user_id]
    )) as any[];

    if (!users || users.length === 0) {
      return NextResponse.json({ authenticated: false, user: null });
    }

    return NextResponse.json({
      authenticated: true,
      user: users[0],
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to retrieve session' },
      { status: 500 }
    );
  }
}
