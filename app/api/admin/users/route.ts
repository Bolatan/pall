import {NextResponse} from 'next/server';
import {adminUsers,manageUser} from '@/lib/server/admin-users';
import {failure,sameOrigin} from '@/lib/server/db';
export const dynamic='force-dynamic';
export async function GET(req:Request){try{return NextResponse.json(await adminUsers(req),{headers:{'Cache-Control':'no-store'}});}catch(e){return failure(e);}}
export async function POST(req:Request){try{sameOrigin(req);return NextResponse.json({user:await manageUser(req,await req.json())},{headers:{'Cache-Control':'no-store'}});}catch(e){return failure(e);}}
