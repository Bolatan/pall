import {NextResponse} from 'next/server';
import {requireRole,adminRoles,rateLimit} from '@/lib/server/auth';
import {failure,sameOrigin} from '@/lib/server/db';
import {listCms,saveCms,runCmsMaintenance} from '@/lib/server/cms';
export const dynamic='force-dynamic';
export const runtime='nodejs';
export async function GET(req:Request){try{await requireRole(req,adminRoles);return NextResponse.json(await listCms(new URL(req.url).searchParams),{headers:{'Cache-Control':'no-store'}});}catch(e){return failure(e);}}
export async function POST(req:Request){try{sameOrigin(req);const actor=await requireRole(req,adminRoles);await rateLimit('cms:'+actor.id,120,60);const result=await saveCms(actor,await req.json());if(result.item?.status==='published'&&result.item.notifyState==='pending')try{await runCmsMaintenance();}catch{console.error('CMS notification dispatch deferred to maintenance');}return NextResponse.json(result,{headers:{'Cache-Control':'no-store'}});}catch(e){return failure(e);}}
