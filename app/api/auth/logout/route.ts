import { NextResponse } from 'next/server';
import { authService } from '@/lib/auth/service';

export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get('Authorization');
    const token = authHeader?.replace('Bearer ', '').trim();

    if (token) {
      authService.logout(token);
    }

    return NextResponse.json({ message: 'Logged out successfully.' });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Logout failed.' },
      { status: 400 }
    );
  }
}
