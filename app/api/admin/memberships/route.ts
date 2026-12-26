import { NextResponse } from 'next/server';
import { listMembers, changeMember } from '@/lib/server/auth';
import { failure,sameOrigin } from '@/lib/server/db';
export const dynamic='force-dynamic';
export async function GET(request:Request){try{return NextResponse.json(await listMembers(request));}catch(e){return failure(e);}}
export async function POST(request:Request){try{sameOrigin(request);return NextResponse.json({user:await changeMember(request,await request.json())});}catch(e){return failure(e);}}
