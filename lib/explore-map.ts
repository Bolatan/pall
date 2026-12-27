export type MapPoint={id:string;name:string;category:'landmark'|'business';description:string;address:string;href:string;latitude:number|null;longitude:number|null;referenceNote?:string;referenceSource?:string};
export function validCoordinates(lat:unknown,lng:unknown):{latitude:number;longitude:number}|null{
 if((typeof lat!=='number'&&typeof lat!=='string')||(typeof lng!=='number'&&typeof lng!=='string')||String(lat).trim()===''||String(lng).trim()==='')return null;
 const latitude=Number(lat),longitude=Number(lng);
 return Number.isFinite(latitude)&&Number.isFinite(longitude)&&Math.abs(latitude)<=85.05112878&&Math.abs(longitude)<=180&&(latitude!==0||longitude!==0)?{latitude,longitude}:null;
}
export function project(lat:number,lng:number,zoom:number){
 const n=256*2**zoom,rad=Math.max(-85.05112878,Math.min(85.05112878,lat))*Math.PI/180;
 return {x:(lng+180)/360*n,y:(1-Math.log(Math.tan(rad)+1/Math.cos(rad))/Math.PI)/2*n};
}
export function unproject(x:number,y:number,zoom:number){
 const n=256*2**zoom;
 return {longitude:((x/n*360)%360+360)%360-180,latitude:Math.max(-85.05112878,Math.min(85.05112878,Math.atan(Math.sinh(Math.PI*(1-2*y/n)))*180/Math.PI))};
}

export function fitMapPoints(points:{latitude:number;longitude:number}[],width:number,height:number){
 if(!points.length)return null;
 const projected=points.map(p=>project(p.latitude,p.longitude,0));
 const xs=projected.map(p=>p.x),ys=projected.map(p=>p.y),minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
 const zoom=Math.max(9,Math.min(16,Math.floor(Math.log2(Math.min(Math.max(width-100,80)/Math.max(maxX-minX,0.00001),Math.max(height-100,80)/Math.max(maxY-minY,0.00001))))));
 return {center:unproject((minX+maxX)/2,(minY+maxY)/2,0),zoom};
}


// A mapped public landmark is a navigation reference, not a surveyed quarter centroid.
// Source: OpenStreetMap way 1109946862, via https://mapcarta.com/W1109946862
const ilareReference={
 latitude:7.48805,longitude:4.55887,
 address:'Ilare Street, Ilé-Ifẹ̀, Osun State, Nigeria',
 referenceNote:'Reference pin: First Baptist Church of Ile Ife, Ilare Street. This is a nearby mapped landmark, not the surveyed centre or boundary of Ilare Quarter.',
 referenceSource:'https://mapcarta.com/W1109946862',
};
type CmsLocationFields={id?:unknown;name?:unknown;address?:unknown;quarter?:unknown;mapQuery?:unknown;coordinates?:{lat?:unknown;lng?:unknown}};
function locationText(value:unknown,language:string):string{
 if(typeof value==='string')return value.trim();
 if(value&&typeof value==='object'){const local=value as Record<string,unknown>;return (typeof local[language]==='string'?String(local[language]):typeof local.en==='string'?local.en:'').trim();}
 return '';
}
const normalized=(value:unknown)=>String(value||'').normalize('NFD').replace(/[̀-ͯ]/g,'').trim().toLowerCase();
export function cmsMapLocation(section:string,record:CmsLocationFields,language='en'):Pick<MapPoint,'address'|'latitude'|'longitude'|'referenceNote'|'referenceSource'>{
 const address=[locationText(record.address,language),locationText(record.quarter,language)].filter(Boolean).join(', ')||locationText(record.mapQuery,language);
 const coordinates=validCoordinates(record.coordinates?.lat,record.coordinates?.lng);
 const ilare=section==='quarters'&&(normalized(record.id)==='ilare'||['ilare','ilare quarter','adugbo ilare'].includes(normalized(locationText(record.name,'en')))||normalized(locationText(record.name,'yo'))==='adugbo ilare');
 // Administrator-provided coordinates always replace the reference pin.
 if(coordinates)return {address:address||(ilare?'Ilare Quarter, Ilé-Ifẹ̀, Osun State, Nigeria':''),...coordinates};
 if(ilare)return {...ilareReference,address:address||ilareReference.address};
 return {address,latitude:null,longitude:null};
}
