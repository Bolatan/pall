import {NextResponse} from 'next/server';
import {failure,sameOrigin} from '@/lib/server/db';
import {revenueView,revenueAction} from '@/lib/server/revenue';
export const dynamic='force-dynamic';
export async function GET(r:Request){try{return NextResponse.json(await revenueView(r));}catch(e){return failure(e);}}
export async function POST(r:Request){try{sameOrigin(r);return NextResponse.json(await revenueAction(r,await r.json()));}catch(e){return failure(e);}}
