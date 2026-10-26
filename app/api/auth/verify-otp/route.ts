import { NextResponse } from 'next/server';
import { authService } from '@/lib/auth/service';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { identifier, code } = body;

    if (!identifier || !code) {
      return NextResponse.json(
        { error: 'Identifier (email/phone) and OTP code are required.' },
        { status: 400 }
      );
    }

    const { user, session } = authService.verifyOtp(identifier, code);

    return NextResponse.json({
      message: 'Email/Account verified successfully! Your account is now active.',
      user,
      session,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'OTP verification failed.' },
      { status: 400 }
    );
  }
}
