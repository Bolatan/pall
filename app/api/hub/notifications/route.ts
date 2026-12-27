import {NextResponse} from 'next/server';
import {failure,sameOrigin} from '@/lib/server/db';
import {notificationSettings,changeNotifications} from '@/lib/server/broadcasts';
export const dynamic='force-dynamic';
export async function GET(req:Request){try{return NextResponse.json(await notificationSettings(req));}catch(e){return failure(e);}}
export async function POST(req:Request){try{sameOrigin(req);return NextResponse.json(await changeNotifications(req,await req.json()));}catch(e){return failure(e);}}
