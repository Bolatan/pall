import {NextResponse} from 'next/server';
import {failure} from '@/lib/server/db';
import {actorFor} from '@/lib/server/auth';
import {publicCmsContent} from '@/lib/server/cms';
export const dynamic='force-dynamic';
export async function GET(req:Request){try{
 const actor=await actorFor(req,false);
 return NextResponse.json({content:await publicCmsContent(actor)},{headers:{'Cache-Control':'private, no-store'}});
}catch(e){return failure(e);}}
// Replacing whole sections would bypass revision checks and editorial permissions.
export async function PUT(){return NextResponse.json({error:'Use Website Content Management to save individual records.'},{status:405});}
