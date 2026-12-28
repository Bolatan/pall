import {createHash,randomUUID} from 'node:crypto';
import {database,HttpError} from './db';
import {defaultBusinessCategories,legacyDirectoryCategoryId,type BusinessCategory} from '@/lib/business-categories';

export async function businessCategories(){
 const db=await database(),col=db.collection<BusinessCategory>('site_business_categories');
 const legacy=await db.collection('hub_options').findOne({key:'businessCategory'});
 const custom=(Array.isArray(legacy?.items)?legacy!.items:[]).filter((name:unknown):name is string=>typeof name==='string'&&name.trim().length>1&&name.length<=100&&!legacyDirectoryCategoryId(name)).map((name:string)=>({id:'legacy-'+createHash('sha256').update(name.trim().toLowerCase()).digest('hex').slice(0,20),name:{en:name.trim(),yo:name.trim()}}));
 const existing=await col.find({},{projection:{id:1,name:1}}).toArray();
 const names=new Set([...defaultBusinessCategories,...existing].map(c=>c.name.en.trim().toLowerCase()));
 const migratedIds=new Set(existing.map(c=>c.id));
 const uniqueCustom=custom.filter(c=>{const name=c.name.en.toLowerCase();if(names.has(name)||migratedIds.has(c.id))return false;names.add(name);return true;});
 const seed=[...defaultBusinessCategories,...uniqueCustom];
 await col.bulkWrite(seed.map(c=>({updateOne:{filter:{_id:c.id as any},update:{$setOnInsert:c},upsert:true}})),{ordered:false});
 return col;
}
export async function listBusinessCategories(){
 const col=await businessCategories();
 return col.find({},{projection:{_id:0}}).sort({'name.en':1}).toArray();
}
export async function saveBusinessCategory(body:any){
 const en=typeof body?.name?.en==='string'?body.name.en.trim():'',yo=typeof body?.name?.yo==='string'?body.name.yo.trim():'';
 if(!en||en.length>100||yo.length>100)throw new HttpError(400,'Enter a category name of up to 100 characters.');
 const col=await businessCategories(),id=typeof body.id==='string'&&body.id?body.id:randomUUID();
 const row={id,name:{en,yo:yo||en}};
 if(await col.findOne({'name.en':en,id:{$ne:id}},{collation:{locale:'en',strength:2}}))throw new HttpError(409,'A category with that name already exists.');
 if(body.id){const r=await col.updateOne({id},{$set:{name:row.name}});if(!r.matchedCount)throw new HttpError(404,'Category not found.');}
 else await col.insertOne({...row,_id:id as any});
 return row;
}

// Validate submitted stable category IDs; old string-only records remain editable.
export async function normaliseListingCategory(kind:string,fields:Record<string,string|number|boolean>,previous?:Record<string,string|number|boolean>){
 if(!['service','vendor'].includes(kind))return;
 const nameKey=kind==='service'?'category':'businessCategory',idKey=kind==='service'?'categoryId':'businessCategoryId';
 const categories=await listBusinessCategories(),name=String(fields[nameKey]||''),id=String(fields[idKey]||'');
 const match=id?categories.find(c=>c.id===id):categories.find(c=>c.name.en.toLowerCase()===name.toLowerCase()||c.id===legacyDirectoryCategoryId(name));
 if(match){fields[idKey]=match.id;fields[nameKey]=id?match.name.en:name||match.name.en;return;}
 if(!id&&previous?.[nameKey]===name)return;
 // Legacy vendor registration accepted free-text category names. Keep those API clients and stored labels compatible.
 if(!id&&kind==='vendor'&&name)return;
 throw new HttpError(400,'Select a valid local business category.');
}
