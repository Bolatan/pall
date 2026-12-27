'use client';
import React,{createContext,useContext,useState,useEffect,useCallback} from 'react';
import type { UserPublic,Session } from '@/lib/auth/types';
interface AuthContextType {user:UserPublic|null;session:Session|null;isLoading:boolean;login:(identifier:string,password:string)=>Promise<{requiresVerification:boolean}>;register:(data:{email?:string;phone?:string;password:string;name:string;quarter?:string})=>Promise<void>;verifyOtp:(identifier:string,code:string)=>Promise<void>;logout:()=>Promise<void>;refreshAuth:()=>Promise<void>;getAuthHeader:()=>Record<string,string>;}
const AuthContext=createContext<AuthContextType|undefined>(undefined);
async function post(path:string,body:object={}){const res=await fetch('/api/auth/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store'});const json=await res.json();if(!res.ok)throw new Error(json.error||'Request failed');return json;}
export function AuthProvider({children}:{children:React.ReactNode}){
 const [user,setUser]=useState<UserPublic|null>(null),[session,setSession]=useState<Session|null>(null),[isLoading,setIsLoading]=useState(true);
 const save=useCallback((data:{user?:UserPublic;session?:Session})=>{setUser(data.user||data.session?.user||null);setSession(data.session||null);},[]);
 const refreshAuth=useCallback(async()=>{try{const res=await fetch('/api/auth/me',{cache:'no-store'});if(res.ok){const data=await res.json();setUser(data.user);}else save(await post('refresh'));}catch{setUser(null);setSession(null);}},[save]);
 useEffect(()=>{localStorage.removeItem('igbe_laara_ikorodu_auth_session');refreshAuth().finally(()=>setIsLoading(false));},[refreshAuth]);
 useEffect(()=>{if(!user)return;const timer=setInterval(()=>void refreshAuth(),10*60*1000);return()=>clearInterval(timer);},[user?.id,refreshAuth]);
 const login=async(identifier:string,password:string)=>{const data=await post('login',{identifier,password});if(!data.requiresVerification)save(data);return {requiresVerification:!!data.requiresVerification};};
 const register=async(data:{email?:string;phone?:string;password:string;name:string;quarter?:string})=>{await post('register',data);};
 const verifyOtp=async(identifier:string,code:string)=>{save(await post('verify-otp',{identifier,code}));};
 const logout=async()=>{try{await post('logout');}finally{save({});}};
 const getAuthHeader=useCallback(()=>({}),[]);
 return <AuthContext.Provider value={{user,session,isLoading,login,register,verifyOtp,logout,refreshAuth,getAuthHeader}}>{children}</AuthContext.Provider>;
}
export function useAuth(){const ctx=useContext(AuthContext);if(!ctx)throw new Error('Auth provider required');return ctx;}
