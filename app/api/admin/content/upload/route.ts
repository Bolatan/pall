import {NextResponse} from 'next/server';
import {adminRoles,requireRole} from '@/lib/server/auth';
import {failure,sameOrigin} from '@/lib/server/db';
import {startUpload,putChunk,finishUpload} from '@/lib/server/media';
export const dynamic='force-dynamic';
export const runtime='nodejs';
export async function POST(req:Request){try{sameOrigin(req);await requireRole(req,adminRoles);return NextResponse.json(await startUpload(req,await req.json(),'cms'));}catch(e){return failure(e);}}
export async function PUT(req:Request){try{sameOrigin(req);await requireRole(req,adminRoles);const p=new URL(req.url).searchParams;return NextResponse.json(await putChunk(req,p.get('id')||'',Number(p.get('index')),'cms'));}catch(e){return failure(e);}}
export async function PATCH(req:Request){try{sameOrigin(req);await requireRole(req,adminRoles);return NextResponse.json(await finishUpload(req,new URL(req.url).searchParams.get('id')||'','cms'));}catch(e){return failure(e);}}
