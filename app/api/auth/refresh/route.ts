import { NextResponse } from 'next/server';
import { authService } from '@/lib/auth/service';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { refreshToken } = body;

    if (!refreshToken) {
      return NextResponse.json(
        { error: 'Refresh token is required.' },
        { status: 400 }
      );
    }

    const session = authService.refreshSession(refreshToken);

    return NextResponse.json({
      message: 'Token refreshed successfully.',
      session,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Token refresh failed.' },
      { status: 401 }
    );
  }
}
