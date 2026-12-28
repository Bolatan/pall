import type {Kind} from './catalog';
import type {UserRole} from '@/lib/auth/types';

export const approvalAdminRoles:UserRole[]=['SUPER_ADMIN','PALACE_ADMIN','UNION_OFFICER'];
export const approvalReviewerRoles:UserRole[]=[...approvalAdminRoles,'CONTENT_EDITOR','CHIEF'];
export const approvalRolesForKind=(kind:Kind):string[]=>['SUPER_ADMIN',...(kind.moderators??['PALACE_ADMIN','UNION_OFFICER','CONTENT_EDITOR'])];
export type ApprovalTarget={type:'record'|'action'|'membership'|'cms'|'refund'|'newsletter';id:string;recordId?:string;section?:string};
export function approvalReviewHref(target:ApprovalTarget,role:UserRole){
 if(target.type==='membership')return '/admin?tab=members';
 if(target.type==='cms')return '/admin/content?'+new URLSearchParams({section:target.section||'',item:target.id});
 if(target.type==='refund')return '/admin/operations/payments?'+new URLSearchParams({refund:target.id});
 if(target.type==='newsletter')return '/admin/announcements';
 const query=new URLSearchParams({record:target.recordId||target.id});
 if(target.type==='action')query.set('action',target.id);
 return (approvalAdminRoles.includes(role)?'/admin/operations/review':'/hub/review')+'?'+query;
}
export function approvalMessage(label:string,reference:string,href:string,site?:string){
 // No titles, personal details, attachments or submitted text leave the approval workspace.
 const subject='Approval required: '+label;
 let base='';try{const url=new URL(site||'');if(url.protocol==='https:'&&!url.username&&!url.password)base=url.origin;}catch{}
 const destination=base?base+href:'Sign in to the Ilé-Ifẹ̀ platform and open your approval queue.';
 return {subject,body:'A submission is awaiting your review.\n\nRequest type: '+label+'\nStatus: Pending approval\nReference: '+reference+'\n\n'+destination};
}
