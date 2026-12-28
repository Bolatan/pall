// Compatibility adapter for older Hub clients. All category management now uses
// site_business_categories; the legacy hub_options list is preserved as seed history.
import {NextResponse} from 'next/server';
import {database,failure,sameOrigin,cleanText,HttpError} from '@/lib/server/db';
import {actorFor,audit} from '@/lib/server/auth';
import {listBusinessCategories,saveBusinessCategory} from '@/lib/server/business-categories';
import {legacyDirectoryCategoryId} from '@/lib/business-categories';
export const dynamic='force-dynamic';
const managers=['SUPER_ADMIN','PALACE_ADMIN','UNION_OFFICER','CONTENT_EDITOR'];
const list=async()=>(await listBusinessCategories()).map(c=>c.name.en);
export async function GET(){try{return NextResponse.json({categories:await list()});}catch(e){return failure(e);}}
export async function POST(request:Request){try{
 sameOrigin(request);const a=await actorFor(request);
 if(!a||!managers.includes(a.role))throw new HttpError(403,'You do not have permission to manage categories.');
 const body=await request.json(),name=cleanText(body.name,60),previous=cleanText(body.previous,60);
 if(name.length<2)throw new HttpError(400,'Enter a category name.');
 const categories=await listBusinessCategories(),old=previous?categories.find(c=>c.name.en===previous||c.id===legacyDirectoryCategoryId(previous)):undefined;
 if(previous&&!old)throw new HttpError(404,'Category not found. Refresh and try again.');
 const saved=await saveBusinessCategory({id:old?.id,name:{en:name,yo:old?.name.yo||name}});
 // Link old string-only listings to the canonical renamed category without changing their history.
 if(previous&&old){const db=await database();for(const [kind,key] of [['vendor','businessCategory'],['service','category']])await db.collection('hub_records').updateMany({kind,['fields.'+key]:previous,['fields.'+key+'Id']:{$in:[null,'']}},{$set:{['fields.'+key+'Id']:saved.id}});}
 await audit(a,'CATEGORY_SAVED','CONTENT','businessCategory',{name,previous});
 return NextResponse.json({categories:await list()});
}catch(e){return failure(e);}}
