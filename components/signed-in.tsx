'use client';
import {useAuth} from '@/components/auth-provider';
/** Member tools (submit, book, pay) appear only after sign-in; public content needs no account. */
export function SignedIn({children}:{children:React.ReactNode}){return useAuth().user?<>{children}</>:null;}
