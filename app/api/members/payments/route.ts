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

    const payments = memberService.getUserPayments(actor.id);
    const outstandingDues = memberService.getOutstandingDues(actor.id);

    return NextResponse.json({ payments, outstandingDues });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to fetch payment records';
    return NextResponse.json({ error: message }, { status: 500 });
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
    const { campaignId, title, amount, currency, provider, proofNote, isAnonymous } = body;

    if (!title || !amount || !currency || !provider) {
      return NextResponse.json(
        { error: 'Missing required payment fields: title, amount, currency, provider' },
        { status: 400 }
      );
    }

    if (provider === 'paystack' || provider === 'flutterwave') {
      const payment = memberService.initiateOnlinePayment({
        userId: actor.id,
        userName: actor.name,
        userEmail: actor.email,
        campaignId,
        title,
        amount,
        currency,
        provider,
        isAnonymous: !!isAnonymous,
      });
      return NextResponse.json({ payment }, { status: 201 });
    } else if (provider === 'bank_transfer' || provider === 'cash_offline') {
      const payment = memberService.recordOfflinePayment({
        userId: actor.id,
        userName: actor.name,
        userEmail: actor.email,
        campaignId,
        title,
        amount,
        currency,
        provider,
        proofNote: proofNote || 'Bank transfer reference / cash submission',
        isAnonymous: !!isAnonymous,
      });
      return NextResponse.json({ payment }, { status: 201 });
    } else {
      return NextResponse.json({ error: 'Unsupported payment provider' }, { status: 400 });
    }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to initiate payment';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
