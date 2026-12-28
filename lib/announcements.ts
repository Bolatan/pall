import {traditionalQuarters} from './hub/catalog';

export type BroadcastChannel='email'|'sms';
export type BroadcastChannels={email:boolean;sms:boolean};
export type BroadcastAudience={mode:'all'|'members'|'quarters'|'selected';quarters?:string[];userIds?:string[]};
export type NewsletterEntry={source:'cms'|'hub';id:string;category:string;title:string;excerpt:string;path:string;version:string};
export type Newsletter={id:string;ownerId:string;title:string;intro:string;entries:NewsletterEntry[];status:'draft'|'pending'|'approved'|'rejected'|'archived';revision:number;createdAt:string;updatedAt:string;reviewNote?:string;history?:{at:string;by:string;status:string}[]};
export const newsletterSections=['newsItems','palaceStatements','eventItems','heritageItems','landmarks','quarters','royalLineage','developmentProjects','scholarshipRecords','businesses','tours'] as const;
export const newsletterKinds=['notice','palace-notice','community-event','festival-event','quarter-history','project','vacancy','scholarship','grant'] as const;
export const objectIdPattern=/^[a-f0-9]{24}$/i;
export const audienceOptions=['all','members','quarters','selected'] as const;
export const newsletterMaxEntries=8;

// Invalid stored/user-supplied audiences fail closed; never fall back to everyone.
export function parseAudience(value:unknown):BroadcastAudience|null{
 if(!value||typeof value!=='object'||Array.isArray(value))return null;
 const {mode,quarters,userIds}=value as BroadcastAudience;
 if(mode==='all'||mode==='members')return {mode};
 if(mode==='quarters'&&Array.isArray(quarters)&&quarters.length&&quarters.length<=traditionalQuarters.length&&quarters.every(q=>(traditionalQuarters as readonly string[]).includes(q)))return {mode,quarters:Array.from(new Set(quarters))};
 if(mode==='selected'&&Array.isArray(userIds)&&userIds.length&&userIds.length<=100&&userIds.every(x=>typeof x==='string'&&objectIdPattern.test(x)))return {mode,userIds:Array.from(new Set(userIds.map(x=>x.toLowerCase())))};
 return null;
}
export function parseChannels(value:unknown,newsletter=false):BroadcastChannels|null{
 if(!value||typeof value!=='object')return null;
 const x=value as BroadcastChannels;
 if(typeof x.email!=='boolean'||typeof x.sms!=='boolean'||!x.email&&!x.sms||newsletter&&(!x.email||x.sms))return null;
 return {email:x.email,sms:x.sms};
}
export type AudienceUser={_id:unknown;isActive?:boolean;accountStatus?:string|null;membershipStatus?:string;quarter?:string;email?:string;phone?:string};
export function matchesAudience(user:AudienceUser|null|undefined,audience:BroadcastAudience){
 if(!user||user.isActive!==true||user.accountStatus!=null&&user.accountStatus!=='enabled')return false;
 if(audience.mode==='members')return user.membershipStatus==='APPROVED';
 if(audience.mode==='quarters')return !!user.quarter&&!!audience.quarters?.includes(user.quarter);
 if(audience.mode==='selected')return !!audience.userIds?.includes(String(user._id));
 return audience.mode==='all';
}
export function canReceive(user:AudienceUser|null|undefined,preference:Record<string,unknown>|null|undefined,audience:BroadcastAudience,channel:BroadcastChannel){
 if(!matchesAudience(user,audience)||preference?.[channel]!==true)return false;
 const address=channel==='email'?user!.email:user!.phone;
 return typeof address==='string'&&(channel==='email'?address.length<=254&&/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(address):/^\+[1-9]\d{7,14}$/.test(address));
}
