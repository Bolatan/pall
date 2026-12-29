export type SearchResult={id:string;title:string;description:string;category:string;href:string;keywords?:string};
export const normalizeSearch=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
export function rankSearch(items:SearchResult[],query:string,limit=40){
 const phrase=normalizeSearch(query),words=phrase.split(' ').filter(Boolean).slice(0,8);
 if(!phrase||!words.length)return [];
 return items.map(item=>{const title=normalizeSearch(item.title),meta=normalizeSearch(item.category+' '+(item.keywords||'')),desc=normalizeSearch(item.description),all=title+' '+meta+' '+desc;
  if(!words.every(w=>all.includes(w)))return {item,score:0};
  return {item,score:(title===phrase?100:title.startsWith(phrase)?60:title.includes(phrase)?35:0)+words.reduce((n,w)=>n+(title.includes(w)?12:meta.includes(w)?5:1),0)};
 }).filter(r=>r.score>0).sort((a,b)=>b.score-a.score||a.item.title.localeCompare(b.item.title)).slice(0,limit).map(({item:{keywords,...item}})=>item);
}
export const searchPages:SearchResult[]=[
 {id:'page-palace-departments',title:'Palace Departments',description:'Directory of palace departments, heads and supporting staff.',category:'Page',href:'/palace/departments'},
 {"id":"page-agboles","title":"Agboles","description":"Traditional family compounds of Ilé-Ifẹ̀.","category":"Page","href":"/community/agboles"},
 {"id":"page-people","title":"Prominent individuals","description":"People with documented connections to Ilé-Ifẹ̀.","category":"Page","href":"/community/prominent-individuals"},
 {"id":"page-ooni-news","title":"Ooni in the News","description":"News coverage of the Ooni’s public activities.","category":"Page","href":"/palace?tab=ooni-news"},
 {"id":"page-ooni-gallery","title":"Ooni’s Gallery","description":"Royal photos and videos.","category":"Page","href":"/palace?tab=ooni-gallery"},
 {"id":"page-chiefs","title":"Chiefs","description":"Traditional chiefs and offices of Ilé-Ifẹ̀.","category":"Page","href":"/chiefs"},
 {"id":"page-isoro","title":"Isoro Priests","description":"Documented Isoro priestly offices and profiles.","category":"Page","href":"/palace/isoro-priests"},
 {"id":"page-emese","title":"Emese","description":"Traditional palace attendants and roles.","category":"Page","href":"/palace/emese"},
 {id:'page-home',title:'Home',description:'Explore the Ilé-Ifẹ̀ community platform.',category:'Page',href:'/'},
 {id:'page-palace',title:'Palace',description:'Ooni of Ife, royal lineage, traditional quarters, royal audience and palace media.',category:'Page',href:'/palace'},
 {id:'page-community',title:'Community',description:'News, announcements and community activity.',category:'Page',href:'/community'},
 {id:'page-heritage',title:'Heritage archive',description:'Oríkì, stories, proverbs, festivals and cultural heritage.',category:'Page',href:'/heritage'},
 {id:'page-market',title:'Marketplace',description:'Local crafts, products, vendors and secure checkout.',category:'Page',href:'/marketplace'},
 {id:'page-directory',title:'Local business directory',description:'Find local businesses, hotels, restaurants and services.',category:'Page',href:'/directory'},
 {id:'page-tourism',title:'Tourism & heritage',description:'Explore guided tours, landmarks, sacred sites, virtual tours and local guides.',category:'Page',href:'/tourism'},
 {id:'page-events',title:'Events & tickets',description:'Upcoming festivals, event calendar and admission tickets.',category:'Page',href:'/hub/ticketing'},
 {id:'page-map',title:'Explore Ilé-Ifẹ̀ map',description:'Find landmarks, sacred sites and local businesses.',category:'Page',href:'/explore'},
 {id:'page-vendors',title:'Vendor storefronts',description:'Explore local businesses and shop approved vendor products.',category:'Page',href:'/marketplace/vendors'},
 {id:'page-dev',title:'Community development',description:'Development projects, campaigns and scholarships.',category:'Page',href:'/development'},
 {id:'page-content',title:'Published content',description:'Read community articles and verified records.',category:'Page',href:'/content'},
 {id:'page-contact',title:'Contact',description:'Community contact information and palace contact channels.',category:'Page',href:'/contact'},
];
