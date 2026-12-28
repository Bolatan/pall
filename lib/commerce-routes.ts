// Keep the existing MongoDB module/kind identifiers stable. These are presentation routes only.
export const commerceModules=['marketplace','tourism','directories'] as const;
export const commerceKinds=['vendor','product','review','landmark','guide','tour','itinerary','service'] as const;
export const sellerKinds=['product','tour'] as const;
export const linkedCmsKinds:Record<string,string>={products:'product',tours:'tour',businesses:'service',landmarks:'landmark'};
export const isCommerceModule=(id:string)=>commerceModules.some(x=>x===id);
export const publicHubHref=(kind:string,module:string,id:string)=>{
 const q=new URLSearchParams({record:id});
 if(['festival-event','community-event','townhall'].includes(kind))return '/hub/ticketing?'+new URLSearchParams({event:id});
 if(kind==='sponsorship')return '/hub/ticketing?'+new URLSearchParams({tab:'sponsorship',record:id});
 if(kind==='product')return '/marketplace?'+new URLSearchParams({product:id});
 if(module==='marketplace')return '/marketplace?'+q+'#reviews';
 if(module==='tourism')return '/tourism?'+q+'#'+(kind==='landmark'?'landmarks':kind==='guide'?'guides':'tours');
 if(module==='directories')return '/directory?'+q;
 return '/hub/'+encodeURIComponent(module)+'?'+q;
};
export function legacyCommerceHref(module:string,params:Record<string,string|string[]|undefined>={}){
 const query=new URLSearchParams();for(const [key,value] of Object.entries(params)){if(typeof value==='string')query.set(key,value);else if(Array.isArray(value))value.forEach(v=>query.append(key,v));}
 const scope=query.get('scope'),tab=query.get('tab'),kind=query.get('kind');
 let path=module==='tourism'?'/tourism':module==='directories'?'/directory':'/marketplace',anchor='';
 if(scope==='review'){path='/hub/review';query.delete('scope');}
 else if(scope==='mine'||tab==='vendor'||kind==='vendor'||kind==='itinerary'){path='/vendor/dashboard';query.delete('scope');query.set('tab',({product:'products',vendor:'profile',review:'reviews',tour:'tours',guide:'guides',itinerary:'itinerary',service:'directory'} as Record<string,string>)[kind||'']||(module==='directories'?'directory':module==='tourism'?'tours':tab==='vendor'?'profile':'products'));}
 else if(module==='marketplace'&&tab==='admin'){path='/admin/revenue';query.delete('tab');}
 else if(module==='marketplace'&&(tab==='tours'||tab==='landmarks')){path='/tourism';anchor='#'+tab;query.delete('tab');}
 else if(module==='marketplace'&&tab==='directory'){path='/directory';query.delete('tab');}
 else if(module==='tourism'&&['landmarks','guides','tours'].includes(tab||'')){anchor='#'+tab;query.delete('tab');}
 return path+(query.toString()?'?'+query:'')+anchor;
}
export const hideLinkedReference=(row:{liveRecordId?:unknown},visibleIds:ReadonlySet<string>)=>typeof row.liveRecordId==='string'&&visibleIds.has(row.liveRecordId);
