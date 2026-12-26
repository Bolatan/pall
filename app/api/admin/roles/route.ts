import { NextResponse } from 'next/server';
import { changeRole } from '@/lib/server/auth';
import { failure,sameOrigin } from '@/lib/server/db';
export const dynamic='force-dynamic';
export async function POST(request:Request){try{sameOrigin(request);return NextResponse.json({user:await changeRole(request,await request.json())});}catch(e){return failure(e);}}
