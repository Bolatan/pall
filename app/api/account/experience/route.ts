import {NextResponse} from 'next/server';
import {actorFor,rateLimit} from '@/lib/server/auth';
import {database,failure,sameOrigin,HttpError} from '@/lib/server/db';
import {safeExperienceHref,type SavedPlace} from '@/lib/royal-experience';
export const dynamic='force-dynamic';
type Profile={_id:string;saved:SavedPlace[];recent:SavedPlace[]};
const headers={'Cache-Control':'private, no-store'};
async function profile(request:Request){const actor=await actorFor(request);if(!actor)throw new HttpError(401,'Sign in to manage saved items.');const db=await database();return {id:actor.id,col:db.collection<Profile>('site_experience_profiles')};}
export async function GET(request:Request){try{const {id,col}=await profile(request),row=await col.findOne({_id:id});return NextResponse.json({saved:row?.saved||[],recent:row?.recent||[]},{headers});}catch(e){return failure(e);}}
export async function POST(request:Request){try{
 sameOrigin(request);const {id,col}=await profile(request);await rateLimit('experience:'+id,120,15);const body=await request.json();if(!body||typeof body!=='object'||Array.isArray(body))throw new HttpError(400,'Choose a valid action.');
 if(body.action==='clearHistory'){await col.updateOne({_id:id},{$set:{recent:[]}},{upsert:true});return NextResponse.json({ok:true},{headers});}
 if(!safeExperienceHref(body.href)||!['save','remove','view'].includes(body.action))throw new HttpError(400,'Choose a valid published item.');
 const key=body.action==='view'?'recent':'saved',title=typeof body.title==='string'?body.title.trim().slice(0,180):'',kind=body.kind;
 if(body.action!=='remove'&&(!title||!['article','landmark','event','heritage'].includes(kind)))throw new HttpError(400,'Choose a valid title and type.');
 const remaining={$filter:{input:{$ifNull:['$'+key,[]]},as:'item',cond:{$ne:['$$item.href',{$literal:body.href}]}}};
 const value=body.action==='remove'?remaining:{$slice:[{$concatArrays:[{$literal:[{href:body.href,title,kind,updatedAt:new Date().toISOString()}]},remaining]},key==='recent'?20:100]};
 await col.updateOne({_id:id},[{$set:{[key]:value}}],{upsert:true});
 const row=await col.findOne({_id:id});return NextResponse.json({saved:row?.saved||[],recent:row?.recent||[]},{headers});
}catch(e){return failure(e);}}
