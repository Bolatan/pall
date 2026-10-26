import { NextRequest, NextResponse } from 'next/server';
import { memberService } from '@/lib/members/service';
import { PaymentProvider } from '@/lib/members/types';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Support simulated or actual Paystack/Flutterwave webhook payload structures
    const transactionRef = body.data?.reference || body.data?.tx_ref || body.transactionRef;
    const provider: PaymentProvider = (body.event?.includes('charge') ? 'paystack' : body.provider) || 'paystack';

    if (!transactionRef) {
      return NextResponse.json(
        { error: 'Invalid webhook event: missing transaction reference' },
        { status: 400 }
      );
    }

    const confirmedPayment = memberService.confirmPaymentWebhook(transactionRef, provider);

    return NextResponse.json({
      status: 'success',
      message: 'Payment confirmed server-side and receipt issued',
      payment: confirmedPayment,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Server-side webhook processing failed';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
