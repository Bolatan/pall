import {parseAudience,parseChannels,type BroadcastAudience,type BroadcastChannels} from '@/lib/announcements';
import {HttpError,cleanText} from './db';
export const requireAudience=(raw:unknown)=>{const audience=parseAudience(raw);if(!audience)throw new HttpError(400,'Select a valid recipient audience. Choose up to 100 individual members or the requested quarters.');return audience;};
export const requireChannels=(raw:unknown,newsletter=false)=>{const channels=parseChannels(raw,newsletter);if(!channels)throw new HttpError(400,newsletter?'Newsletters are sent by email only.':'Select at least one delivery channel.');return channels;};
export function audiencePreferenceFilter(audience:BroadcastAudience,channels:BroadcastChannels,cursor=''){
 const userId:any={$gt:cursor};if(audience.mode==='selected')userId.$in=audience.userIds;
 return {userId,$or:[...(channels.email?[{email:true}]:[]),...(channels.sms?[{sms:true}]:[])]};
}
// Query only activated, opted-in accounts. Project away addresses, hashes and other secrets.
export async function recipientPreview(db:any,audience:BroadcastAudience,channels:BroadcastChannels,q='',page=1,includeRows=true){
 const filter:any={'user.isActive':true,'user.accountStatus':{$in:[null,'enabled']}};
 if(audience.mode==='members')filter['user.membershipStatus']='APPROVED';
 if(audience.mode==='quarters')filter['user.quarter']={$in:audience.quarters};
 const search=cleanText(q,100).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 if(search)filter.$or=[{'user.name':{$regex:search,$options:'i'}},{'user.quarter':{$regex:search,$options:'i'}}];
 const string=(field:string)=>({$convert:{input:field,to:'string',onError:'',onNull:''}});
 const validEmail={$regexMatch:{input:string('$user.email'),regex:/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/}};
 const validPhone={$regexMatch:{input:string('$user.phone'),regex:/^\+[1-9]\d{7,14}$/}};
 const result=await db.collection('hub_preferences').aggregate([
  {$match:audiencePreferenceFilter(audience,channels)},
  {$set:{uid:{$convert:{input:'$userId',to:'objectId',onError:null,onNull:null}}}},
  {$lookup:{from:'users',localField:'uid',foreignField:'_id',as:'user'}},{$unwind:'$user'},{$match:filter},
  {$project:{_id:0,id:'$userId',name:'$user.name',quarter:'$user.quarter',membershipStatus:'$user.membershipStatus',
    email:{$and:[channels.email,{$eq:['$email',true]},validEmail,{$lte:[{$strLenCP:string('$user.email')},254]}]},
    sms:{$and:[channels.sms,{$eq:['$sms',true]},validPhone]}}},
  {$match:{$or:[{email:true},{sms:true}]}},
  {$facet:{totals:[{$group:{_id:null,people:{$sum:1},email:{$sum:{$cond:['$email',1,0]}},sms:{$sum:{$cond:['$sms',1,0]}}}}],rows:includeRows?[{$sort:{name:1,id:1}},{$skip:(page-1)*20},{$limit:20}]:[{$limit:1},{$project:{_id:0,id:1}}]}}
 ]).toArray();
 const total=result[0]?.totals?.[0]||{};
 return {people:total.people||0,email:total.email||0,sms:total.sms||0,rows:includeRows?result[0]?.rows||[]:[],page,pages:Math.max(1,Math.ceil((total.people||0)/20))};
}
