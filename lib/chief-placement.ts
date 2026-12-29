// Public presentation only: keep the CMS identity, approval and history unchanged.
function normalized(value:any){
 const v=typeof value==='string'?value:value?.en||value?.yo||'';
 return String(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
}
export function quarterChiefPlacement(row:Record<string,any>):'ilode'|'ilare'|'iraye'|undefined{
 const id=normalized(row.id),name=normalized(row.name),title=normalized(row.title),quarter=normalized(row.quarter);
 if(id==='sourcedobaloran'||title==='obaloranofilode'||name==='obaloran'&&['ilode','ilodequarter'].includes(quarter))return 'ilode';
 if(id==='sourcedwasin'||title==='wasinofilare'||['wasin','waasin'].includes(name)&&['ilare','ilarequarter'].includes(quarter))return 'ilare';
 if(id==='sourcedobalaaye'||title==='obalaayeofiraye'||name==='obaeludojatemitopeelugbemi'&&['iraye','irayequarter'].includes(quarter))return 'iraye';
 return undefined;
}
export function quarterPlacementKey(row:Record<string,any>){
 const id=normalized(row.id),name=normalized(row.name);
 if(id==='ilode'||id==='quarterilode'||name==='ilodequarter'||name==='ilode')return 'ilode';
 if(id==='ilare'||id==='quarterilare'||name==='ilarequarter'||name==='ilare')return 'ilare';
 if(id==='iraye'||id==='quarteriraye'||name==='irayequarter'||name==='iraye')return 'iraye';
 return undefined;
}
