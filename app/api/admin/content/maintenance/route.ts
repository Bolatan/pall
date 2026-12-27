import {NextResponse} from 'next/server';
import {adminRoles,requireRole,rateLimit} from '@/lib/server/auth';
import {failure,sameOrigin} from '@/lib/server/db';
import {runCmsMaintenance} from '@/lib/server/cms';
import {processNotificationQueue} from '@/lib/server/notifications';
export const dynamic='force-dynamic';
export const runtime='nodejs';
export const maxDuration=60;
export async function POST(req:Request){try{
 sameOrigin(req);const actor=await requireRole(req,adminRoles);await rateLimit('cms-maintenance:'+actor.id,10,60);
 const result=await runCmsMaintenance();const delivery=await processNotificationQueue(12);
 return NextResponse.json({...result,delivery},{headers:{'Cache-Control':'no-store'}});
}catch(e){return failure(e);}}
