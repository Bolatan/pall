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

    const auditLogs = authService.getAuditLogs(actor);

    return NextResponse.json({ auditLogs });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Error fetching audit logs' },
      { status: 400 }
    );
  }
}
