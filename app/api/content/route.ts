import { NextResponse } from 'next/server';
import { database, failure, sameOrigin, HttpError } from '@/lib/server/db';
import { actorFor } from '@/lib/server/auth';
import { sections, editorRoles } from '@/lib/content';
export const dynamic = 'force-dynamic';
type Doc = { key: string; items: any[]; updatedAt: Date; updatedBy?: string };

export async function GET(request: Request) {
  try {
    const user = await actorFor(request, false);
    const col = (await database()).collection<Doc>('site_content');
    await col.createIndex({ key: 1 }, { unique: true });
    // $setOnInsert never overwrites content an admin has already edited.
    await col.bulkWrite(Object.entries(sections).map(([key, items]) => ({
      updateOne: { filter: { key }, update: { $setOnInsert: { key, items, updatedAt: new Date() } }, upsert: true },
    })));
    const editor = !!user && editorRoles.includes(user.role);
    const visible = (x: any) => editor || (
      !['draft', 'review', 'pending_review', 'rejected', 'archived'].includes(x.status) &&
      (!x.accessLevel || x.accessLevel === 'public' || (!!user && x.accessLevel === 'members')));
    const docs = await col.find().toArray();
    return NextResponse.json({ content: Object.fromEntries(docs.filter(r => sections[r.key]).map(r => [r.key, r.items.filter(visible)])) });
  } catch (e) { return failure(e); }
}

export async function PUT(request: Request) {
  try {
    sameOrigin(request);
    const user = await actorFor(request);
    if (!user || !editorRoles.includes(user.role)) throw new HttpError(403, 'You do not have permission.');
    const { key, items } = await request.json();
    if (!sections[key] || !Array.isArray(items) || items.length > 500 || items.some(x => !x || typeof x !== 'object' || !x.id))
      throw new HttpError(400, 'Invalid content.');
    await (await database()).collection<Doc>('site_content').updateOne(
      { key }, { $set: { items, updatedAt: new Date(), updatedBy: user.id } }, { upsert: true });
    return NextResponse.json({ ok: true });
  } catch (e) { return failure(e); }
}
