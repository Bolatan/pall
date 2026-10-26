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

    const pending = memberService.getPendingOfflinePayments(actor);
    return NextResponse.json({ pendingPayments: pending });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to fetch pending offline payments';
    const status = message.includes('FORBIDDEN') ? 403 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('Authorization');
    const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null;
    const actor = token ? authService.validateAccessToken(token) : undefined;

    if (!actor) {
      return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
    }

    const body = await req.json();
    const { paymentId, status } = body;

    if (!paymentId || !['CONFIRMED', 'FAILED'].includes(status)) {
      return NextResponse.json(
        { error: 'Invalid parameters: paymentId and valid status required' },
        { status: 400 }
      );
    }

    const updated = memberService.approveOfflinePayment(actor, paymentId, status);
    return NextResponse.json({ payment: updated });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to update offline payment status';
    const status = message.includes('FORBIDDEN') ? 403 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
