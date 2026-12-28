export type BusinessCategory={id:string;name:{en:string;yo:string}};
export const defaultBusinessCategories:BusinessCategory[]=[
 {id:'hospitality',name:{en:'Hotels & hospitality',yo:'Ilé ìtura'}},
 {id:'food',name:{en:'Restaurants & food',yo:'Oúnjẹ'}},
 {id:'retail',name:{en:'Retail & markets',yo:'Ọjà'}},
 {id:'crafts',name:{en:'Arts & crafts',yo:'Iṣẹ́ ọnà'}},
 {id:'healthcare',name:{en:'Healthcare & pharmacy',yo:'Ìlera'}},
 {id:'education',name:{en:'Education & training',yo:'Ẹ̀kọ́'}},
 {id:'transport',name:{en:'Transport & logistics',yo:'Ìrìnàjò'}},
 {id:'technology',name:{en:'Technology & communications',yo:'Ìmọ̀ ẹ̀rọ'}},
 {id:'professional',name:{en:'Professional services',yo:'Iṣẹ́ amọ̀ja'}},
 {id:'other',name:{en:'Other local services',yo:'Iṣẹ́ agbègbè mìíràn'}},
];
// Map old service categories to the shared business directory taxonomy without
// overwriting original labels or inventing categories for unverified records.
export function legacyDirectoryCategoryId(label:string){
 const known:Record<string,string>={'hospital':'healthcare','clinic':'healthcare','pharmacy':'healthcare','school':'education','university':'education','vocational training':'education','hotel':'hospitality','guest house':'hospitality','restaurant':'food','transport':'transport','business':'other','crafts':'crafts','arts and crafts':'crafts','textiles and fashion':'crafts','food and drinks':'food','tourism and hospitality':'hospitality','professional services':'professional','technology':'technology','other':'other','services':'other','retail':'retail','tours':'hospitality','textiles':'crafts','sculpture':'crafts'};
 const normalized=label.toLowerCase().trim();
 return defaultBusinessCategories.find(c=>c.name.en.toLowerCase()===normalized)?.id||known[normalized]||'';
}
