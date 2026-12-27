/** Shared assistant response contract and deterministic search policy. */
export type AiMode = 'ai'|'application'|'general'|'web'|'web_search'|'search'|'unverified'|'unavailable';
export type AiSource = {id:string;kind:string;origin?:'hub'|'application'|'web';title:string;description:string;url:string;details:Record<string,string|number|boolean>};
export type AiResponse = {answer:string;mode:AiMode;sources:AiSource[]};
export type AiHistory = {question:string;answer:string};
export type AiLanguage = 'en'|'yo';

export const normalize=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const stop=new Set('a an the of in on at for to is are was were be been it its that this those these what which who how when where why can could would should do does did has have had about tell me us please and or with from by my our their your will there any some more information details know find get give show need want ile ife community platform ni ti si ati fun pe wo kini tani bawo nigbawo nibo se mo mi naa'.split(' '));
export function tokens(s:string){return Array.from(new Set(normalize(s).split(' ').filter(w=>w.length>2&&!stop.has(w)))).slice(0,24);}
const concepts=[
 ['festival','festivals','celebration','olojo','ajahoyo','ajoyo','odun','carnival','ceremony'],
 ['palace','aafin','royal','monarch','ooni','king','traditional'],
 ['history','heritage','culture','historical','itan','origins','ancestry','isese'],
 ['landmark','landmarks','shrine','museum','tourism','sightseeing','attraction','artefact','orisa','irinajo'],
 ['job','jobs','work','vacancy','vacancies','employment','apprenticeship','ise'],
 ['hotel','hotels','accommodation','lodging','guesthouse','guest','resort'],
 ['business','market','marketplace','vendor','merchant','commerce','shopping','oja'],
 ['announcement','announcements','bulletin','notice','notices','update','ikede'],
 ['event','events','programme','program','schedule','calendar','tickets','ticket','isele'],
 ['scholarship','scholarships','education','training','study','eko'],
 ['donation','fundraising','campaign','contribution','donate','ebun']
];
export function related(words:string[]){return Array.from(new Set(concepts.filter(g=>g.some(x=>words.includes(x))).flat().filter(x=>!words.includes(x)))).slice(0,28);}
export function sanitizeHistory(value:unknown):AiHistory[]{
 if(!Array.isArray(value))return [];
 return value.slice(-4).flatMap(x=>x&&typeof x.question==='string'&&typeof x.answer==='string'&&x.question.trim()?[{question:x.question.trim().slice(0,500),answer:x.answer.trim().slice(0,1500)}]:[]);
}
export function searchQuestion(question:string,history:AiHistory[]){
 const q=normalize(question);
 const followup=/^(and|also|what about|how about|tell me more|what else|when|where|how much|how many|is it|was it|can i|does it|do they|what is its|nigbawo|nibo|bawo)\b/.test(q)&&tokens(question).length<=3
   || /\b(it|its|they|them|that one|that event|this event|there|naa)\b/.test(q)&&tokens(question).length<=4;
 if(!followup||!history.length)return question;
 // Only previous user questions help retrieve records; assistant claims are never evidence.
 const last=history[history.length-1].question;
 const previous=tokens(last).length<=2&&history.length>1?history.slice(-2).map(h=>h.question).join(' '):last;
 return previous+' '+question;
}
export function officialQuestion(question:string){
 const q=normalize(question);
 const historic=/\b(when was|when did|in history|historical|history of|origin of|founding of|itan|ancient)\b/.test(q);
 const live=/\b(current|currently|latest|today|tomorrow|tonight|upcoming|next|this year|this week|this month|now|202[6-9]|20[3-9][0-9]|lowolowo|lowo|oni|ola|ose yii|odun yii)\b/.test(q);
 const sensitive=/\b(official|announcement|announcements|bulletin|notice|notices|appointment|appointments|audience|contact|contacts|phone|telephone|email|whatsapp|address|opening hours|ticket|tickets|fee|fees|price|prices|cost|costs|booking|book|deadline|availability|available|registration|register|payment|payments|levy|dues|emergency|alert|approved|verified|schedule|timetable|programme|program|when is|when will|how much|who is the|who is ooni|who is king|where is the palace|owo|tiketi|ikede|nigbawo|nomba|adiresi)\b/.test(q);
 return live||sensitive||(!historic&&(/\b(date|dates|time|times|when|officeholder|office holder)\b/.test(q)||/\b(ooni|king|monarch|chief|palace|aafin)\b/.test(q)&&/\b(name|names|office|secretary|ruler|leader|visit|meet|meeting|directions)\b/.test(q)));
}
export const publicDetailKeys=['date','endDate','location','period','traditionalTitle','category','price','ticketCategory','programme','source','organisation','employer','requirements','country','city','languages','itinerary','durationDays','benefits','severity','progress','budget','target','capacity'] as const;
const distanceOne=(a:string,b:string)=>{
 if(Math.abs(a.length-b.length)>1)return false;
 if(a.length===b.length){let diff=0;for(let i=0;i<a.length;i++)if(a[i]!==b[i]&&++diff>1)return false;return true;}
 const [short,long]=a.length<b.length?[a,b]:[b,a];let i=0,j=0,diff=0;
 while(i<short.length&&j<long.length){if(short[i]===long[j]){i++;j++;}else{if(++diff>1)return false;j++;}}return true;
};
export function rankSources(sources:AiSource[],query:string,expanded:string[]=[],official=false){
 const original=tokens(query),synonyms=related(original),semantic=expanded.filter(w=>!original.includes(w)&&!synonyms.includes(w));
 if(!original.length&&!semantic.length)return [];
 return sources.map(source=>{
  const titleWords=tokens(source.title), bodyWords=tokens(source.description+' '+Object.values(source.details).join(' '));
  const title=normalize(source.title), body=normalize(source.description+' '+Object.values(source.details).join(' '));
  const exact=(w:string,s:string)=>(' '+s+' ').includes(' '+w+' ');
  let direct=0,score=0,titleMatches=0;
  for(const w of original){
   if(exact(w,title)){direct++;score+=7;titleMatches++;}
   else if(exact(w,body)){direct++;score+=3;}
   else if(w.length>=5&&titleWords.some(t=>distanceOne(w,t))){direct++;score+=4;titleMatches++;}
   else if(w.length>=5&&bodyWords.some(t=>distanceOne(w,t))){direct++;score+=1.5;}
  }
  const semanticMatches=semantic.filter(w=>exact(w,title)||exact(w,body)).length;
  score+=synonyms.reduce((n,w)=>n+(exact(w,title)?1.5:exact(w,body)?0.5:0),0);
  score+=semantic.reduce((n,w)=>n+(exact(w,title)?2.5:exact(w,body)?1.5:0),0);
  // Require original-topic evidence for official answers. Generic semantic guesses cannot establish an official fact.
  const eligible=official?direct>0:direct>0||semanticMatches>=2;
  if(titleMatches>=2)score+=4;
  return {source,score:eligible?score:0,direct};
 }).filter(x=>x.score>=3).sort((a,b)=>b.score-a.score||b.direct-a.direct||a.source.id.localeCompare(b.source.id)).slice(0,5);
}
export const modeLabel:Record<AiMode,string>={
 ai:'AI answer from approved community records',application:'Answer from published application content',general:'General Groq knowledge — not community-verified',web:'Answer from Google Search results — external sources',web_search:'Google Search results — answer not confirmed',search:'Published application and community records',unverified:'Official information not independently confirmed',unavailable:'Assistant temporarily unavailable'
};
