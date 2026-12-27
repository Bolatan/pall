import { NextResponse } from 'next/server';
import { actorFor } from '@/lib/server/auth';
import { failure } from '@/lib/server/db';
export const dynamic='force-dynamic';
export async function GET(request:Request){try{return NextResponse.json({user:await actorFor(request)});}catch(e){return failure(e);}}
