// 51-entry published succession tradition, not a palace-certified register.
// Early names and dates differ among traditions; distinguish this source sequence from verified chronology.
type RoyalReference = {
 id:string; aliases:string[]; order:number; name:string; reign:string; successionNumber?:number;
 note:string; referenceType:string; sourceLabel:string; sourceUrl:string;
 additionalSourceLabel?:string; additionalSourceUrl?:string;
 dynasty?:string; isCurrent?:boolean; image?:string; imageCaption?:string; imageCredit?:string; imageSourceUrl?:string; imageLicenseUrl?:string;
};
const chronology='https://aujbss.adelekeuniversity.edu.ng/index.php/aujbss/article/download/12/12/12';
const colonial='https://noyam.org/wp-content/uploads/2025/09/EHASS202561017.pdf#page=4';
const selectedReferences:RoyalReference[]=[
 {id:'lineage-1',aliases:['oduduwa','odudua'],order:1,name:'Oduduwa',reign:'Traditional founding era',referenceType:'Oral tradition',note:'Yoruba founding accounts remember Oduduwa as an ancestral figure of sacred kingship in Ilé-Ifẹ̀. The traditions connect many Yoruba royal houses with the ancient city; precise reign dates are not established.',sourceLabel:'The Metropolitan Museum of Art — Ife',sourceUrl:'https://www.metmuseum.org/de/essays/ife-from-ca-6th-century',image:'/ife/oduduwa.webp',imageCaption:'Modern monument of Oduduwa—not a historical portrait',imageCredit:'Tunde Akangbe, CC BY-SA 4.0',imageSourceUrl:'https://commons.wikimedia.org/wiki/File:Oduduwa_02.jpg',imageLicenseUrl:'https://creativecommons.org/licenses/by-sa/4.0/'},
 {id:'oranmiyan',aliases:['oranmiyan','oranyan'],order:2,name:'Oranmiyan (Oranyan)',reign:'Early royal tradition',referenceType:'Oral tradition',note:'Remembered in Ifẹ̀ traditions as an early ruler associated with the city’s royal history. Accounts of his role in other kingdoms differ. Ọ̀pá Ọ̀rànmíyàn, the famous stone monument in Ilé-Ifẹ̀, preserves his place in local memory.',sourceLabel:'Journal of African History — The heritage of Oduduwa',sourceUrl:'https://www.cambridge.org/core/journals/journal-of-african-history/article/abs/heritage-of-oduduwa-traditional-history-and-political-propaganda-among-the-yoruba/CA7822E6BF23846022623F02DBE840A7',additionalSourceLabel:'Osun State — tourist centres',additionalSourceUrl:'https://www.osunstate.gov.ng/tourist-centres/',image:'/ife/oranmiyan.webp',imageCaption:'Ọ̀pá Ọ̀rànmíyàn monument—not a portrait',imageCredit:'The_AyeniPaul, CC BY-SA 4.0',imageSourceUrl:'https://commons.wikimedia.org/wiki/File:Oranmiyan%27s_staff_(Opa_Oranmiyan)_at_the_Oranmiyan_groove.jpg',imageLicenseUrl:'https://creativecommons.org/licenses/by-sa/4.0/'},
 {id:'luwo-gbagida',aliases:['luwo','gbagida'],order:3,name:'Luwo Gbagida',reign:'Precolonial period; exact dates uncertain',referenceType:'Oral tradition',note:'Ife’s royal traditions remember Luwo as a female monarch. The distinctive pottery-fragment pavements scattered through Ilé-Ifẹ̀ are traditionally associated with her reign, an enduring feature of the city’s archaeological heritage.',sourceLabel:'Cambridge University Press — Settlement Strategies and Ceramic Use',sourceUrl:'https://www.cambridge.org/core/books/abs/movements-borders-and-identities-in-africa/settlement-strategies-ceramic-use-and-factors-of-change-among-the-people-of-northeast-osun-state-nigeria/FF848A484C69C9D8C6130457715114B0',additionalSourceLabel:'FUT Minna journal — Potsherd Pavements',additionalSourceUrl:'https://journal.futminna.edu.ng/index.php/etsj/article/view/234'},
 {id:'derin-ologbenla',aliases:['ologbenla'],order:4,name:'Derin Ologbenla',reign:'Late 19th century',referenceType:'Historical chronology varies',note:'Associated with the difficult years of warfare and displacement before the city was resettled. Some published king lists assign him 1880–1894; historian I. A. Akinjogbin describes his position as regent or Ooni-elect rather than an ordinary reign. The distinction is retained here.',sourceLabel:'National Library of Nigeria — I. A. Akinjogbin, Ife: The Years of Travail',sourceUrl:'https://nigeriareposit.nln.gov.ng/server/api/core/bitstreams/1903bb32-7171-4400-97ef-f2071f43d8c5/content#page=183',additionalSourceLabel:'Adeleke University journal — published chronology',additionalSourceUrl:chronology},
 {id:'adelekan-olubuse-i',aliases:['adelekan','adelekun','olubuse i'],order:5,name:'Oba Adelekan (Olubuse I)',reign:'1894–1910',referenceType:'Documented reign',note:'His reign followed the late nineteenth-century upheavals in Ife and coincided with the growth of British colonial administration. Historical scholarship describes his dealings with colonial authorities over the establishment of Ode-Omu.',sourceLabel:'E-Journal of Humanities, Arts and Social Sciences (2025)',sourceUrl:colonial,additionalSourceLabel:'Adeleke University journal — published chronology',additionalSourceUrl:chronology},
 {id:'adekola-1910',aliases:['adekola','kola'],order:6,name:'Ooni Adekola (Kola)',reign:'1910; brief reign',referenceType:'Historical chronology varies',note:'A short reign appears between Olubuse I and Ademiluyi Ajagun in published histories. The 2025 study identifies the ruler as Adekola; a 2016 chronology lists Osinkola for this interval. The naming discrepancy is left open for further archival or palace confirmation.',sourceLabel:'E-Journal of Humanities, Arts and Social Sciences (2025)',sourceUrl:colonial,additionalSourceLabel:'Adeleke University journal — published chronology',additionalSourceUrl:chronology},
 {id:'ademiluyi-ajagun',aliases:['ademiluyi','ajagun'],order:7,name:'Oba Ademiluyi Ajagun',reign:'1910–1930',referenceType:'Documented reign',note:'Held the stool during the early twentieth-century colonial period. His death in 1930 preceded the accession of Adesoji Aderemi, marking a transition in the modern history of the Ooni institution.',sourceLabel:'E-Journal of Humanities, Arts and Social Sciences (2025)',sourceUrl:colonial,additionalSourceLabel:'National Dictionary of Nigerian Biography — Aderemi',additionalSourceUrl:'https://ndnb.ng/biography/adesoji-aderemi'},
 {id:'lineage-2',aliases:['aderemi','adesoji'],order:8,name:'Oba Sir Adesoji Aderemi (Atobatele I)',reign:'1930–1980',dynasty:'Osinkola Ruling House',referenceType:'Documented reign',note:'Entered the throne in 1930 following a career in trade and transport. He championed education and contributed to the founding of Oduduwa College. His public service included the governorship of Nigeria’s Western Region, linking traditional leadership with the country’s independence-era institutions.',sourceLabel:'National Dictionary of Nigerian Biography — Adesoji Aderemi',sourceUrl:'https://ndnb.ng/biography/adesoji-aderemi',additionalSourceLabel:'Smithsonian archival reference',additionalSourceUrl:'https://sirismm.si.edu/EADpdfs/ACMA.06-017.pdf#page=70'},
 {id:'lineage-3',aliases:['sijuwade','okunade','olubuse ii'],order:9,name:'Oba Okunade Sijuwade (Olubuse II)',reign:'1980–2015',dynasty:'Ogboru Ruling House',referenceType:'Documented reign',note:'Acceded in December 1980 after a career in business. During his approximately 35 years on the throne, he was widely known for his relationships with fellow Nigerian traditional rulers. He was succeeded by Adeyeye Enitan Ogunwusi in 2015.',sourceLabel:'The Guardian Nigeria — historical tribute to Aderemi and Sijuwade',sourceUrl:'https://guardian.ng/opinion/rare-gems-ooni-aderemi-and-sijuwade/',additionalSourceLabel:'Osun State — Ilé-Ifẹ̀',additionalSourceUrl:'https://www.osunstate.gov.ng/ile-ife/'},
 {id:'lineage-4',aliases:['ogunwusi','adeyeye','ojaja ii'],order:10,name:'Oba Adeyeye Enitan Ogunwusi (Ojaja II)',reign:'2015–present',dynasty:'Giesi Ruling House',referenceType:'Documented reign',isCurrent:true,note:'Appointed Ooni in October 2015 and crowned that November following the traditional rites. The monarch, from the Giesi ruling house, continues the sacred kingship and cultural heritage of Ilé-Ifẹ̀.',sourceLabel:'Osun State — Ilé-Ifẹ̀',sourceUrl:'https://www.osunstate.gov.ng/ile-ife/',additionalSourceLabel:'Osun State — 2015 appointment',additionalSourceUrl:'https://www.osunstate.gov.ng/2015/10/buhari-govs-hail-new-ooni-congratulate-aregbesola/',image:'/ife/ooni.webp',imageCaption:'Oba Adeyeye Enitan Ogunwusi',imageCredit:'Leyeaa, CC BY-SA 4.0',imageSourceUrl:'https://commons.wikimedia.org/wiki/File:Ooni_Ogunwusi_Enitan_Adeyeye.jpg',imageLicenseUrl:'https://creativecommons.org/licenses/by-sa/4.0/'}
];

