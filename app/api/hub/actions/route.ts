import { NextResponse } from 'next/server';
import { getActions,createAction,reviewAction } from '@/lib/server/hub';
import { failure,sameOrigin } from '@/lib/server/db';
export const dynamic='force-dynamic';
export async function GET(request:Request){try{return NextResponse.json({actions:await getActions(request)});}catch(e){return failure(e);}}
export async function POST(request:Request){try{sameOrigin(request);return NextResponse.json(await createAction(request,await request.json()),{status:201});}catch(e){return failure(e);}}
export async function PATCH(request:Request){try{sameOrigin(request);return NextResponse.json(await reviewAction(request,await request.json()));}catch(e){return failure(e);}}
