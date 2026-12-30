import {NextResponse} from 'next/server';
import {requireRole,cmsEditorRoles,rateLimit} from '@/lib/server/auth';
import {failure,sameOrigin} from '@/lib/server/db';
import {listCms,saveCms,bulkEditCms,runCmsMaintenance} from '@/lib/server/cms';
export const dynamic='force-dynamic';
export const runtime='nodejs';
export async function GET(req:Request){try{const actor=await requireRole(req,cmsEditorRoles);return NextResponse.json(await listCms(new URL(req.url).searchParams,actor),{headers:{'Cache-Control':'no-store'}});}catch(e){return failure(e);}}
export async function POST(req:Request){try{sameOrigin(req);const actor=await requireRole(req,cmsEditorRoles);await rateLimit('cms:'+actor.id,120,60);const body=await req.json();if(body?.operation==='bulk_update'){await rateLimit('cms-bulk:'+actor.id,12,60);const result=await bulkEditCms(actor,body);if(result.notifyPending)try{await runCmsMaintenance();}catch{console.error('CMS notification dispatch deferred to maintenance');}return NextResponse.json(result,{headers:{'Cache-Control':'no-store'}});}const result=await saveCms(actor,body);if(result.item?.status==='published'&&result.item.notifyState==='pending')try{await runCmsMaintenance();}catch{console.error('CMS notification dispatch deferred to maintenance');}return NextResponse.json(result,{headers:{'Cache-Control':'no-store'}});}catch(e){return failure(e);}}
