import { NextResponse } from 'next/server';
import { authService } from '@/lib/auth/service';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { token, newPassword } = body;

    if (!token || !newPassword || newPassword.length < 8) {
      return NextResponse.json(
        { error: 'Valid reset token and a new password (min 8 chars) are required.' },
        { status: 400 }
      );
    }

    authService.resetPassword(token, newPassword);

    return NextResponse.json({
      message: 'Password reset successful. You can now log in with your new password.',
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Password reset failed.' },
      { status: 400 }
    );
  }
}