const recent='https://tribuneonlineng.com/the-consequential-pacesetters-of-ile-ife/';
const nationalLibrary='https://nigeriareposit.nln.gov.ng/server/api/core/bitstreams/1903bb32-7171-4400-97ef-f2071f43d8c5/content#page=183';
const commons='https://commons.wikimedia.org/wiki/File:';
const ccBySa='https://creativecommons.org/licenses/by-sa/4.0/';
type Entry={name:string;id?:string;aliases?:string[];reign?:string;note?:string;referenceType?:string;sourceLabel?:string;sourceUrl?:string;additionalSourceLabel?:string;additionalSourceUrl?:string;image?:string;imageCaption?:string;imageCredit?:string;imageSourceUrl?:string;imageLicenseUrl?:string};
const entries:Entry[]=[
 {name:'Oduduwa',id:'lineage-1'},
 {name:'Obalufon Ogbogbodirin',aliases:['Obalufon','Obalufon Ogbogbodirin','Obalufon Gbogbodirin'],note:'Listed immediately after Oduduwa in the published 51-name sequence used here. Traditions vary in their naming and accounts of the earliest rulers.'},
 {name:'Obalufon Alayemore (Obalufon II)',aliases:['Obalufon Alayemore','Obalufon II','Alayemore'],note:'Tradition associates Obalufon Alayemore with Ife kingship and the city’s metalcasting arts. Art historian Suzanne Preston Blier discusses an ancient copper mask identified with Obalufon II and its association with coronation rites.',sourceLabel:'The Art Bulletin — Kings, Crowns, and Rights of Succession',sourceUrl:'https://www.tandfonline.com/doi/abs/10.1080/00043079.1985.10788279',additionalSourceLabel:'Adeoye — published succession list',additionalSourceUrl:chronology,image:'https://upload.wikimedia.org/wikipedia/commons/1/1d/Yoruba-bronze-head.jpg',imageCaption:'Copper mask associated with Obalufon II; not a photograph of the ruler.',imageCredit:'WaynaQhapaq, public domain dedication',imageSourceUrl:commons+'Yoruba-bronze-head.jpg'},
 {name:'Oranmiyan (Oranyan)',id:'oranmiyan'},
 {name:'Aworokolokin',aliases:['Aworo Kolokin','Aworokolokin']},
 {name:'Efon Ayioye'},
 {name:'Ajimuda Ekun',aliases:['Ajumuda Ekun','Ajimuda Ekun']},
 {name:'Laamoro Ogijan'},
 {name:'Oseganderuku'},
 {name:'Oye',aliases:['Oye','Okuku Yewu Ilode'],note:'The 2016 published list also records the name Okuku Yewu Ilode. A dated reign is not established in these references.'},
 {name:'Lajamisan'},
 {name:'Laroka',aliases:['Larooka','Laroka']},
 {name:'Owodo'},
 {name:'Arirere Okinwe',aliases:['Arire Okunwe','Arirere Okinwe']},
 {name:'Otaata',aliases:['Otaataa','Otaata']},
 {name:'Lapeleke'},
 {name:'Otujabiojo',aliases:['Otuja bi Ojo','Otujabiojo']},
 {name:'Luwo Gbagida',id:'luwo-gbagida'},
 {name:'Lajodoogun',aliases:['Lajodogun','Lajodoogun']},
 {name:'Lafogun'},
 {name:'Lafogido'},
 {name:'Osinkola',aliases:['Osinkola','Oshinkola'],note:'This is the early ruler appearing at number 22 in the chosen succession list; distinct from the brief 1910 reign whose naming varies across sources.'},
 {name:'Ogbooru',aliases:['Ogbooru','Ogboru']},
 {name:'Giesi'},
 {name:'Adejinle',aliases:['Dejinle','Adejinle']},
 {name:'Arogangan Lagbo',aliases:['Aroganganlagbo','Arogangan Lagbo']},
 {name:'Aribiwoso'},
 {name:'Sojuolu Ogbonsegbonde',aliases:['Soju Olu Ogbonse Gbonde','Sojuolu Ogbonsegbonde']},
 {name:'Agbedegbede'},
 {name:'Olojo'},
 {name:'Osinilade',aliases:['Osinlade','Osinlade Otutu-bi-Osun','Osinilade']},
 {name:'Ajifadesere'},
 {name:'Otuko (Otuja)',aliases:['Otuko','Otuja'],note:'The recent published roll gives Otuko; the 2016 chronology gives Otuja at this position. The variant is recorded without assuming a documented reign date.'},
 {name:'Odidimode Rogbesin',aliases:['Odidimode Rogbesin','Odidimode Rogbeesin']},
 {name:'Ajila Oorun',aliases:['Ajila-Oorun','Ajila Oorun']},
 {name:'Arigbola (Abigboola)',aliases:['Arigbola','Abigboola'],note:'The recent compilation uses Arigbola; the 2016 list uses Abigboola at this position. The spelling discrepancy is retained for further historical confirmation.'},
 {name:'Ojigidiri Lambua',aliases:['Ojigidiri','Lambua'],reign:'Late 18th century; approximate',referenceType:'Historical chronology varies',note:'Historian I. A. Akinjogbin identifies Ojigidiri Lambua as an Ife ruler around the end of the eighteenth century and notes that much about his reign is uncertain.',sourceLabel:'National Library of Nigeria — Ife: The Years of Travail',sourceUrl:nationalLibrary,additionalSourceLabel:'Adeoye — published succession list',additionalSourceUrl:chronology},
 {name:'Akinmoyero Odunlebiojo',aliases:['Akinmoyero','Odunle','Odunlebiojo'],reign:'Late 18th / early 19th century; disputed',referenceType:'Historical chronology varies',note:'The 2016 list gives 1770–1800. Akinjogbin’s account places Odunle after Lambua and gives a later end date. The sources do not support a single definitive reign range.',sourceLabel:'Adeoye — published succession list',sourceUrl:chronology,additionalSourceLabel:'National Library of Nigeria — Ife: The Years of Travail',additionalSourceUrl:nationalLibrary},
 {name:'Gbanlare',reign:'1800–1823 (published chronology)',referenceType:'Historical chronology varies'},
 {name:'Gbegbaje',aliases:['Gbegbaje','Gbegbaaja','Gbegbaaje'],reign:'1823–1835 (published chronology)',referenceType:'Historical chronology varies'},
 {name:'Wunmonije',reign:'1835–1839 (published chronology)',referenceType:'Historical chronology varies'},
 {name:'Adegunle Abewela',aliases:['Adegunle Abewela','Adegunle Abeweila','Adegunle Adewela'],reign:'1839–1849 (published chronology)',referenceType:'Historical chronology varies'},
 {name:'Degbin Kumbusu',aliases:['Degbin Kunbusu','Degbin Kumbusu','Degbinsokun','Kumbusu'],reign:'19th century; dates disputed',referenceType:'Historical chronology varies',note:'The published succession lists and Akinjogbin’s historical study differ on the duration of this reign. It is shown without a definitive end date.',sourceLabel:'National Library of Nigeria — Ife: The Years of Travail',sourceUrl:nationalLibrary,additionalSourceLabel:'Adeoye — published succession list',additionalSourceUrl:chronology},
 {name:'Orayigba Ojaja I',aliases:['Orayigba','Orarigba','Ayikiti'],reign:'1878–1880 (published chronology)',referenceType:'Historical chronology varies'},
 {name:'Derin Ologbenla',id:'derin-ologbenla'},
 {name:'Oba Adelekan (Olubuse I)',id:'adelekan-olubuse-i'},
 {name:'Ooni Adekola (Kola)',id:'adekola-1910'},
 {name:'Oba Ademiluyi Ajagun',id:'ademiluyi-ajagun',image:'https://upload.wikimedia.org/wikipedia/commons/d/d7/Ademiluyi_Ajagun.png',imageCaption:'Archival portrait crop identified as Ademiluyi Ajagun.',imageCredit:'Intheflesh100! / R8cocin8, CC BY-SA 4.0 (Commons crop)',imageSourceUrl:commons+'Ademiluyi_Ajagun.png',imageLicenseUrl:ccBySa},
 {name:'Oba Sir Adesoji Aderemi (Atobatele I)',id:'lineage-2',image:'https://upload.wikimedia.org/wikipedia/commons/4/49/Aderemi_Adesoji.jpg',imageCaption:'Adesoji Aderemi, Nigerian Daily Times, 1932.',imageCredit:'Nigerian Daily Times (1932); public domain in Nigeria per Commons',imageSourceUrl:commons+'Aderemi_Adesoji.jpg'},
 {name:'Oba Okunade Sijuwade (Olubuse II)',id:'lineage-3',image:'https://upload.wikimedia.org/wikipedia/commons/0/08/Oba_Okunade_Sijuwade.png',imageCaption:'Wikimedia Commons portrait depiction of Okunade Sijuwade.',imageCredit:'Yorimages, CC BY-SA 4.0',imageSourceUrl:commons+'Oba_Okunade_Sijuwade.png',imageLicenseUrl:ccBySa},
 {name:'Oba Adeyeye Enitan Ogunwusi (Ojaja II)',id:'lineage-4'}
];
const existingById=new Map(selectedReferences.map(ref=>[ref.id,ref]));
export const royalReferences:RoyalReference[]=entries.map((entry,index)=>{
 const n=index+1,legacy=entry.id?existingById.get(entry.id):undefined,id=entry.id||'ooni-'+String(n).padStart(2,'0');
 const reign=entry.reign||legacy?.reign||'Traditional chronology; dates not established';
 const note=entry.note||legacy?.note||(entry.reign?'This reign range appears in the published succession list. Other historical accounts may differ.':'Recorded by name in the published Ilé-Ifẹ̀ succession list. These sources do not establish precise reign dates or a reliable biography.');
 return {...legacy,...entry,id,aliases:[...(legacy?.aliases||[]),...(entry.aliases||[]),entry.name],successionNumber:n,order:52-n,reign,note,
  referenceType:entry.referenceType||legacy?.referenceType||'Traditional succession list',sourceLabel:entry.sourceLabel||legacy?.sourceLabel||'Adeoye (2016) — Ile-Ife and traditional governance',
  sourceUrl:entry.sourceUrl||legacy?.sourceUrl||chronology,additionalSourceLabel:entry.additionalSourceLabel||legacy?.additionalSourceLabel||'Nigerian Tribune — published 51-name historical roll',additionalSourceUrl:entry.additionalSourceUrl||legacy?.additionalSourceUrl||recent};
});
export const royalRosterSize=royalReferences.length;

