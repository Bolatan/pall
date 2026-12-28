import {NextResponse} from 'next/server';
import {actorFor} from '@/lib/server/auth';
import {failure,sameOrigin} from '@/lib/server/db';
import {approvalInbox,readApprovalAlerts} from '@/lib/server/approval-alerts';
export const dynamic='force-dynamic';
const headers={'Cache-Control':'no-store'};
export async function GET(req:Request){try{return NextResponse.json(await approvalInbox((await actorFor(req))!),{headers});}catch(e){return failure(e);}}
export async function PATCH(req:Request){try{sameOrigin(req);return NextResponse.json(await readApprovalAlerts((await actorFor(req))!,await req.json()),{headers});}catch(e){return failure(e);}}
