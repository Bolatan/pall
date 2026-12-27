import type {AccountStatus,MembershipStatus,UserRole} from './types';
export const managedRoles:UserRole[]=['USER','MEMBER','CHIEF','CONTENT_EDITOR','UNION_OFFICER','PALACE_ADMIN','VENDOR'];
export const membershipStatuses:MembershipStatus[]=['PENDING','APPROVED','REJECTED'];
export const accountStatuses:AccountStatus[]=['enabled','disabled','deleted'];
// Existing records have no accountStatus/authVersion. Treat them as enabled, version zero.
export const accountEnabled=(u:{accountStatus?:unknown}|null|undefined)=>!!u&&(u.accountStatus==null||u.accountStatus==='enabled');
export function versionOf(u:unknown){const v=(u as {authVersion?:unknown}|null|undefined)?.authVersion;return typeof v==='number'&&Number.isSafeInteger(v)&&v>=0?v:0;}
export const versionFilter=(v:number)=>({authVersion:v===0?{$in:[null,0]}:v});
export const enabledFilter={accountStatus:{$in:[null,'enabled' as const]}};
export const normalizeMembershipRole=(role:UserRole,status:MembershipStatus):UserRole=>role==='USER'&&status==='APPROVED'?'MEMBER':role==='MEMBER'&&status!=='APPROVED'?'USER':role;
export const canManageAccount=(actor:{id:string;role:UserRole},target:{id:string;role:UserRole})=>actor.role==='SUPER_ADMIN'&&actor.id!==target.id&&target.role!=='SUPER_ADMIN';