const normalized=(name:unknown)=>String(name||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
export function referenceMatches(ref:RoyalReference,row:{id:string;data:Record<string,any>}){
 if(row.id==='royalLineage:'+ref.id||row.data.id===ref.id)return true;
 if(royalReferences.some(r=>row.id==='royalLineage:'+r.id||row.data.id===r.id))return false;
 const name=normalized(row.data.name).replace(/^(?:(?:oba|ooni|sir|olofin) )+/,'');
 const dated1910=/1910/.test(String(row.data.reign||''));
 if(name==='osinkola'||name==='oshinkola')return dated1910?ref.successionNumber===47:ref.successionNumber===22;
 // Use exact normalized names for older figures: e.g. Otuja is not Otujabiojo,
 // and Giesi as a ruling-house label is not a monarch named Giesi.
 if(ref.aliases.some(a=>normalized(a).replace(/^(?:(?:oba|ooni|sir|olofin) )+/,'')===name))return true;
 return [1,4,18,45,46,47,48,49,50,51].includes(ref.successionNumber||0)&&ref.aliases.filter(a=>a.length>4).some(a=>(' '+name+' ').includes(' '+normalized(a)+' '));
}
export function royalReferenceData(ref:RoyalReference){
 const {aliases,id,...data}=ref;
 return {id,...data,dynasty:data.dynasty||'',image:data.image||'',imageCaption:data.imageCaption||'',imageCredit:data.imageCredit||'',imageSourceUrl:data.imageSourceUrl||'',imageLicenseUrl:data.imageLicenseUrl||'',additionalSourceUrl:data.additionalSourceUrl||'',additionalSourceLabel:data.additionalSourceLabel||'',isCurrent:!!data.isCurrent,parentName:''};
}
// Only untouched bundled samples can be upgraded to sourced public profiles.
export function untouchedRoyalSeed(row:{id:string;status:string;sample:boolean;deleted?:boolean;authorId:string;authorName:string;data:Record<string,any>;history:{by:string;action:string}[];richText?:Record<string,string>;media?:unknown[]},seed:Record<string,any>|undefined){
 return !!seed&&!row.deleted&&row.id==='royalLineage:'+seed.id&&row.status==='pending_review'&&row.sample===true&&row.authorId==='system'&&['Bundled sample','Imported website content'].includes(row.authorName)&&row.history.every(h=>h.by==='system'&&['imported','sample requires review before publication'].includes(h.action))&&!Object.keys(row.richText||{}).length&&!row.media?.length&&Object.keys(row.data).length===Object.keys(seed).length&&Object.keys(seed).every(k=>row.data[k]===seed[k]);
}

// Current monarch first; recognized succession numbers descend; unknown extra records
// stay ahead of the founding entry. This also accommodates existing CMS rows.
export function compareRoyalProfiles(a:Record<string,any>,b:Record<string,any>){
 const rank=(r:Record<string,any>)=>{if(r.isCurrent===true)return 1000;const n=Number(r.successionNumber);if(Number.isInteger(n)&&n>=1&&n<=51)return n;const ref=royalReferences.find(x=>referenceMatches(x,{id:String(r.id||''),data:r}));return ref?.successionNumber||1.5;};
 return rank(b)-rank(a)||Number(a.order||0)-Number(b.order||0);
}
