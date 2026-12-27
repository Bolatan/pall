import {createHash,randomUUID} from 'node:crypto';
import {database,cleanText,HttpError} from './db';
import {requireRole,audit,rateLimit} from './auth';
import {validatedFields} from './hub';
import {getKind,type HubRecord} from '@/lib/hub/catalog';
type Candidate={key:string;kind:string;title:string;description:string;titleYo:string;descriptionYo:string;fields:Record<string,any>;source:string;warning?:string};
const groups=['newsItems','eventItems','chiefs','heritageItems','vendors','products','tours','businesses','landmarks','campaigns','projects','orders','tourBookings','payments'] as const;
const dbNames:Record<string,string>={newsItems:'posts',chiefs:'chiefs',heritageItems:'heritageitems',products:'products',tours:'tours',businesses:'businesses',campaigns:'levies',projects:'projects',orders:'orders',tourBookings:'bookings',payments:'payments'};
const bi=(v:any,lang='en')=>typeof v==='string'?v:cleanText(v?.[lang],6000);
const dt=(v:any)=>v&&!isNaN(Date.parse(v))?new Date(v).toISOString().slice(0,10):undefined;
const https=(v:any)=>typeof v==='string'&&v.startsWith('https://')?v:undefined;
const sample=(x:any)=>/^(demo|sample|àpẹẹrẹ)[:\s]/i.test(bi(x.title||x.name||x.businessName))||String(x.email||x.payerEmail||x.buyerEmail||'').endsWith('.example');
function convert(group:string,x:any,source:string):Candidate|null{
 if(!x||typeof x!=='object'||sample(x))return null;
 const external=cleanText(String(x._id||x.id||x.slug||x.paymentRef||''),150);if(!external)return null;
 let kind='',title=bi(x.title||x.name||x.businessName||x.tourTitle||x.campaignTitle),description=bi(x.description||x.body||x.bio||x.excerpt),titleYo=bi(x.title,'yo'),descriptionYo=bi(x.description||x.body||x.bio,'yo'),fields:Record<string,any>={},warning='';
 const image=https(x.image);
 switch(group){
 case 'newsItems':case 'eventItems':{if(group==='eventItems'||x.postType==='event'){kind='community-event';fields={date:dt(x.date),location:bi(x.location),capacity:x.capacity,image};}else{kind='notice';fields={severity:x.urgent?'Urgent':'Community',date:dt(x.date)};}break;}
 case 'chiefs':title=bi(x.name);titleYo=bi(x.name,'yo');kind='chief-profile';fields={traditionalTitle:bi(x.title),location:bi(x.quarter),lineage:bi(x.responsibilities),image,consent:true};warning='Verify authority and consent before approving.';break;
 case 'heritageItems':kind='oral-history';description=[description,bi(x.textContent)].filter(Boolean).join('\n');fields={family:bi(x.clan),visibility:['public','members','restricted'].includes(x.access)?x.access:'restricted',consentEvidence:[x.consentStatus,x.consentGiver].filter(Boolean).join('; ')||'Legacy record: verify original consent before approval.',consent:true};if(fields.visibility==='public')fields.media=https(x.audioUrl||x.videoUrl);warning='Reconfirm documented consent; upload private recordings into MongoDB.';break;
 case 'vendors':kind='vendor';title=bi(x.businessName);description='Legacy vendor application; confirm ownership and contact before approval.';fields={location:bi(x.quarter),businessCategory:x.category,contact:[x.email,x.phone].filter(Boolean).join(' / '),verification:'Legacy import; verify registration and identity.'};warning='Imported to administrator, assign account owner before approving vendor.';break;
 case 'products':if(x.currency&&x.currency!=='NGN')return null;kind='product';fields={price:x.price,stock:x.stock,image,consent:true};warning='Verify merchant ownership and available stock before publishing.';break;
 case 'tours':if(x.currency&&x.currency!=='NGN')return null;kind='tour';fields={price:x.pricePerPerson,capacity:x.capacityPerSlot,date:dt(x.availableDates?.[0]),location:bi(x.meetingPoint),image,itinerary:description||bi(x.duration)||'Verify itinerary before publishing.'};warning='Original booking counts not imported; verify date and capacity.';break;
 case 'businesses':kind='service';fields={category:'Business',location:bi(x.address||x.quarter),image,consent:true};warning='Confirm public contact consent and correct directory category.';break;
 case 'landmarks':kind='landmark';fields={location:bi(x.quarter),latitude:x.coordinates?.lat,longitude:x.coordinates?.lng,image,consent:true};break;
 case 'campaigns':if(x.currency&&x.currency!=='NGN')return null;kind='campaign';fields={target:x.targetAmount,endDate:dt(x.deadline)};warning='No legacy raised amounts are counted as payments.';break;
 case 'projects':kind='project';fields={budget:x.budget,progress:x.status==='completed'?100:0,location:bi(x.location),date:dt(x.startDate),image};warning='Spending and project progress require reconciliation.';break;
 case 'orders':case 'tourBookings':case 'payments':kind='legacy-financial';title=title||'Legacy '+group+' '+external;description='Historical record awaiting financial reconciliation; no payment or booking is confirmed by this import.';fields={legacyReference:cleanText(String(x.paymentRef||x.receiptRef||external),180),amount:Number(x.amount??x.totalAmount??x.totalPrice??0),currency:cleanText(x.currency||'NGN',10),category:group==='orders'?'Order':group==='tourBookings'?'Booking':'Payment',evidence:cleanText([x.method,x.status].filter(Boolean).join(' / '),500)};warning='Private historical reference only. Excluded from live balances.';break;
 default:return null;
 }
 const k=getKind(kind);if(!k||!title)return null;
 try{return {key:createHash('sha256').update(group+':'+external).digest('hex'),kind,title:cleanText(title,180),description:cleanText(description||'Legacy record awaiting review.',6000),titleYo:cleanText(titleYo,180),descriptionYo:cleanText(descriptionYo,6000),fields:validatedFields(k,fields),source,warning};}catch{return null;}
}
async function candidates(body:any){const db=await database();const output:Candidate[]=[],stats:Record<string,number>={};let invalid=0;
 if(body.source==='database'){for(const [group,collection] of Object.entries(dbNames)){const rows=await db.collection(collection).find({}).limit(250).toArray();stats[group]=rows.length;for(const x of rows){const c=convert(group,x,'MongoDB '+collection);if(c)output.push(c);else invalid++;}}}
 else if(body.source==='browser'){const raw=body.records;if(!raw||typeof raw!=='object')throw new HttpError(400,'Missing exported legacy data.');for(const group of groups){const rows=Array.isArray(raw[group])?raw[group].slice(0,250):[];stats[group]=rows.length;for(const x of rows){const c=convert(group,x,'Browser '+group);if(c)output.push(c);else invalid++;}}}
 else throw new HttpError(400,'Select a migration source.');
 const prior=await db.collection<HubRecord>('hub_records').find({migrationKey:{$in:output.map(x=>x.key)}} as any,{projection:{migrationKey:1}}).toArray();const used=new Set(prior.map((x:any)=>x.migrationKey));return {candidates:output.filter(x=>!used.has(x.key)),stats,skipped:invalid+output.filter(x=>used.has(x.key)).length};
}
export async function migrate(req:Request,body:any){
 const a=await requireRole(req,['SUPER_ADMIN']);await rateLimit('migration:'+a.id,15,60);const preview=await candidates(body);
 if(body.operation!=='import')return preview;
 if(body.confirm!==true||!Array.isArray(body.keys)||!body.keys.length||body.keys.length>100)throw new HttpError(400,'Select up to 100 items and confirm that each is authorised for migration.');
 const db=await database(),now=new Date().toISOString(),keys=new Set(body.keys);let imported=0,skipped=0;
 for(const c of preview.candidates.filter(c=>keys.has(c.key))){
 const record={id:randomUUID(),kind:c.kind,title:c.title,titleYo:c.titleYo,description:c.description,descriptionYo:c.descriptionYo,fields:c.fields,status:'pending',ownerId:a.id,createdAt:now,updatedAt:now,history:[{status:'pending',at:now,note:'Migrated for verification: '+c.source}],migrationKey:c.key,reviewNote:c.warning||'Review migrated record before publication.'};
 try{await db.collection('hub_records').insertOne(record);imported++;}catch(e:any){if(e.code===11000)skipped++;else throw e;}
 }
 await audit(a,'LEGACY_RECORDS_IMPORTED','ADMIN',undefined,{imported,skipped,source:body.source});return {imported,skipped};
}
