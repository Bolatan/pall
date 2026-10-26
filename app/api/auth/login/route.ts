import { NextResponse } from 'next/server';
import { authService } from '@/lib/auth/service';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { identifier, password } = body;

    if (!identifier || !password) {
      return NextResponse.json(
        { error: 'Email/Phone and password are required.' },
        { status: 400 }
      );
    }

    const session = authService.login(identifier, password);

    return NextResponse.json({
      message: 'Login successful.',
      session,
    });
  } catch (error: any) {
    const isRateLimited = error.message.includes('Too many failed login attempts') || error.message.includes('temporarily locked');
    const status = isRateLimited ? 429 : 401;

    return NextResponse.json(
      { error: error.message || 'Authentication failed.' },
      { status }
    );
  }
}
