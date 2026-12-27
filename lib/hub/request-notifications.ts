// Transactional notification templates shared by all Hub request types.
// Use the stored record and catalog, never a label submitted by a reviewer.
import {getKind,getModule,type HubRecord,type HubAction} from './catalog';

const line=(v:unknown,max=180)=>typeof v==='string'?v.replace(/[\x00-\x1f\x7f]+/g,' ').replace(/\s+/g,' ').trim().slice(0,max):'';
const labelStatus=(status:string)=>({pending:'Pending review',approved:'Approved',rejected:'Rejected',in_progress:'In progress',resolved:'Resolved',archived:'Archived',withdrawn:'Withdrawn'} as Record<string,string>)[status]||'Updated';
const statusPhrase=(status:string)=>({pending:'is awaiting review',approved:'has been approved',rejected:'has been rejected',in_progress:'is in progress',resolved:'has been resolved',archived:'has been archived',withdrawn:'has been withdrawn'} as Record<string,string>)[status]||'has been updated';
const actionLabels:Record<string,string>={apply:'Application',rsvp:'Event RSVP',book:'Booking request',volunteer:'Volunteer registration',join:'Participation request',enquire:'Enquiry',comment:'Comment',vote:'Vote'};
const kindLabel=(kind:string)=>kind==='audience'?'Royal audience / appointment request':getKind(kind)?.label||'Community request';
// Only an explicitly supported, non-private, fixed-choice category may be included.
// Never put free-text purpose, private contact, attachments or reviewer notes in mail.
function category(record:Pick<HubRecord,'kind'|'fields'>){
 const f=getKind(record.kind)?.fields.find(f=>f.key==='category'&&f.type==='select'&&!f.private);
 const value=record.fields?.category;
 return typeof value==='string'&&f?.options?.includes(value)?{label:f.label,value}:null;
}
function trackingLink(site:unknown,recordId?:string){
 if(typeof site!=='string'||!site)return '';
 try{
  const u=new URL(site);
  if(u.protocol!=='https:'||u.username||u.password)return '';
  // The canonical configured origin, never a value from a request or notification.
  const link=new URL('/hub/my',u.origin);
  if(recordId)link.searchParams.set('record',recordId);
  return link.href;
 }catch{return '';}
}
function lagosAppointment(value?:string){
 if(!value)return '';
 const date=new Date(value);
 if(!Number.isFinite(date.getTime()))return '';
 return new Intl.DateTimeFormat('en-NG',{timeZone:'Africa/Lagos',weekday:'long',day:'numeric',month:'long',year:'numeric',hour:'numeric',minute:'2-digit',hour12:true}).format(date)+' (WAT)';
}
const signoff='Kind regards,\nIlé-Ifẹ̀ Community Platform';
const nextStep=(site:unknown,recordId?:string)=>{
 const url=trackingLink(site,recordId);
 return 'Sign in to My activity to view the full details and any next steps.'+(url?'\n'+url:'');
};
type RecordInfo=Pick<HubRecord,'id'|'kind'|'title'|'fields'>;
function recordInfo(record:RecordInfo){
 const kind=kindLabel(record.kind),module=getModule(getKind(record.kind)?.module||'')?.title,selected=category(record);
 return [
  'Request type: '+kind,
  ...(module?['Module: '+module]:[]),
  ...(line(record.title)?['Request title: '+line(record.title)]:[]),
  ...(selected?[selected.label+': '+selected.value]:[])
 ];
}
export function requestStatusNotification(record:RecordInfo,status:string,opts:{site?:string;appointmentAt?:string;rescheduled?:boolean}={}){
 const kind=kindLabel(record.kind),state=labelStatus(status),rescheduled=record.kind==='audience'&&status==='approved'&&opts.rescheduled===true;
 const appointment=record.kind==='audience'&&status==='approved'?lagosAppointment(opts.appointmentAt):'';
 const heading=rescheduled?'Appointment rescheduled':state;
 const sentence=rescheduled?'Your royal audience appointment has been rescheduled.':'Your '+kind.toLowerCase()+' '+statusPhrase(status)+'.';
 const body=['Dear community member,','',sentence,'',...recordInfo(record),'Status: '+state,...(rescheduled?['Update: Appointment rescheduled']:[]),...(appointment?['Confirmed appointment: '+appointment]:[]),'Reference: '+line(record.id,100),'',nextStep(opts.site,record.id),'',signoff].join('\n');
 return {subject:'Ilé-Ifẹ̀ | '+kind+' — '+heading,body};
}
export function audienceReceiptNotification(record:RecordInfo,site?:string){
 return {subject:'Ilé-Ifẹ̀ | Royal audience / appointment request — Received',body:['Dear community member,','','Your royal audience / appointment request has been received. It is awaiting review and does not yet confirm an appointment.','',...recordInfo(record),'Status: Pending review','Reference: '+line(record.id,100),'',nextStep(site,record.id),'',signoff].join('\n')};
}
export function actionStatusNotification(record:RecordInfo,action:Pick<HubAction,'id'|'action'>,status:string,site?:string){
 const type=actionLabels[action.action]||'Request',kind=kindLabel(record.kind),module=getModule(getKind(record.kind)?.module||'')?.title,selected=category(record),state=labelStatus(status);
 return {subject:'Ilé-Ifẹ̀ | '+type+' — '+kind+' — '+state,body:['Dear community member,','','Your '+type.toLowerCase()+' '+statusPhrase(status)+'.','','Request type: '+type,'Related listing type: '+kind,...(module?['Module: '+module]:[]),...(line(record.title)?['Related listing: '+line(record.title)]:[]),...(selected?[selected.label+': '+selected.value]:[]),'Status: '+state,'Reference: '+line(action.id,100),'Listing reference: '+line(record.id,100),'',nextStep(site),'',signoff].join('\n')};
}
