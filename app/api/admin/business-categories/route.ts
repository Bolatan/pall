import {NextResponse} from 'next/server';
import {requireRole,adminRoles,rateLimit} from '@/lib/server/auth';
import {failure,sameOrigin} from '@/lib/server/db';
import {listBusinessCategories,saveBusinessCategory} from '@/lib/server/business-categories';
export const dynamic='force-dynamic';
export const runtime='nodejs';
export async function GET(req:Request){try{await requireRole(req,adminRoles);return NextResponse.json({categories:await listBusinessCategories()});}catch(e){return failure(e);}}
export async function POST(req:Request){try{sameOrigin(req);const actor=await requireRole(req,adminRoles);await rateLimit('business-category:'+actor.id,60,60);return NextResponse.json({category:await saveBusinessCategory(await req.json())});}catch(e){return failure(e);}}
