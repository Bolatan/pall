import {NextResponse} from 'next/server';
import {vendorWorkspace} from '@/lib/server/vendor-workspace';
import {failure} from '@/lib/server/db';
export const dynamic='force-dynamic';
export async function GET(req:Request){try{return NextResponse.json(await vendorWorkspace(req),{headers:{'Cache-Control':'no-store'}});}catch(e){return failure(e);}}
