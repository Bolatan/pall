import {NextResponse} from 'next/server';
import {storefronts} from '@/lib/server/storefronts';
import {failure} from '@/lib/server/db';
export const dynamic='force-dynamic';
export const runtime='nodejs';
export async function GET(req:Request){try{const id=new URL(req.url).searchParams.get('id')||undefined;return NextResponse.json({stores:await storefronts(id)},{headers:{'Cache-Control':'no-store'}});}catch(e){return failure(e);}}
