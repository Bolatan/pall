import {NextResponse} from 'next/server';
import {database,failure,sameOrigin,cleanText,HttpError} from '@/lib/server/db';
import {actorFor,audit} from '@/lib/server/auth';
export const dynamic='force-dynamic';
const managers=['SUPER_ADMIN','PALACE_ADMIN','UNION_OFFICER','CONTENT_EDITOR'];
const defaults=['Arts and crafts','Textiles and fashion','Food and drinks','Agriculture','Beauty and wellness','Technology','Professional services','Tourism and hospitality','Other'];
type Doc={key:string;items:string[]};
async function options(){const col=(await database()).collection<Doc>('hub_options');await col.createIndex({key:1},{unique:true});await col.updateOne({key:'businessCategory'},{$setOnInsert:{items:defaults}},{upsert:true});return col;}
const list=async()=>(await (await options()).findOne({key:'businessCategory'}))!.items;
export async function GET(){try{return NextResponse.json({categories:await list()});}catch(e){return failure(e);}}
export async function POST(request:Request){try{
 sameOrigin(request);const a=await actorFor(request);
 if(!a||!managers.includes(a.role))throw new HttpError(403,'You do not have permission to manage categories.');
 const body=await request.json(),name=cleanText(body.name,60),previous=cleanText(body.previous,60),items=await list();
 if(name.length<2)throw new HttpError(400,'Enter a category name.');
 if(items.some(x=>x!==previous&&x.toLowerCase()===name.toLowerCase()))throw new HttpError(409,'That category already exists.');
 if(previous&&!items.includes(previous))throw new HttpError(404,'Category not found. Refresh and try again.');
 await (await options()).updateOne({key:'businessCategory'},{$set:{items:previous?items.map(x=>x===previous?name:x):[...items,name]}});
 // Keep vendors already registered under the old name in step.
 if(previous)await (await database()).collection('hub_records').updateMany({kind:'vendor','fields.businessCategory':previous},{$set:{'fields.businessCategory':name}});
 await audit(a,'CATEGORY_SAVED','CONTENT','businessCategory',{name,previous});
 return NextResponse.json({categories:await list()});
}catch(e){return failure(e);}}
