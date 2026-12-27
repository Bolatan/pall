import {NextResponse} from 'next/server';
import {adminRoles,requireRole,rateLimit} from '@/lib/server/auth';
import {sameOrigin,failure} from '@/lib/server/db';
import {eventDiscoveryStatus,runEventDiscovery} from '@/lib/server/event-discovery';
export const dynamic='force-dynamic';
export const maxDuration=60;
const response=(value:unknown)=>NextResponse.json(value,{headers:{'Cache-Control':'no-store'}});
export async function GET(req:Request){try{await requireRole(req,adminRoles);return response(await eventDiscoveryStatus());}catch(e){return failure(e);}}
export async function POST(req:Request){try{sameOrigin(req);const actor=await requireRole(req,adminRoles);await rateLimit('event-discovery:'+actor.id,3,3600);return response(await runEventDiscovery());}catch(e){return failure(e);}}
