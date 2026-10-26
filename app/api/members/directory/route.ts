import { NextRequest, NextResponse } from 'next/server';
import { memberService } from '@/lib/members/service';
import { LocationType } from '@/lib/members/types';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || undefined;
    const quarter = searchParams.get('quarter') || undefined;
    const location = (searchParams.get('location') as LocationType) || undefined;

    const directory = memberService.getMemberDirectory(search, quarter, location);
    return NextResponse.json({ directory });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to fetch member directory';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
