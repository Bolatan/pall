import {NextResponse} from 'next/server';
import {failure,sameOrigin} from '@/lib/server/db';
import {listSubscriptions,manageSubscription} from '@/lib/server/subscriptions';
export const dynamic='force-dynamic';
export async function GET(req:Request){try{return NextResponse.json({subscriptions:await listSubscriptions(req)});}catch(e){return failure(e);}}
export async function POST(req:Request){try{sameOrigin(req);return NextResponse.json(await manageSubscription(req,await req.json()));}catch(e){return failure(e);}}
