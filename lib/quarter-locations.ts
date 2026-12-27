// Historical and mapped-area references, not surveyed centres or quarter boundaries.
const historySource='https://unhabitat.org/sites/default/files/2020/09/ile-ife_print_final.pdf#page=29';
const mappingStudy='https://api-ir.oauife.edu.ng/server/api/core/bitstreams/0312e98e-4b86-4bf1-bcc3-679211993cd2/content';
const irayeHistory='https://nijpcr.nou.edu.ng/wp-content/uploads/2022/09/COMPLETE-NIJPCR-VOL-1-NO-1-MARCH-2021.pdf#page=74';
type Bilingual={en:string;yo:string};
type Reference={id:string;name:Bilingual;description:Bilingual;address:Bilingual;coordinates:{lat:number;lng:number};mapReferenceSource:string;descriptionSource:string;referenceNote:string};
function reference(id:string,name:string,description:Bilingual,place:string,placeYo:string,lat:number,lng:number,mapReferenceSource:string,descriptionSource=historySource):Reference{
 return {id,name:{en:name+' Quarter',yo:'Àdúgbò '+name},description,address:{en:place+', Ilé-Ifẹ̀, Osun State, Nigeria',yo:placeYo+', Ilé-Ifẹ̀, Ìpínlẹ̀ Ọ̀ṣun, Nàìjíríà'},coordinates:{lat,lng},mapReferenceSource,descriptionSource,referenceNote:'Reference pin: '+place+'. This locates a documented landmark or road vicinity, not a surveyed quarter centre or boundary.'};
}
export const quarterReferences:Reference[]=[
 reference('iremo','Iremo',{en:'Iremo is one of the historic traditional quarters of Ilé-Ifẹ̀. Oja Tuntun Market is a documented public location in the quarter, reflecting the importance of neighbourhood commerce in the city.',yo:'Iremo jẹ́ ọ̀kan lára àwọn àdúgbò ìbílẹ̀ Ilé-Ifẹ̀. Ọjà Tuntun jẹ́ ibi tí a mọ̀ ní àdúgbò yìí, tó ń fi pàtàkì ìṣòwò àdúgbò hàn.'},'Oja Tuntun Market area','Agbègbè Ọjà Tuntun',7.48606,4.55411,mappingStudy),
 reference('okerewe','Okerewe',{en:'Okerewe is one of Ilé-Ifẹ̀’s historic traditional quarters. The Omi-Okun locality, including Ife Anglican Grammar School, provides a documented geographical reference within the Okerewe area.',yo:'Okerewe jẹ́ ọ̀kan lára àwọn àdúgbò ìbílẹ̀ Ilé-Ifẹ̀. Agbègbè Omi-Okun, níbi tí Ife Anglican Grammar School wà, jẹ́ àmì ìtọ́kasí fún àdúgbò yìí.'},'Omi-Okun, Ife Anglican Grammar School vicinity','Agbègbè Omi-Okun, nítòsí Ife Anglican Grammar School',7.47036,4.55617,'https://schoolfinderabuja.com/schools/secondary/ife-anglican-grammar-schoolomi-okun-ile-ife-ife-east'),
 reference('moore','Moore',{en:'Moore is one of the historic traditional quarters of Ilé-Ifẹ̀. Its Yemoo Pottery Museum area provides a connection to the city’s celebrated ceramic heritage and offers a mapped point of reference for the neighbourhood.',yo:'Moore jẹ́ ọ̀kan lára àwọn àdúgbò ìbílẹ̀ Ilé-Ifẹ̀. Agbègbè ilé ìkóhun-ìṣẹ̀ǹbáyé Yemoo ní ìbáṣepọ̀ pẹ̀lú ogún iṣẹ́ amọ̀ ìlú náà.'},'Yemoo Pottery Museum vicinity','Agbègbè ilé ìkóhun-ìṣẹ̀ǹbáyé Yemoo',7.49404,4.56820,'https://ng.worldorgs.com/catalog/ife/museum/yemoopotterymuseum'),
 reference('ilode','Ilode',{en:'Ilode is one of the historic traditional quarters of Ilé-Ifẹ̀. The Ilode Market area is a documented local reference, representing the neighbourhood’s place within the everyday commercial life of the city.',yo:'Ilode jẹ́ ọ̀kan lára àwọn àdúgbò ìbílẹ̀ Ilé-Ifẹ̀. Agbègbè Ọjà Ilode jẹ́ ibi ìtọ́kasí tí a mọ̀, tó ní ìbáṣepọ̀ pẹ̀lú ìṣòwò ojoojúmọ́ ìlú náà.'},'Ilode Market area','Agbègbè Ọjà Ilode',7.48267,4.57052,mappingStudy),
 reference('ilare','Ilare',{en:'Ilare is one of Ilé-Ifẹ̀’s historic traditional quarters. Ilare Street and the mapped First Baptist Church of Ile Ife provide a practical public reference for the neighbourhood and its contemporary community life.',yo:'Ilare jẹ́ ọ̀kan lára àwọn àdúgbò ìbílẹ̀ Ilé-Ifẹ̀. Òpópónà Ilare àti First Baptist Church of Ile Ife jẹ́ àwọn ibi ìtọ́kasí ní àdúgbò náà.'},'Ilare Street, First Baptist Church of Ile Ife','Òpópónà Ilare, First Baptist Church of Ile Ife',7.48805,4.55887,'https://mapcarta.com/W1109946862'),
 reference('iraye','Iraye',{en:'Iraye is recognised in historical accounts of Ilé-Ifẹ̀’s traditional quarters. Iraye Road in the Olorunwa vicinity appears in local mapping records, providing an approximate geographical reference for the area.',yo:'Àwọn àkọsílẹ̀ ìtàn Ilé-Ifẹ̀ mẹ́nuba Iraye lára àwọn àdúgbò ìbílẹ̀. Òpópónà Iraye ní agbègbè Olorunwa jẹ́ ibi ìtọ́kasí tí ó wà nínú àkọsílẹ̀ àwòrán ilẹ̀.'},'Iraye Road, Olorunwa vicinity (approximate)','Òpópónà Iraye, agbègbè Olorunwa (ìtọ́kasí àfojúsùn)',7.46249,4.54799,mappingStudy,irayeHistory)
];
export function locationText(value:unknown,language='en'):string{
 if(typeof value==='string')return value.trim();
 if(value&&typeof value==='object'){const local=value as Record<string,unknown>;return (typeof local[language]==='string'?String(local[language]):typeof local.en==='string'?local.en:'').trim();}
 return '';
}
const normalized=(v:unknown)=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[-_:]/g,' ').replace(/\b(?:quarters?|adugbo|ile ife)\b/g,'').replace(/\s+/g,' ').trim();
export function findQuarterReference(record:{id?:unknown;name?:unknown}){
 const names=[record.id,locationText(record.name,'en'),locationText(record.name,'yo')].map(normalized);
 return quarterReferences.find(r=>names.some(n=>n===r.id||(r.id==='moore'&&n==='more')||(r.id==='iraye'&&n==='iraaye')));
}
export function matchesReferenceCoordinates(reference:Reference,coordinates:{latitude:number;longitude:number}|null){
 return !!coordinates&&Math.abs(coordinates.latitude-reference.coordinates.lat)<0.000001&&Math.abs(coordinates.longitude-reference.coordinates.lng)<0.000001;
}
