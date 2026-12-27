import { NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { database, failure, sameOrigin, HttpError } from '@/lib/server/db';
import { actorFor } from '@/lib/server/auth';
import { editorRoles } from '@/lib/content';
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    sameOrigin(request);
    const user = await actorFor(request);
    if (!user || !editorRoles.includes(user.role)) throw new HttpError(403, 'You do not have permission.');
    const file = (await request.formData()).get('file');
    if (!(file instanceof Blob) || file.size > 2 * 1024 * 1024) throw new HttpError(400, 'Choose an image up to 2 MB.');
    const data = Buffer.from(await file.arrayBuffer());
    const hex = data.subarray(0, 12).toString('hex');
    const mime = hex.startsWith('ffd8ff') ? 'image/jpeg' : hex.startsWith('89504e47') ? 'image/png'
      : hex.startsWith('52494646') && hex.endsWith('57454250') ? 'image/webp' : '';
    if (!mime) throw new HttpError(400, 'Only JPG, PNG or WebP images are allowed.');
    const id = randomUUID();
    await (await database()).collection('site_media').insertOne({ id, mime, data, createdBy: user.id, createdAt: new Date() });
    return NextResponse.json({ url: '/api/content/media?id=' + id });
  } catch (e) { return failure(e); }
}

export async function GET(request: Request) {
  try {
    const id = new URL(request.url).searchParams.get('id') || '';
    const doc = await (await database()).collection('site_media').findOne({ id });
    if (!doc) throw new HttpError(404, 'Not found.');
    return new NextResponse(Buffer.from(doc.data.buffer), { headers: { 'Content-Type': doc.mime, 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' } });
  } catch (e) { return failure(e); }
}
