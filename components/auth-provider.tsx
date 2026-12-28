'use client';
import React,{createContext,useContext,useState,useEffect,useCallback,useRef} from 'react';
import type { UserPublic,Session } from '@/lib/auth/types';
type VerificationPurpose='activation'|'mfa';
interface AuthContextType {user:UserPublic|null;session:Session|null;isLoading:boolean;login:(identifier:string,password:string)=>Promise<{requiresVerification:boolean;verificationPurpose?:VerificationPurpose}>;register:(data:{email?:string;phone?:string;password:string;name:string;quarter?:string})=>Promise<void>;verifyOtp:(identifier:string,code:string)=>Promise<VerificationPurpose|undefined>;logout:()=>Promise<void>;refreshAuth:()=>Promise<boolean>;getAuthHeader:()=>Record<string,string>;}
const AuthContext=createContext<AuthContextType|undefined>(undefined);
async function post(path:string,body:object={}){const res=await fetch('/api/auth/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store'});const json=await res.json();if(!res.ok)throw new Error(json.error||'Request failed');return json;}
export function AuthProvider({children}:{children:React.ReactNode}){
 const [user,setUser]=useState<UserPublic|null>(null),[session,setSession]=useState<Session|null>(null),[isLoading,setIsLoading]=useState(true);
 const generation=useRef(0),flight=useRef<Promise<boolean>|null>(null);
 const save=useCallback((data:{user?:UserPublic;session?:Session})=>{generation.current++;setUser(data.user||data.session?.user||null);setSession(data.session||null);},[]);
 const refreshAuth=useCallback(()=>{
  if(flight.current)return flight.current;
  const epoch=generation.current;
  const me=()=>fetch('/api/auth/me',{cache:'no-store',credentials:'same-origin'});
  const restore=async()=>{
   if(epoch!==generation.current)return false;
   try{
    const res=await me();
    if(res.ok){const data=await res.json();if(epoch===generation.current){setUser(data.user);return !!data.user;}return false;}
    if(res.status!==401)return false; // network/database outage is not evidence of logout
    const renewal=await fetch('/api/auth/refresh',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}',credentials:'same-origin',cache:'no-store'});
    if(renewal.ok){const data=await renewal.json();if(epoch===generation.current){save(data);return !!(data.user||data.session?.user);}return false;}
    if(renewal.status!==401)return false;
    // A second browser tab may have rotated the shared refresh cookie.
    for(const delay of [250,500,1000]){
     await new Promise(resolve=>setTimeout(resolve,delay));
     const retry=await me();
     if(epoch!==generation.current)return false;
     if(retry.ok){const data=await retry.json();if(epoch===generation.current){setUser(data.user);return !!data.user;}return false;}
     if(retry.status!==401)return false;
    }
    if(epoch===generation.current)save({});
    return false;
   }catch{/* Keep the last known user during transient network failures. */return false;}
  };
  // Tabs share the cookie session. Serialize rotations, then recheck /me inside
  // the lock; a second tab should not consume the same refresh token.
  const locks=typeof navigator!=='undefined'?navigator.locks:undefined;
  const task=typeof locks?.request==='function'?locks.request('pall-auth-refresh',restore).catch(()=>restore()):restore();
  flight.current=task;void task.finally(()=>{if(flight.current===task)flight.current=null;});return task;
 },[save]);
 useEffect(()=>{try{localStorage.removeItem('igbe_laara_ikorodu_auth_session');}catch{}void refreshAuth().finally(()=>setIsLoading(false));},[refreshAuth]);
 useEffect(()=>{
  const active=()=>{if(document.visibilityState==='visible')void refreshAuth();};
  const timer=setInterval(()=>{if(user)void refreshAuth();},5*60*1000);
  window.addEventListener('focus',active);document.addEventListener('visibilitychange',active);
  return()=>{clearInterval(timer);window.removeEventListener('focus',active);document.removeEventListener('visibilitychange',active);};
 },[user?.id,refreshAuth]);
 const login=async(identifier:string,password:string)=>{const data=await post('login',{identifier,password});if(!data.requiresVerification)save(data);return {requiresVerification:!!data.requiresVerification,verificationPurpose:data.verificationPurpose==='activation'||data.verificationPurpose==='mfa'?data.verificationPurpose:undefined};};
 const register=async(data:{email?:string;phone?:string;password:string;name:string;quarter?:string})=>{await post('register',data);};
 const verifyOtp=async(identifier:string,code:string)=>{const data=await post('verify-otp',{identifier,code});save(data);return data.verificationPurpose==='activation'||data.verificationPurpose==='mfa'?data.verificationPurpose:undefined;};
 const logout=async()=>{try{await post('logout');}finally{save({});}};
 const getAuthHeader=useCallback(()=>({}),[]);
 return <AuthContext.Provider value={{user,session,isLoading,login,register,verifyOtp,logout,refreshAuth,getAuthHeader}}>{children}</AuthContext.Provider>;
}
export function useAuth(){const ctx=useContext(AuthContext);if(!ctx)throw new Error('Auth provider required');return ctx;}
