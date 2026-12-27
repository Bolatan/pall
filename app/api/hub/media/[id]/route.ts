import {failure} from '@/lib/server/db';
import {mediaResponse} from '@/lib/server/media';
export const dynamic='force-dynamic';
export async function GET(req:Request,{params}:{params:{id:string}}){try{return await mediaResponse(req,params.id);}catch(e){return failure(e);}}
