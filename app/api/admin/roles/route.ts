import { NextResponse } from 'next/server';
import { authService } from '@/lib/auth/service';
import { UserRole } from '@/lib/auth/types';

function getAuthenticatedUser(request: Request) {
  const authHeader = request.headers.get('Authorization');
  const token = authHeader?.replace('Bearer ', '').trim();
  if (!token) return null;
  return authService.validateAccessToken(token) || null;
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
        { error: 'FORBIDDEN: Requires Admin or Officer privileges.' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { targetUserId, role } = body as { targetUserId: string; role: UserRole };

    if (!targetUserId || !role) {
      return NextResponse.json(
        { error: 'targetUserId and role are required.' },
        { status: 400 }
      );
    }

    const updatedUser = authService.updateUserRole(actor, targetUserId, role);

    return NextResponse.json({
      message: `Role for ${updatedUser.name} successfully updated to ${role}.`,
      user: updatedUser,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Role update failed' },
      { status: 400 }
    );
  }
}
