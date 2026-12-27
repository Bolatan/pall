import {NextResponse} from 'next/server';
import {failure,HttpError,sameOrigin} from '@/lib/server/db';
import {sendTestEmail,testEmailSettings} from '@/lib/server/test-email';
export const dynamic='force-dynamic';
export const runtime='nodejs';
export const maxDuration=60;
const noStore={headers:{'Cache-Control':'no-store'}};
export async function GET(req:Request){try{return NextResponse.json(await testEmailSettings(req),noStore);}catch(e){return failure(e);}}
export async function POST(req:Request){try{
 sameOrigin(req);
 if(!/^application\/json(?:;|$)/i.test(req.headers.get('content-type')||''))throw new HttpError(415,'Send a JSON request.');
 return NextResponse.json(await sendTestEmail(req,await req.json()),noStore);
}catch(e){return failure(e);}}
