import { NextResponse } from 'next/server';
import { authService } from '@/lib/auth/service';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { identifier } = body;

    if (!identifier) {
      return NextResponse.json(
        { error: 'Email or phone number is required.' },
        { status: 400 }
      );
    }

    const { resetToken } = authService.requestPasswordReset(identifier);

    return NextResponse.json({
      message: 'Password reset instructions sent.',
      resetToken, // Returned for dev/demo testing convenience
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to process password reset request.' },
      { status: 400 }
    );
  }
}
