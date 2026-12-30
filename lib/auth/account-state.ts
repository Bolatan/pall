import type {AccountStatus,MembershipStatus,UserRole} from './types';
export const managedRoles:UserRole[]=['USER','MEMBER','CHIEF','CONTENT_EDITOR','NEWS_AUTHOR','UNION_OFFICER','PALACE_ADMIN','VENDOR'];
export const rolePriority:UserRole[]=['SUPER_ADMIN','PALACE_ADMIN','UNION_OFFICER','CONTENT_EDITOR','CHIEF','VENDOR','NEWS_AUTHOR','MEMBER','USER'];
export type RoleIdentity={role?:UserRole;roles?:readonly UserRole[]};
export function rolesFor(user?:RoleIdentity|null):UserRole[]{
 const assigned=user?.roles;
 const values=[user?.role,...(Array.isArray(assigned)?assigned:[])];
 return rolePriority.filter(role=>values.includes(role));
}
export const hasAnyRole=(user:RoleIdentity|null|undefined,allowed:readonly string[])=>rolesFor(user).some(role=>allowed.includes(role));
export const primaryRole=(roles:readonly UserRole[]):UserRole=>rolePriority.find(role=>roles.includes(role))||'USER';
export function normalizedManagedRoles(raw:unknown,status:MembershipStatus):UserRole[]|null{
 if(!Array.isArray(raw)||!raw.length||raw.length>managedRoles.length||raw.some(role=>!managedRoles.includes(role)))return null;
 const roles=raw.map(role=>normalizeMembershipRole(role,status));
 return rolePriority.filter(role=>roles.includes(role));
}
export const membershipStatuses:MembershipStatus[]=['PENDING','APPROVED','REJECTED'];
export const accountStatuses:AccountStatus[]=['enabled','disabled','deleted'];
// Existing records have no accountStatus/authVersion. Treat them as enabled, version zero.
export const accountEnabled=(u:{accountStatus?:unknown}|null|undefined)=>!!u&&(u.accountStatus==null||u.accountStatus==='enabled');
export function versionOf(u:unknown){const v=(u as {authVersion?:unknown}|null|undefined)?.authVersion;return typeof v==='number'&&Number.isSafeInteger(v)&&v>=0?v:0;}
export const versionFilter=(v:number)=>({authVersion:v===0?{$in:[null,0]}:v});
export const enabledFilter={accountStatus:{$in:[null,'enabled' as const]}};
export const normalizeMembershipRole=(role:UserRole,status:MembershipStatus):UserRole=>role==='USER'&&status==='APPROVED'?'MEMBER':role==='MEMBER'&&status!=='APPROVED'?'USER':role;
export const canManageAccount=(actor:RoleIdentity&{id:string},target:RoleIdentity&{id:string})=>hasAnyRole(actor,['SUPER_ADMIN'])&&actor.id!==target.id&&!hasAnyRole(target,['SUPER_ADMIN']);
