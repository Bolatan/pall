import {NextResponse} from 'next/server';
import {failure,HttpError} from '@/lib/server/db';
import {webhook} from '@/lib/server/payments';
export const dynamic='force-dynamic';
export async function POST(req:Request,{params}:{params:{provider:string}}){try{if(params.provider!=='paystack'&&params.provider!=='flutterwave')throw new HttpError(404,'Provider not supported.');return NextResponse.json(await webhook(req,params.provider));}catch(e){return failure(e);}}
