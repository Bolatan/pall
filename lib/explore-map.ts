import {findQuarterReference,locationText,matchesReferenceCoordinates} from './quarter-locations';
export type MapPoint={id:string;name:string;category:'landmark'|'business'|'quarter';description:string;address:string;href:string;latitude:number|null;longitude:number|null;quarter?:string;referenceNote?:string;referenceSource?:string};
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


type CmsLocationFields={referenceNote?:unknown;mapReferenceSource?:unknown;id?:unknown;name?:unknown;address?:unknown;quarter?:unknown;mapQuery?:unknown;coordinates?:{lat?:unknown;lng?:unknown}};
export function cmsMapLocation(section:string,record:CmsLocationFields,language='en'):Pick<MapPoint,'address'|'latitude'|'longitude'|'referenceNote'|'referenceSource'>{
 const address=[locationText(record.address,language),locationText(record.quarter,language)].filter(Boolean).join(', ')||locationText(record.mapQuery,language);
 const coordinates=validCoordinates(record.coordinates?.lat,record.coordinates?.lng);
 const ref=section==='quarters'?findQuarterReference(record):undefined;
 if(ref&&(!coordinates||matchesReferenceCoordinates(ref,coordinates)))return {address:address||locationText(ref.address,language),latitude:ref.coordinates.lat,longitude:ref.coordinates.lng,referenceNote:ref.referenceNote,referenceSource:ref.mapReferenceSource};
 if(coordinates&&section==='landmarks')return {address,...coordinates,referenceNote:locationText(record.referenceNote,language),referenceSource:locationText(record.mapReferenceSource,language)};
 if(coordinates)return {address:address||(ref?ref.name.en+', Ilé-Ifẹ̀, Osun State, Nigeria':''),...coordinates};
 return {address,latitude:null,longitude:null,...(section==='landmarks'?{referenceNote:locationText(record.referenceNote,language)}:{})};
}
