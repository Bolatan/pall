import {NextResponse} from 'next/server';
import {failure,sameOrigin,cleanText} from '@/lib/server/db';
import {startUpload,putChunk,finishUpload} from '@/lib/server/media';
export const dynamic='force-dynamic';
export async function POST(req:Request){try{sameOrigin(req);const body=await req.json();return NextResponse.json(body.operation==='finish'?await finishUpload(req,cleanText(body.id,36)):await startUpload(req,body));}catch(e){return failure(e);}}
export async function PUT(req:Request){try{sameOrigin(req);const q=new URL(req.url).searchParams;return NextResponse.json(await putChunk(req,q.get('id')||'',Number(q.get('index'))));}catch(e){return failure(e);}}
