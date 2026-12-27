import {NextResponse} from 'next/server';
import {failure,sameOrigin} from '@/lib/server/db';
import {migrate} from '@/lib/server/migration';
export const dynamic='force-dynamic';
export async function POST(req:Request){try{sameOrigin(req);return NextResponse.json(await migrate(req,await req.json()));}catch(e){return failure(e);}}
