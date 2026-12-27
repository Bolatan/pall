import { NextResponse } from 'next/server';
import { requireRole,adminRoles } from '@/lib/server/auth';
import { database,failure } from '@/lib/server/db';
export const dynamic='force-dynamic';
export async function GET(request:Request){try{await requireRole(request,adminRoles);const db=await database();const auditLogs=await db.collection('hub_audit_logs').find({}, {projection:{_id:0}}).sort({timestamp:-1}).limit(1000).toArray();return NextResponse.json({auditLogs});}catch(e){return failure(e);}}
