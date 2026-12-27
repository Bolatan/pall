import {NextResponse} from 'next/server';
import {failure,sameOrigin} from '@/lib/server/db';
import {listRefunds,requestRefund,reviewRefund} from '@/lib/server/refunds';
export const dynamic='force-dynamic';
export async function GET(req:Request){try{return NextResponse.json({refunds:await listRefunds(req)});}catch(e){return failure(e);}}
export async function POST(req:Request){try{sameOrigin(req);return NextResponse.json(await requestRefund(req,await req.json()));}catch(e){return failure(e);}}
export async function PATCH(req:Request){try{sameOrigin(req);return NextResponse.json(await reviewRefund(req,await req.json()));}catch(e){return failure(e);}}
