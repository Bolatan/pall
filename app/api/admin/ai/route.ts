import {NextResponse} from 'next/server';
import {database,failure,sameOrigin} from '@/lib/server/db';
import {adminRoles,requireRole,rateLimit} from '@/lib/server/auth';
import {callGroq,groqConfigured,groqModel} from '@/lib/server/groq-assistant';
import {publicSourceFilter} from '@/lib/server/community-assistant';
import {applicationSourceFilter,publicPageSources} from '@/lib/server/application-knowledge';
import {webSearchConfigured,webSearchDailyLimit,webSearchProviders} from '@/lib/server/google-search';
export const dynamic='force-dynamic';
export const runtime='nodejs';
export const maxDuration=20;
const noCache={'Cache-Control':'no-store'};
export async function GET(req:Request){try{
 await requireRole(req,adminRoles);
 const db=await database();
 const since=new Date(Date.now()-7*86400000);
 const usage=db.collection('hub_ai_usage'),requests=db.collection('hub_ai_requests');
 const [counts,modes,metrics,purposes,recent,last,cmsCounts,webMetrics,webProviders]=await Promise.all([
  db.collection('hub_records').aggregate([{$match:publicSourceFilter},{$group:{_id:'$kind',count:{$sum:1}}},{$sort:{count:-1}}]).toArray(),
  requests.aggregate([{$match:{startedAt:{$gte:since}}},{$group:{_id:'$mode',count:{$sum:1}}}]).toArray(),
  usage.aggregate([{$match:{startedAt:{$gte:since}}},{$group:{_id:null,calls:{$sum:1},success:{$sum:{$cond:['$ok',1,0]}},failures:{$sum:{$cond:['$ok',0,1]}},promptTokens:{$sum:'$promptTokens'},completionTokens:{$sum:'$completionTokens'},avgLatencyMs:{$avg:'$durationMs'}}}]).toArray(),
  usage.aggregate([{$match:{startedAt:{$gte:since}}},{$group:{_id:'$purpose',count:{$sum:1}}}]).toArray(),
  usage.find({ok:false,startedAt:{$gte:since}},{projection:{_id:0,purpose:1,startedAt:1,reason:1,status:1,durationMs:1}}).sort({startedAt:-1}).limit(15).toArray(),
  usage.findOne({},{sort:{startedAt:-1},projection:{_id:0,startedAt:1,ok:1,purpose:1,reason:1,status:1,durationMs:1}}),
  db.collection('site_cms_items').aggregate([{$match:applicationSourceFilter},{$group:{_id:'$section',count:{$sum:1}}},{$sort:{count:-1}}]).toArray(),
  db.collection('hub_ai_web_usage').aggregate([{$match:{startedAt:{$gte:since}}},{$group:{_id:null,calls:{$sum:1},success:{$sum:{$cond:['$ok',1,0]}},failures:{$sum:{$cond:['$ok',0,1]}}}}]).toArray(),
  db.collection('hub_ai_web_usage').aggregate([{$match:{startedAt:{$gte:since}}},{$group:{_id:{$ifNull:['$provider','serper']},calls:{$sum:1},success:{$sum:{$cond:['$ok',1,0]}},failures:{$sum:{$cond:['$ok',0,1]}}}},{$sort:{_id:1}}]).toArray()
 ]);
 return NextResponse.json({provider:'Groq',model:groqModel(),configured:groqConfigured(),windowDays:7,retentionDays:30,counts,cmsCounts,publicPages:publicPageSources('en').length,webSearch:{configured:webSearchConfigured(),providers:webSearchProviders(),dailyLimit:webSearchDailyLimit(),providerMetrics:webProviders,metrics:webMetrics[0]||{calls:0,success:0,failures:0}},modes,metrics:metrics[0]||{calls:0,success:0,failures:0,promptTokens:0,completionTokens:0,avgLatencyMs:0},purposes,recent,last},{headers:noCache});
}catch(e){return failure(e);}}
export async function POST(req:Request){try{
 sameOrigin(req);
 const actor=await requireRole(req,adminRoles);
 await rateLimit('ai-diagnostic:'+actor.id,5,15);
 const db=await database(),start=Date.now();
 const test=await callGroq(db,'diagnostic','Connection diagnostic: return only JSON {"connected":true}. Do not include any other text.',{diagnostic:true},value=>!!value&&typeof value==='object'&&(value as {connected?:unknown}).connected===true);
 return NextResponse.json({connected:test.ok,reason:test.ok?undefined:test.reason,durationMs:Date.now()-start,provider:'Groq',model:groqModel()},{headers:noCache});
}catch(e){return failure(e);}}
