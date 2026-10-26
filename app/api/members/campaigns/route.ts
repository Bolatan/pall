import { NextRequest, NextResponse } from 'next/server';
import { authService } from '@/lib/auth/service';
import { memberService } from '@/lib/members/service';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (id) {
      const campaign = memberService.getCampaignById(id);
      if (!campaign) {
        return NextResponse.json({ error: 'Campaign not found' }, { status: 404 });
      }
      const donors = memberService.getCampaignDonors(id);
      return NextResponse.json({ campaign, donors });
    }

    const campaigns = memberService.getCampaigns();
    return NextResponse.json({ campaigns });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to fetch campaigns';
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
    const campaign = memberService.createCampaign(actor, body);
    return NextResponse.json({ campaign }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to create campaign';
    const status = message.includes('FORBIDDEN') ? 403 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
