import type {Db} from 'mongodb';
export const groqModel=()=>process.env.GROQ_MODEL?.trim()||'openai/gpt-oss-20b';
export const groqConfigured=()=>Boolean(process.env.GROQ_API_KEY?.trim());
export type GroqPurpose='expand'|'grounded'|'general'|'web'|'diagnostic';
export type GroqFailure='not_configured'|'authentication'|'rate_limited'|'timeout'|'network'|'upstream'|'invalid_response';
type Usage = {purpose:GroqPurpose;model:string;startedAt:Date;expiresAt:Date;ok:boolean;reason?:GroqFailure;status?:number;durationMs:number;promptTokens:number;completionTokens:number};
export type GroqResult={ok:true;value:unknown}|{ok:false;reason:GroqFailure};
const count=(v:unknown)=>typeof v==='number'&&Number.isFinite(v)&&v>=0?Math.floor(v):0;
export async function callGroq(db:Db,purpose:GroqPurpose,system:string,context:object,validate:(value:unknown)=>boolean,timeout=10000):Promise<GroqResult>{
 const startedAt=new Date(), model=groqModel(),key=process.env.GROQ_API_KEY?.trim();
 const entry:Usage={purpose,model,startedAt,expiresAt:new Date(startedAt.getTime()+30*86400000),ok:false,durationMs:0,promptTokens:0,completionTokens:0};
 let result:GroqResult={ok:false,reason:'not_configured'};
 try{
  if(!key)return result;
  // The model name is a weights identifier. All calls go to Groq; no OpenAI client or credentials are used.
  const res=await fetch('https://api.groq.com/openai/v1/chat/completions',{
   method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},cache:'no-store',
   body:JSON.stringify({model,reasoning_effort:'low',include_reasoning:false,temperature:0.2,max_completion_tokens:purpose==='expand'||purpose==='diagnostic'?400:1400,response_format:{type:'json_object'},messages:[{role:'system',content:system},{role:'user',content:JSON.stringify(context)}]}),
   signal:AbortSignal.timeout(timeout)
  });
  entry.status=res.status;
  if(!res.ok){result={ok:false,reason:res.status===401||res.status===403?'authentication':res.status===429?'rate_limited':'upstream'};return result;}
  try{
   const data=await res.json();
   entry.promptTokens=count(data?.usage?.prompt_tokens);entry.completionTokens=count(data?.usage?.completion_tokens);
   const content=data?.choices?.[0]?.message?.content;
   const value=typeof content==='string'&&content.length<=15000?JSON.parse(content):null;
   if(!validate(value)){result={ok:false,reason:'invalid_response'};return result;}
   result={ok:true,value};return result;
  }catch{result={ok:false,reason:'invalid_response'};return result;}
 }catch(e){result={ok:false,reason:e instanceof Error&&['TimeoutError','AbortError'].includes(e.name)?'timeout':'network'};return result;}
 finally{
  entry.ok=result.ok;entry.durationMs=Date.now()-startedAt.getTime();if(!result.ok)entry.reason=result.reason;
  // No questions, answers, source text, user identifiers, API key or raw provider errors are persisted.
  try{await db.collection('hub_ai_usage').insertOne(entry);}catch{console.error('AI usage metric could not be recorded');}
 }
}
export async function recordAssistantMode(db:Db,mode:string){
 const now=new Date();
 try{await db.collection('hub_ai_requests').insertOne({mode,startedAt:now,expiresAt:new Date(now.getTime()+30*86400000)});}catch{console.error('AI request metric could not be recorded');}
}
