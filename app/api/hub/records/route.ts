import { NextResponse } from 'next/server';
import { getRecords,createRecord,updateRecord } from '@/lib/server/hub';
import { failure,sameOrigin } from '@/lib/server/db';
export const dynamic='force-dynamic';
export async function GET(request:Request){try{return NextResponse.json({records:await getRecords(request)});}catch(e){return failure(e);}}
export async function POST(request:Request){try{sameOrigin(request);return NextResponse.json({record:await createRecord(request,await request.json())},{status:201});}catch(e){return failure(e);}}
export async function PATCH(request:Request){try{sameOrigin(request);return NextResponse.json(await updateRecord(request,await request.json()));}catch(e){return failure(e);}}
