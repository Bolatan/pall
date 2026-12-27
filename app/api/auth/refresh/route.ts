import { refresh } from '@/lib/server/auth';
import { failure, sameOrigin } from '@/lib/server/db';
export const dynamic = 'force-dynamic';
export async function POST(request: Request) {
  try { sameOrigin(request); return await refresh(request); } catch (error) { return failure(error); }
}
