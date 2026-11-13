import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { comparePassword, signToken, setAuthCookie } from '@/lib/auth';
import type { UserSession } from '@/types';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    const emailTrimmed = email.trim().toLowerCase();

    const users = (await query(
      'SELECT user_id, full_name, email, password, role FROM users WHERE email = ? LIMIT 1',
      [emailTrimmed]
    )) as any[];

    if (!users || users.length === 0) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    const user = users[0];
    const passwordMatch = await comparePassword(password, user.password);

    if (!passwordMatch) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    const sessionPayload: UserSession = {
      user_id: user.user_id,
      full_name: user.full_name,
      email: user.email,
      role: user.role,
    };

    const token = signToken(sessionPayload);
    const response = NextResponse.json({
      success: true,
      message: 'Logged in successfully',
      user: sessionPayload,
    });

    setAuthCookie(response, token);
    return response;
  } catch (error: any) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Login failed. Please try again later.' },
      { status: 500 }
    );
  }
}
