import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { hashPassword, signToken, setAuthCookie } from '@/lib/auth';
import type { UserSession } from '@/types';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { full_name, email, password, phone } = body;

    if (!full_name || !email || !password) {
      return NextResponse.json(
        { error: 'Name, email, and password are required' },
        { status: 400 }
      );
    }

    const emailTrimmed = email.trim().toLowerCase();
    const nameTrimmed = full_name.trim();

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters long' },
        { status: 400 }
      );
    }

    // Check if email already registered
    const existingUsers = (await query(
      'SELECT user_id FROM users WHERE email = ? LIMIT 1',
      [emailTrimmed]
    )) as any[];

    if (existingUsers && existingUsers.length > 0) {
      return NextResponse.json(
        { error: 'An account with this email already exists' },
        { status: 409 }
      );
    }

    const hashedPassword = await hashPassword(password);

    // Public registration always assigns 'USER' role
    const result = (await query(
      'INSERT INTO users (full_name, email, password, phone, role) VALUES (?, ?, ?, ?, ?)',
      [nameTrimmed, emailTrimmed, hashedPassword, phone ? phone.trim() : null, 'USER']
    )) as any;

    const sessionPayload: UserSession = {
      user_id: result.insertId,
      full_name: nameTrimmed,
      email: emailTrimmed,
      role: 'USER',
    };

    const token = signToken(sessionPayload);
    const response = NextResponse.json({
      success: true,
      message: 'Registration successful',
      user: sessionPayload,
    });

    setAuthCookie(response, token);
    return response;
  } catch (error: any) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: 'Registration failed. Please try again later.' },
      { status: 500 }
    );
  }
}
