import {randomUUID} from 'node:crypto';
import mongoose from 'mongoose';
import {database,cleanText,HttpError} from './db';
import {actorFor,rateLimit,adminRoles} from './auth';
import {canModerate,recordVisible,publishedHubRecord} from './hub';
import {getKind,publishedStorefrontImage,type HubRecord} from '@/lib/hub/catalog';
import type {UserPublic} from '@/lib/auth/types';
import {allowedMime,CHUNK_BYTES,maxSize,attachmentUrl,type Attachment} from '@/lib/hub/media';
type StoredFile=Attachment&{ownerId:string;state:'uploading'|'ready';createdAt:Date;recordId?:string;chunks:number;scope?:'cms'};
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const cleanName=(s:unknown)=>cleanText(s,150).replace(/[\/\\\r\n\u0000-\u001f]/g,'_')||'attachment';
function signature(mime:string,b:Buffer){
 const at=(s:string,i=0)=>b.toString('ascii',i,i+s.length)===s;
 switch(mime){
 case 'image/jpeg':return b[0]===255&&b[1]===216&&b[2]===255;
 case 'image/png':return b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
 case 'image/webp':return at('RIFF')&&at('WEBP',8);
 case 'application/pdf':return at('%PDF-');
 case 'audio/mpeg':return at('ID3')||b[0]===255&&(b[1]&224)===224;
 case 'audio/wav':return at('RIFF')&&at('WAVE',8);
 case 'audio/ogg':return at('OggS');
 case 'audio/mp4':case 'video/mp4':return at('ftyp',4);
 case 'video/webm':return b.subarray(0,4).equals(Buffer.from([26,69,223,163]));
 default:return false;
 }
}
const dataBuffer=(data:any)=>Buffer.isBuffer(data)?data:Buffer.from(data.buffer.subarray(0,data.position??data.buffer.length));
export async function startUpload(req:Request,body:any,scope?:'cms'){
 const a=(await actorFor(req))!,db=await database();await rateLimit('upload:'+a.id,20,60);
 if(scope==='cms'&&![...adminRoles,'NEWS_AUTHOR'].some(role=>a.role===role||a.roles?.some(r=>r===role)))throw new HttpError(403,'Administrator access required.');
 const mime=cleanText(body.mime,60),size=Number(body.size);
 if(scope==='cms'&&!/^(image|audio|video)\//.test(mime))throw new HttpError(400,'Choose an image, audio file or video.');
 if(!allowedMime.includes(mime as any)||!Number.isInteger(size)||size<12||size>maxSize(mime))throw new HttpError(400,'Use a supported image, PDF, audio or video within the stated file-size limit.');
 if(body.consent!==true)throw new HttpError(400,'Confirm you are authorised to store this attachment.');
 const f:StoredFile={id:randomUUID(),name:cleanName(body.name),mime,size,private:body.private!==false,ownerId:a.id,state:'uploading',createdAt:new Date(),chunks:Math.ceil(size/CHUNK_BYTES),...(scope?{scope}:{})};
 // All uploads are inaccessible to others until a record references the file and is approved.
 await db.collection<StoredFile>('hub_media').insertOne(f);return {id:f.id,chunkBytes:CHUNK_BYTES,chunks:f.chunks};
}
export async function putChunk(req:Request,id:string,index:number,scope?:'cms'){
 const a=(await actorFor(req))!,db=await database();
 const f=uuid.test(id)?await db.collection<StoredFile>('hub_media').findOne({id,ownerId:a.id,state:'uploading',scope:scope||{$exists:false}}):null;
 if(!f)throw new HttpError(404,'Upload not found.');
 if(!Number.isInteger(index)||index<0||index>=f.chunks)throw new HttpError(400,'Invalid chunk index.');
 const expected=Math.min(CHUNK_BYTES,f.size-index*CHUNK_BYTES);
 const length=Number(req.headers.get('content-length')||expected);
 if(length!==expected)throw new HttpError(400,'Invalid chunk size.');
 const data=Buffer.from(await req.arrayBuffer());
 if(data.length!==expected||index===0&&!signature(f.mime,data))throw new HttpError(400,'File size or file signature does not match.');
 try{await db.collection('hub_media_chunks').insertOne({fileId:id,index,data:new mongoose.mongo.Binary(data),size:data.length,createdAt:new Date()});}
 catch(e:any){if(e.code!==11000)throw e;const old=await db.collection('hub_media_chunks').findOne({fileId:id,index});if(!old||!dataBuffer(old.data).equals(data))throw new HttpError(409,'A different chunk was already uploaded. Start a new upload.');}
 return {received:index};
}
export async function finishUpload(req:Request,id:string,scope?:'cms'){
 const a=(await actorFor(req))!,db=await database();const f=uuid.test(id)?await db.collection<StoredFile>('hub_media').findOne({id,ownerId:a.id,scope:scope||{$exists:false}}):null;
 if(!f)throw new HttpError(404,'Upload not found.');
 if(f.state!=='ready'){
 const total=await db.collection('hub_media_chunks').aggregate([{$match:{fileId:id}},{$group:{_id:null,count:{$sum:1},size:{$sum:'$size'}}}]).next();
 if(!total||total.count!==f.chunks||total.size!==f.size)throw new HttpError(409,'Upload incomplete.');
 await db.collection('hub_media').updateOne({id,ownerId:a.id,state:'uploading'},{$set:{state:'ready'}});
 }
 return {attachment:{id:f.id,name:f.name,mime:f.mime,size:f.size,private:f.private},url:attachmentUrl(f.id)};
}
export async function prepareAttachments(raw:unknown,actor:UserPublic,recordId:string,existing:Attachment[]=[],session?:any):Promise<Attachment[]>{
 if(raw===undefined)return existing;
 if(!Array.isArray(raw)||raw.length>8)throw new HttpError(400,'Attach up to eight files per record.');
 const db=await database(),out:Attachment[]=[];
 for(const item of raw){const id=cleanText(item?.id,36);if(!uuid.test(id)||out.some(x=>x.id===id))throw new HttpError(400,'Invalid attachment.');
 const f=await db.collection<StoredFile>('hub_media').findOne({id,state:'ready',scope:{$exists:false}},{session});
 if(!f||f.recordId&&f.recordId!==recordId||f.ownerId!==actor.id&&!existing.some(x=>x.id===id))throw new HttpError(403,'Attachment unavailable.');
 if(f.private&&item.private===false)throw new HttpError(400,'A private upload cannot be made public. Upload a new authorised copy.');
 const changed=await db.collection<StoredFile>('hub_media').updateOne({id,$or:[{recordId:{$exists:false}},{recordId}]},{$set:{recordId}},{session});
 if(!changed.matchedCount)throw new HttpError(409,'Attachment is already assigned.');
 out.push({id,name:f.name,mime:f.mime,size:f.size,private:f.private||item.private!==false});
 }
 return out;
}
export async function mediaResponse(req:Request,id:string){
 const db=await database(),a=await actorFor(req,false),f=uuid.test(id)?await db.collection<StoredFile>('hub_media').findOne({id,state:'ready'}):null;
 if(!f)throw new HttpError(404,'File not found.');
 if(f.scope==='cms'){
  const {canReadCms}=await import('./cms');
  const item=f.recordId?.startsWith('cms:')?await db.collection('site_cms_items').findOne({id:f.recordId.slice(4),'media.id':id}):null;
  const isAdmin=!!a&&adminRoles.some(role=>a.role===role||a.roles?.includes(role));
  const ownCmsMedia=!!a&&[...adminRoles,'NEWS_AUTHOR'].some(role=>a.role===role||a.roles?.some(r=>r===role))&&f.ownerId===a.id;
  if(!isAdmin&&!ownCmsMedia&&(!item||!canReadCms(item as any,a)))throw new HttpError(404,'File not found.');
 }else{
 const r=f.recordId?await db.collection<HubRecord>('hub_records').findOne({id:f.recordId,'attachments.id':id}):null;
 const k=r?getKind(r.kind):undefined,attachment=r?.attachments?.find(x=>x.id===id);
 const privileged=!!a&&(a.id===f.ownerId||!!r&&!!k&&(r.ownerId===a.id||canModerate(k,a)));
 if(!privileged&&(!r||!k||!attachment||attachment.private||!(r.kind==='product'?publishedHubRecord(r,null,k):r.kind==='vendor'?publishedStorefrontImage(r)?.id===id:recordVisible(r,a,k))))throw new HttpError(404,'File not found.');
 }
 // Range responses support audio/video under the serverless response size limit.
 const header=req.headers.get('range');let start=0,end=f.size-1;let partial=!!header||f.size>3*CHUNK_BYTES;
 if(header){const m=/^bytes=(\d*)-(\d*)$/.exec(header);if(!m||!m[1]&&!m[2])return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+f.size}});
 if(!m[1]){start=Math.max(0,f.size-Number(m[2]));}else{start=Number(m[1]);if(m[2])end=Math.min(end,Number(m[2]));}}
 if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>=f.size||start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+f.size}});
 end=Math.min(end,start+3*CHUNK_BYTES-1);
 const lo=Math.floor(start/CHUNK_BYTES),hi=Math.floor(end/CHUNK_BYTES);
 const chunks=await db.collection('hub_media_chunks').find({fileId:id,index:{$gte:lo,$lte:hi}}).sort({index:1}).toArray();
 if(chunks.length!==hi-lo+1)throw new HttpError(503,'Attachment content temporarily unavailable.');
 const bytes=Buffer.concat(chunks.map(c=>dataBuffer(c.data))).subarray(start-lo*CHUNK_BYTES,end-lo*CHUNK_BYTES+1);
 const headers:Record<string,string>={'Content-Type':f.mime,'Content-Length':String(bytes.length),'Accept-Ranges':'bytes','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; sandbox",'Content-Disposition':(f.mime==='application/pdf'?'attachment':'inline')+'; filename*=UTF-8\'\''+encodeURIComponent(f.name)};
 if(partial)headers['Content-Range']='bytes '+start+'-'+end+'/'+f.size;
 return new Response(bytes,{status:partial?206:200,headers});
}
export async function expireUploads(){const db=await database();const cutoff=new Date(Date.now()-7*86400000);const abandoned=await db.collection<StoredFile>('hub_media').find({recordId:{$exists:false},createdAt:{$lt:cutoff}}).limit(50).toArray();let removed=0;for(const f of abandoned){const deleted=await db.collection('hub_media').deleteOne({id:f.id,recordId:{$exists:false},createdAt:{$lt:cutoff}});if(deleted.deletedCount){await db.collection('hub_media_chunks').deleteMany({fileId:f.id});removed++;}}return removed;}
