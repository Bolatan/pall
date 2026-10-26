import { NextResponse } from 'next/server';
import { authService } from '@/lib/auth/service';

function getAuthenticatedUser(request: Request) {
  const authHeader = request.headers.get('Authorization');
  const token = authHeader?.replace('Bearer ', '').trim();
  if (!token) return null;
  return authService.validateAccessToken(token) || null;
}

export async function GET(request: Request) {
  try {
    const actor = getAuthenticatedUser(request);
    if (!actor) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const allowed =
      actor.role === 'UNION_OFFICER' ||
      actor.role === 'PALACE_ADMIN' ||
      actor.role === 'SUPER_ADMIN' ||
      actor.role === 'CONTENT_EDITOR';

    if (!allowed) {
      return NextResponse.json(
        { error: 'FORBIDDEN: Requires Administrative role.' },
        { status: 403 }
      );
    }

    const pending = authService.getPendingMembershipApplications();
    const allUsers = authService.getAllUsers();

    return NextResponse.json({ pending, allUsers });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Error fetching applications' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const actor = getAuthenticatedUser(request);
    if (!actor) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const allowed =
      actor.role === 'UNION_OFFICER' ||
      actor.role === 'PALACE_ADMIN' ||
      actor.role === 'SUPER_ADMIN';

    if (!allowed) {
      return NextResponse.json(
        { error: 'FORBIDDEN: Requires Admin or Officer role.' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { targetUserId, action } = body; // action: 'APPROVED' | 'REJECTED'

    if (!targetUserId || (action !== 'APPROVED' && action !== 'REJECTED')) {
      return NextResponse.json(
        { error: 'targetUserId and action ("APPROVED" | "REJECTED") are required.' },
        { status: 400 }
      );
    }

    const updatedUser = authService.updateMembershipStatus(actor, targetUserId, action);

    return NextResponse.json({
      message: `Membership application successfully ${action.toLowerCase()}.`,
      user: updatedUser,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Membership status update failed' },
      { status: 400 }
    );
  }
}
