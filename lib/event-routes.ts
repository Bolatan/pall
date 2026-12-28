export const eventPath='/hub/ticketing';
export const eventKinds=['festival-event','community-event','townhall'] as const;
export const eventTabs=['events','festivals','community','calendar','registrations','sponsorship','my','past'] as const;
export type EventTab=typeof eventTabs[number];
export const eventTab=(value:unknown):EventTab=>eventTabs.includes(value as EventTab)?value as EventTab:'events';
export const eventHref=(id:string)=>eventPath+'?'+new URLSearchParams({event:id});
export function legacyFestivalHref(params:Record<string,string|string[]|undefined>={}){
 const q=new URLSearchParams();
 for(const [key,value] of Object.entries(params)){if(typeof value==='string')q.set(key,value);else if(Array.isArray(value))value.forEach(v=>q.append(key,v));}
 const scope=q.get('scope'),kind=q.get('kind'),tab=q.get('tab');
 if(scope==='review'){q.delete('scope');return '/admin/ticketing?'+q.toString();}
 if(scope==='mine'){q.delete('scope');return '/hub/my'+(q.size?'?'+q.toString():'');}
 if(kind==='sponsorship')q.set('tab','sponsorship');else if(!tab)q.set('tab','events');
 // Keep the legacy record ID; the unified catalogue resolves ticket tiers and sponsorships.
 return eventPath+(q.size?'?'+q.toString():'');
}
