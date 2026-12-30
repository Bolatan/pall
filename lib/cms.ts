// CMS metadata is separate from domain fields such as campaign/project status.
export const cmsStatuses=['draft','pending_review','scheduled','published','archived'] as const;
export type CmsStatus=typeof cmsStatuses[number];
export type CmsMedia={id:string;name:string;mime:string;size:number;url:string};
export type CmsHistory={at:string;by:string;name:string;action:string;status:CmsStatus};
export type CmsItem={id:string;section:string;data:Record<string,any>;status:CmsStatus;slug:string;seoTitle:string;seoDescription:string;featured:boolean;sample:boolean;richText:Record<string,string>;media:CmsMedia[];createdAt:string;updatedAt:string;authorName:string;authorId:string;revision:number;history:CmsHistory[];scheduledAt?:string;publishedAt?:string;notify:boolean;publication?:string;notifyCursor?:string;notifyState?:'pending'|'queued';deleted?:boolean;internal?:boolean;interview?:boolean};
export const sectionLabels:Record<string,string>={palaceDepartments:'Palace Departments',isoroPriests:'Isoro Priests',emese:'Emese',agboles:'Agboles (family compounds)',prominentPeople:'Prominent individuals',ooniNews:'Ooni in the News',ooniGallery:'Ooni’s Gallery',newsItems:'News & announcements',eventItems:'Events & festivals',chiefs:'Chiefs',palaceStatements:'Palace statements',heritageItems:'Heritage',royalLineage:'Royal lineage',quarters:'Traditional quarters',galleryItems:'Gallery',campaigns:'Campaigns',developmentProjects:'Development projects',scholarshipRecords:'Scholarships',products:'Marketplace products',tours:'Tours',businesses:'Local businesses',landmarks:'Sacred landmarks',vendors:'Vendors'};
export const sectionRoutes:Record<string,string>={palaceDepartments:'/palace/departments',isoroPriests:'/palace/isoro-priests',emese:'/palace/emese',agboles:'/community/agboles',prominentPeople:'/community/prominent-individuals',ooniNews:'/palace?tab=ooni-news',ooniGallery:'/palace?tab=ooni-gallery',newsItems:'/community',eventItems:'/hub/ticketing',chiefs:'/chiefs',palaceStatements:'/palace?tab=announcements',heritageItems:'/heritage',royalLineage:'/palace?tab=lineage',quarters:'/palace?tab=quarters',galleryItems:'/palace?tab=gallery',campaigns:'/development',developmentProjects:'/development',scholarshipRecords:'/development',products:'/marketplace',tours:'/tourism',businesses:'/directory',landmarks:'/tourism#landmarks',vendors:'/marketplace/vendors'};
export const ROYAL_HONORIFIC='Arole Odua; Olofin Adimula';
export const normalizeRoyalHonorific=(value:string)=>value.replace(/\bHis\s+Imperial\s+Majesty\b/gi,ROYAL_HONORIFIC);
// Apply the title only to editorial text, leaving record identities, URLs,
// status, dates and other machine-readable values untouched.
const editorialFields=new Set(['title','name','traditionalTitle','excerpt','description','body','bio','note','textContent','responsibilities','head','supportingStaff','issuedBy','author','organizer','programme','imageCaption','alt','sourceLabel','additionalSourceLabel','imageCredit','referenceNote','admissionNote','visitNote','impact','parentName','chief','landmark','contributor','guideName','businessName','vendorName','eventName','pronunciationText','pronunciationTextYo','label','summary','text','tags']);
export function normalizeCmsEditorial(data:Record<string,any>):Record<string,any>{
 const visit=(value:any,editorial=false):any=>{
  if(typeof value==='string')return editorial?normalizeRoyalHonorific(value):value;
  if(Array.isArray(value))return value.map(v=>visit(v,editorial));
  if(value&&typeof value==='object'&&Object.getPrototypeOf(value)===Object.prototype)return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,visit(v,editorialFields.has(k)||editorial&&['en','yo'].includes(k))]));
  return value;
 };
 return visit(data);
}
export const asText=(v:any,language='en'):string=>normalizeRoyalHonorific(typeof v==='string'?v:v&&typeof v[language]==='string'?v[language]:v&&typeof v.en==='string'?v.en:'');
export const itemTitle=(d:Record<string,any>,language='en')=>asText(d.title,language)||asText(d.name,language)||asText(d.businessName,language)||asText(d.id)||'Untitled';
export const itemDescription=(d:Record<string,any>,language='en')=>asText(d.excerpt,language)||asText(d.description,language)||asText(d.body,language)||asText(d.bio,language)||asText(d.note,language);
export const slugify=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,100)||'content';
export const cmsUrl=(slug:string)=>'/content/'+encodeURIComponent(slug);
export function accessLevel(data:Record<string,any>){const values=[data.access,data.accessLevel];return values.some(v=>v!==undefined&&v!==null&&v!==''&&!['public','members'].includes(v))?'restricted':values.includes('members')?'members':'public';}
export function cmsVisible(item:Pick<CmsItem,'status'|'data'|'deleted'>&Partial<Pick<CmsItem,'sample'|'internal'|'interview'>>,member=false){return !!item.data&&typeof item.data==='object'&&!Array.isArray(item.data)&&!item.deleted&&item.sample!==true&&item.internal!==true&&item.interview!==true&&item.data.internal!==true&&item.data.interview!==true&&item.status==='published'&&(accessLevel(item.data)==='public'||member&&accessLevel(item.data)==='members');}
const tags=new Set(['p','br','b','strong','i','em','u','ul','ol','li','h2','h3','blockquote','div']);
const esc=(s:string)=>s.replace(/&(?!(?:amp|lt|gt|quot|#39|nbsp);)/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
// Only formatting tags, never attributes, links, scripts or embedded third-party content.
export function sanitizeRichText(value:unknown):string{
 if(typeof value!=='string')return '';
 return value.slice(0,60000).replace(/<!--[\s\S]*?-->/g,'').replace(/<(script|style|iframe|object|svg|math)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,'').split(/(<[^>]*>)/g).map(part=>{
  if(!part.startsWith('<'))return esc(part);
  const match=/^<\s*(\/?)\s*([a-z][a-z0-9]*)\b[^>]*>$/i.exec(part);
  if(!match||!tags.has(match[2].toLowerCase()))return '';
  const tag=match[2].toLowerCase();return tag==='br'?'<br>':'<'+match[1]+tag+'>';
 }).join('').replace(/\bHis(?:\s|&nbsp;|<\/?(?:b|strong|i|em|u)>)+Imperial(?:\s|&nbsp;|<\/?(?:b|strong|i|em|u)>)+Majesty\b/gi,match=>ROYAL_HONORIFIC+(match.match(/<\/?(?:b|strong|i|em|u)>/gi)||[]).join(''));
}
export const plainText=(html:string)=>sanitizeRichText(html).replace(/<\/?(?:p|div|li|h2|h3|blockquote|br|ul|ol)[^>]*>/g,'\n').replace(/<[^>]*>/g,'').replace(/&nbsp;/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,'&').replace(/\n{3,}/g,'\n\n').trim();
// Never accept executable or protocol-relative URLs from an editor.
export const safeMediaUrl=(v:unknown)=>typeof v==='string'&&(/^\/(?!\/)[^\s\\]*$/.test(v)||/^https:\/\/[^\s\\]+$/i.test(v))?v:'';
const bi=()=>({en:'',yo:''});
const publicSource=()=>({sourceUrl:'',sourceLabel:'',additionalSourceUrl:'',additionalSourceLabel:'',imageCredit:'',imageCaption:'',imageSourceUrl:'',imageLicenseUrl:''});
export const palaceEditorialSections=['palaceStatements','ooniNews','ooniGallery','isoroPriests','emese','palaceDepartments'];
// Shared by the CMS editor and mutation APIs.
export const cmsDirectoryGroups=[
 {label:'Palace',sections:['palaceDepartments','chiefs','isoroPriests','emese','ooniNews','ooniGallery','palaceStatements','quarters','galleryItems']},
 {label:'Community',sections:['agboles','prominentPeople']}
];
export const newsAuthorSections=['ooniNews','palaceStatements','ooniGallery'];
const hasCmsRole=(role:string|undefined,roles:readonly string[]|undefined,allowed:readonly string[])=>[role,...(roles||[])].some(r=>!!r&&allowed.includes(r));
export const hasCmsAdminAccess=(role:string|undefined,roles?:readonly string[])=>hasCmsRole(role,roles,['SUPER_ADMIN','PALACE_ADMIN','UNION_OFFICER']);
export const hasCmsAccess=(role:string|undefined,roles?:readonly string[])=>hasCmsAdminAccess(role,roles)||hasCmsRole(role,roles,['NEWS_AUTHOR']);
export function canPublishCmsSection(role:string|undefined,section:string,roles?:readonly string[]){
 return Object.prototype.hasOwnProperty.call(sectionLabels,section)&&
  (hasCmsRole(role,roles,['SUPER_ADMIN','PALACE_ADMIN'])||hasCmsRole(role,roles,['UNION_OFFICER'])&&!palaceEditorialSections.includes(section));
}
export function canManageCmsSection(role:string|undefined,section:string,roles?:readonly string[]){
 return canPublishCmsSection(role,section,roles)||newsAuthorSections.includes(section)&&hasCmsRole(role,roles,['NEWS_AUTHOR']);
}
export const canEditCmsRecord=(role:string|undefined,roles:readonly string[]|undefined,actorId:string|undefined,item:Pick<CmsItem,'section'|'authorId'|'status'|'publishedAt'>)=>canPublishCmsSection(role,item.section,roles)||canManageCmsSection(role,item.section,roles)&&item.authorId===actorId&&!item.publishedAt&&['draft','pending_review','archived'].includes(item.status);
const marketplaceSource=()=>({liveRecordId:'',referenceOnly:false,sourceUrl:'',sourceLabel:'',sourceCheckedAt:'',contactUrl:'',imageCaption:'',imageCredit:'',imageSourceUrl:'',imageLicenseUrl:''});
export const contentTemplates:Record<string,Record<string,any>>={
 palaceDepartments:{name:bi(),head:'',supportingStaff:bi(),order:1},
 isoroPriests:{name:bi(),title:bi(),quarter:bi(),order:1,image:'',bio:bi(),responsibilities:bi(),evidence:'historical',referenceDate:'',sourceCheckedAt:'',...publicSource()},
 emese:{name:bi(),title:bi(),quarter:bi(),order:1,image:'',bio:bi(),responsibilities:bi(),evidence:'historical',referenceDate:'',sourceCheckedAt:'',...publicSource()},
 agboles:{name:bi(),quarter:'',description:bi(),referenceNote:bi(),image:'',...publicSource()},
 prominentPeople:{name:bi(),category:'community',connection:bi(),bio:bi(),image:'',...publicSource()},
 ooniNews:{title:bi(),excerpt:bi(),body:bi(),date:'',publisher:'',author:'',sourceType:'public_report',releaseSignedBy:'',category:'community',image:'',...publicSource()},
 ooniGallery:{title:bi(),description:bi(),type:'photo',category:'portrait',date:'',src:'',videoUrl:'',...publicSource()},
 newsItems:{title:bi(),excerpt:bi(),body:bi(),category:'community',author:'',date:'',image:'',featuredMediaId:'',urgent:false},
 eventItems:{liveRecordId:'',homepageTheme:false,heroVideoUrl:'',programme:bi(),title:bi(),description:bi(),date:'',endDate:'',time:bi(),location:bi(),category:bi(),categoryKey:'community',image:'',attending:0,capacity:0,free:false,rsvpEnabled:false,organizer:'',sourceUrl:'',sourceLabel:'',sourceCheckedAt:'',admissionNote:'',provisional:false,imageCaption:'',imageCredit:'',imageSourceUrl:'',imageLicenseUrl:'',discoveryImported:false,discoveryNeedsVerification:false,discoveryReason:'',sourceEvidence:'',sourceVerified:false},
 chiefs:{name:bi(),title:bi(),quarter:bi(),order:1,image:'',bio:bi(),responsibilities:bi(),evidence:'',referenceDate:'',sourceCheckedAt:'',sourceUrl:'',sourceLabel:'',additionalSourceUrl:'',additionalSourceLabel:'',imageCaption:'',imageCredit:'',imageSourceUrl:'',imageLicenseUrl:''},
 palaceStatements:{title:bi(),excerpt:bi(),body:bi(),category:'announcement',issuedBy:bi(),date:'',urgent:false,refNumber:'',reportedSummary:false,sourceUrl:'',sourceLabel:'',additionalSourceUrl:'',additionalSourceLabel:''},
 heritageItems:{title:bi(),type:bi(),categoryKey:'story',mediaType:'text',description:bi(),textContent:bi(),audioUrl:'',videoUrl:'',pronunciationText:'',pronunciationAudioUrl:'',pronunciationTextYo:'',pronunciationAudioUrlYo:'',documentaryUrl:'',contributor:'',language:bi(),clan:bi(),date:'',image:'',access:'public',sourceUrl:'',sourceLabel:'',additionalSourceUrl:'',additionalSourceLabel:'',imageCaption:'',imageCredit:'',imageSourceUrl:'',imageLicenseUrl:'',consentStatus:'contributor_approved',consentGiver:'',consentForm:'',tags:[]},
 royalLineage:{name:'',order:1,successionNumber:0,reign:'',dynasty:'',note:'',isCurrent:false,image:'',imageCaption:'',imageCredit:'',imageSourceUrl:'',imageLicenseUrl:'',parentName:'',referenceType:'',sourceLabel:'',sourceUrl:'',additionalSourceLabel:'',additionalSourceUrl:''},
 quarters:{name:bi(),chief:bi(),landmark:bi(),description:bi(),image:'',address:bi(),coordinates:{lat:0,lng:0},mapQuery:'',descriptionSource:'',mapReferenceSource:''},
 galleryItems:{homepageBackground:false,documentary:false,type:'photo',title:bi(),event:'heritage',eventName:bi(),src:'',videoUrl:'',alt:'',date:'',description:bi()},
 campaigns:{title:bi(),description:bi(),targetAmount:0,raisedAmount:0,currency:'NGN',deadline:'',category:'culture',status:'active',donorsCount:0,linkedProjectId:''},
 developmentProjects:{title:bi(),description:bi(),budget:0,spentToDate:0,location:bi(),startDate:'',status:'planned',image:'',linkedCampaignId:'',beforeImage:'',afterImage:'',impact:bi(),progressKnown:false,completionPercent:0,updates:[]},
 scholarshipRecords:{title:bi(),fieldOfStudy:bi(),amountPerAward:0,deadline:'',status:'open',description:bi()},
 products:{...marketplaceSource(),contactPhone:'',vendorId:'',vendorName:'',title:bi(),description:bi(),price:0,currency:'NGN',category:'souvenir',location:'',quarter:'',image:'',stock:0,featured:false},
 tours:{...marketplaceSource(),contactPhone:'',title:bi(),description:bi(),guideName:'',duration:bi(),pricePerPerson:0,currency:'NGN',capacityPerSlot:0,bookedCount:0,meetingPoint:bi(),image:'',availableDates:[]},
 businesses:{...marketplaceSource(),name:'',categoryId:'',category:bi(),quarter:bi(),address:bi(),phone:'',hours:bi(),approved:false,description:bi(),image:'',coordinates:{lat:0,lng:0}},
 landmarks:{liveRecordId:'',hotspots:[],beforeImage:'',afterImage:'',name:bi(),quarter:bi(),category:bi(),description:bi(),address:bi(),visitNote:bi(),descriptionSource:'',additionalSourceUrl:'',additionalSourceLabel:'',mapReferenceSource:'',referenceNote:'',image:'',imageCaption:'',imageCredit:'',imageSourceUrl:'',imageLicenseUrl:'',coordinates:{lat:0,lng:0},mapQuery:'',virtualTourUrl:'',panoramaUrl:'',panoramaIs360:false,documentaryUrl:''},
 vendors:{businessName:bi(),ownerName:'',email:'',phone:'',quarter:bi(),category:'services',approved:false,rating:0,image:'',createdAt:''},
};
export const enumFields:Record<string,string[]>={
 'isoroPriests.evidence':['recent','appointment','historical'],'emese.evidence':['recent','appointment','historical'],
 'prominentPeople.category':['arts','education','law','heritage','enterprise','public_service','community','sports','health','other'],
 'ooniNews.sourceType':['public_report','palace_release'],
 'ooniNews.category':['heritage','education','community','festival','royal_engagement','development','other'],
 'ooniGallery.category':['portrait','festival','royal_engagement','community','other'],'ooniGallery.type':['photo','video'],
 'chiefs.evidence':['recent','appointment','historical'],
 'newsItems.category':['announcement','event','festival','community','development','security','emergency'],
 'eventItems.categoryKey':['festival','meeting','funeral','ceremony','community'],
 'palaceStatements.category':['decree','statement','announcement','press_release'],
 'heritageItems.categoryKey':['oriki','proverb','story','festival'],'heritageItems.mediaType':['text','image','audio','video'],'heritageItems.access':['public','members','restricted'],'heritageItems.consentStatus':['contributor_approved','family_approved','palace_approved','public_reference'],
 'galleryItems.type':['photo','video'],'galleryItems.event':['olojo','edi','coronation','audience','youth','heritage'],
 'campaigns.category':['annual_dues','infrastructure','education','health','culture'],'campaigns.status':['active','completed','closed'],'developmentProjects.status':['in_progress','completed','planned'],'scholarshipRecords.status':['open','under_review','awarded'],
 'products.category':['adire','beadwork','carving','bronze','souvenir'],'vendors.category':['crafts','textiles','sculpture','tours','services'],
};
export const publicationStatusSections=['newsItems','eventItems','chiefs','heritageItems'];
export function legacyStatus(section:string,data:Record<string,any>):CmsStatus{
 const s=String(data.status||'');
 if(publicationStatusSections.includes(section)||['draft','review','pending','pending_review','scheduled','rejected','archived'].includes(s)){
  if(['review','pending','pending_review','scheduled'].includes(s))return 'pending_review';
  if(s==='rejected'||s==='archived')return 'archived';
  if(s==='draft')return 'draft';
  if(publicationStatusSections.includes(section)&&s&&s!=='published'&&s!=='approved')return 'draft';
 }
 if(['vendors','businesses'].includes(section)&&data.approved===false)return 'pending_review';
 return 'published';
}

export function featuredNewsMedia(data:Record<string,any>,media:CmsMedia[]=[]){return media.find(m=>m.id===data.featuredMediaId&&/^(image|video)\//.test(m.mime))||media.find(m=>m.url===data.image&&/^(image|video)\//.test(m.mime))||media.find(m=>/^(image|video)\//.test(m.mime));}

// Shared, deliberately limited bulk fields. Never blanket-replace per-record text or media.
export const CMS_BULK_LIMIT=20;
export const bulkCategoryField=(section:string):string|undefined=>{
 if(section==='businesses')return 'categoryId';
 if(enumFields[section+'.categoryKey'])return 'categoryKey';
 if(enumFields[section+'.category'])return 'category';
 if(section==='galleryItems')return 'event';
 return undefined;
};
export const bulkDateField=(section:string):string|undefined=>['newsItems','eventItems','heritageItems','palaceStatements','galleryItems','ooniNews','ooniGallery'].includes(section)?'date':['campaigns','scholarshipRecords'].includes(section)?'deadline':section==='developmentProjects'?'startDate':undefined;
export const bulkUrgentField=(section:string)=>['newsItems','palaceStatements'].includes(section);
export type CmsBulkChanges={status?:CmsStatus;scheduledAt?:string;featured?:boolean;category?:string;date?:string;urgent?:boolean};
export type CmsBulkResult={id:string;title:string;outcome:'updated'|'unchanged'|'failed';error?:string};

const categoryLabels:Record<string,Record<string,{en:string;yo:string}>>={
 eventItems:{festival:{en:'Festival',yo:'Àjọyọ̀'},meeting:{en:'Meeting',yo:'Ìpàdé'},funeral:{en:'Funeral',yo:'Ìsìnkú'},ceremony:{en:'Ceremony',yo:'Ayẹyẹ'},community:{en:'Community Event',yo:'Àlejò Àgbègbè'}},
 heritageItems:{oriki:{en:'Oriki',yo:'Oríkì'},proverb:{en:'Proverb',yo:'Òwe'},story:{en:'Story',yo:'Ìtàn'},festival:{en:'Festival',yo:'Àjọyọ̀'}},
 galleryItems:{olojo:{en:'Olojo Festival',yo:'Àjọyọ̀ Ọlọ́jọ́'},edi:{en:'Edi Festival',yo:'Àjọyọ̀ Ẹ̀dì'},coronation:{en:'Coronation',yo:'Ìfọdọ́balẹ̀'},audience:{en:'Royal Audiences',yo:'Ìpàdé Ọba'},heritage:{en:'Cultural Heritage',yo:'Àṣà àti Oríkì'},youth:{en:'Youth & Tech',yo:'Ọgbọ́n Ọdọ́'}},
};
export function bulkCategoryLabel(section:string,key:string){
 const field=section==='eventItems'?'category':section==='heritageItems'?'type':section==='galleryItems'?'eventName':'';
 const name=categoryLabels[section]?.[key];return field&&name?{field,name}:undefined;
}
