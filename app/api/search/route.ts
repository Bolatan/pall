import {NextResponse} from 'next/server';
import {publicSiteSearch} from '@/lib/server/site-search';
import {failure} from '@/lib/server/db';
export const dynamic='force-dynamic';
export const runtime='nodejs';
export async function GET(req:Request){
 try{const params=new URL(req.url).searchParams,q=(params.get('q')||'').trim().slice(0,100),limit=Math.max(1,Math.min(40,Number(params.get('limit'))||8));return NextResponse.json({results:q.length>=2?await publicSiteSearch(q,limit):[]},{headers:{'Cache-Control':'no-store'}});}catch(e){return failure(e);}
}
