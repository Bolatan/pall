import { NextRequest, NextResponse } from 'next/server';
import { authService } from '@/lib/auth/service';
import { memberService } from '@/lib/members/service';

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get('Authorization');
    const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null;
    const actor = token ? authService.validateAccessToken(token) : undefined;

    if (!actor) {
      return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
    }

    const profile = memberService.getProfile(actor.id);
    return NextResponse.json({ profile });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to fetch member profile';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const authHeader = req.headers.get('Authorization');
    const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null;
    const actor = token ? authService.validateAccessToken(token) : undefined;

    if (!actor) {
      return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
    }

    const body = await req.json();
    const updated = memberService.updateProfile(actor.id, body);
    return NextResponse.json({ profile: updated });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to update member profile';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
