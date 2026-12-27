// Never use an untrusted sign-in return URL as an external redirect.
export function safeReturnPath(raw:string|null|undefined,fallback='/dashboard'){
 if(!raw||!raw.startsWith('/')||raw.startsWith('//')||/[\\\u0000-\u001f\u007f]/.test(raw))return fallback;
 try{
  const u=new URL(raw,'https://local.invalid'),decoded=decodeURIComponent(u.pathname);
  if(u.origin!=='https://local.invalid'||decoded.startsWith('//')||/[\\\u0000-\u001f\u007f]/.test(decoded)||/^\/(?:login|register|verify-otp|forgot-password|reset-password)(?:\/|$)/i.test(decoded))return fallback;
  return u.pathname+u.search+u.hash;
 }catch{return fallback;}
}
export function loginPath(path:string){return '/login?from='+encodeURIComponent(safeReturnPath(path));}
