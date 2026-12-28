import {NextResponse} from 'next/server';
import {failure,sameOrigin,HttpError} from '@/lib/server/db';
import {announcementSettings,manageAnnouncements} from '@/lib/server/announcements';
export const dynamic='force-dynamic';
export const runtime='nodejs';
export const maxDuration=60;
const noStore={headers:{'Cache-Control':'no-store'}};
export async function GET(req:Request){try{return NextResponse.json(await announcementSettings(req),noStore);}catch(e){return failure(e);}}
export async function POST(req:Request){try{sameOrigin(req);if(!/^application\/json(?:;|$)/i.test(req.headers.get('content-type')||''))throw new HttpError(415,'Send a JSON request.');return NextResponse.json(await manageAnnouncements(req,await req.json()),noStore);}catch(e){return failure(e);}}
