import { NextResponse } from 'next/server';
import { authService } from '@/lib/auth/service';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, phone, password, name, quarter } = body;

    if (!password || password.length < 8) {
      return NextResponse.json(
        { error: 'Password must be at least 8 characters long.' },
        { status: 400 }
      );
    }

    if (!name || name.trim().length === 0) {
      return NextResponse.json(
        { error: 'Full name is required.' },
        { status: 400 }
      );
    }

    const { user, otpCode } = authService.registerUser({
      email,
      phone,
      password,
      name,
      quarter,
    });

    return NextResponse.json({
      message: 'Registration successful! An OTP code has been sent to activate your account.',
      user,
      otpCode, // Returned for dev/demo testing convenience
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Registration failed.' },
      { status: 400 }
    );
  }
}
