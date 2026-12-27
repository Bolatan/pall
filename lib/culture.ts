// Cultural features are opt-in editorial fields; never infer family relationships or media.
import {safeMediaUrl} from './cms';
export type CultureRecord=Record<string,any>;
export function culturalMedia(data:CultureRecord){
 return {audio:safeMediaUrl(data.pronunciationAudioUrl||data.audioUrl),documentary:safeMediaUrl(data.documentaryUrl||data.videoUrl),panorama:safeMediaUrl(data.panoramaUrl),tour:safeMediaUrl(data.virtualTourUrl),before:safeMediaUrl(data.beforeImage),after:safeMediaUrl(data.afterImage)};
}
export function lineageForest(rows:CultureRecord[]){
 const byId=new Map(rows.map(r=>[String(r.id),r]));
 const byName=new Map<string,CultureRecord[]>();
 for(const r of rows){const key=String(r.name||'').trim().toLocaleLowerCase();byName.set(key,[...(byName.get(key)||[]),r]);}
 // Use only an explicit named relationship (ambiguous names are not linked).
 const parents=new Map<string,string>();
 for(const r of rows){const id=String(r.id),name=String(r.parentName||'').trim().toLocaleLowerCase(),matches=byName.get(name);if(name&&matches?.length===1&&String(matches[0].id)!==id)parents.set(id,String(matches[0].id));}
 // Broken/cyclic links remain independent entries instead of inventing connections.
 for(const id of Array.from(byId.keys())){const seen=new Set<string>();let p:string|undefined=id;while(p){if(seen.has(p)){for(const x of Array.from(seen))parents.delete(x);break;}seen.add(p);p=parents.get(p);}}
 return {roots:rows.filter(r=>!parents.has(String(r.id))),children:(id:string)=>rows.filter(r=>parents.get(String(r.id))===id),hasRelationships:parents.size>0};
}
export function countdownParts(value:string,now:number){
 const date=/^\d{4}-\d{2}-\d{2}$/.test(value)?Date.parse(value+'T00:00:00+01:00'):Date.parse(value);
 if(!Number.isFinite(date)||date<=now)return null;
 const minutes=Math.floor((date-now)/60000);
 return {days:Math.floor(minutes/1440),hours:Math.floor(minutes/60)%24,minutes:minutes%60};
}
