import {randomUUID} from 'node:crypto';
import {database,HttpError} from './db';
import {defaultBusinessCategories,type BusinessCategory} from '@/lib/business-categories';

export async function businessCategories(){
 const db=await database(),col=db.collection<BusinessCategory>('site_business_categories');
 await col.bulkWrite(defaultBusinessCategories.map(c=>({updateOne:{filter:{_id:c.id as any},update:{$setOnInsert:c},upsert:true}})),{ordered:false});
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
