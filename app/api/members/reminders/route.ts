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

    const reminderLogs = memberService.getReminderLogs(actor);
    return NextResponse.json({ reminderLogs });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to fetch reminder logs';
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
    const { userId, dueTitle, channel } = body;

    if (!userId || !dueTitle || !['email', 'sms'].includes(channel)) {
      return NextResponse.json(
        { error: 'Missing required parameters: userId, dueTitle, valid channel (email/sms)' },
        { status: 400 }
      );
    }

    const reminder = memberService.sendDuesReminder(actor, { userId, dueTitle, channel });
    return NextResponse.json({ reminder }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to send dues reminder';
    const status = message.includes('FORBIDDEN') ? 403 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
