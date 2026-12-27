import {NextResponse} from 'next/server';
import {failure,sameOrigin,cleanText} from '@/lib/server/db';
import {initialize,verifyOwnPayment,listPayments,fulfil} from '@/lib/server/payments';
export const dynamic='force-dynamic';
export async function GET(req:Request){try{return NextResponse.json({payments:await listPayments(req)});}catch(e){return failure(e);}}
export async function POST(req:Request){try{sameOrigin(req);const body=await req.json();return NextResponse.json(['verify','reconcile'].includes(body.operation)?await verifyOwnPayment(req,cleanText(body.reference,64),body.operation==='reconcile'):await initialize(req,body));}catch(e){return failure(e);}}
export async function PATCH(req:Request){try{sameOrigin(req);return NextResponse.json(await fulfil(req,await req.json()));}catch(e){return failure(e);}}
