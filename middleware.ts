import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import {legacyCommerceHref,isCommerceModule} from '@/lib/commerce-routes';
import {legacyFestivalHref} from '@/lib/event-routes';
import {loginPath} from '@/lib/auth/return-path';
// A missing access cookie may mean an expired short-lived token, not a
// signed-out visitor. The sign-in page restores the refresh session first.
export function middleware(request: NextRequest) {
 // Redirect legacy commerce paths before React streaming starts. Preserve query
 // parameters/deep links and keep API URLs and admin authentication unchanged.
 const path=request.nextUrl.pathname,parts=path.split('/').filter(Boolean);
 const params:Record<string,string|string[]>=Object.create(null);
 request.nextUrl.searchParams.forEach((value,key)=>{const current=params[key];params[key]=current===undefined?value:Array.isArray(current)?[...current,value]:[current,value];});
 if(path==='/hub/festival')return NextResponse.redirect(new URL(legacyFestivalHref(params),request.url));
 if(parts.length===2&&parts[0]==='hub'&&isCommerceModule(parts[1]))return NextResponse.redirect(new URL(legacyCommerceHref(parts[1],params),request.url));
 if(path==='/marketplace'){
  const tab=request.nextUrl.searchParams.get('tab');
  if(tab&&['tours','landmarks','directory','vendor','admin'].includes(tab))return NextResponse.redirect(new URL(legacyCommerceHref('marketplace',params),request.url));
  return NextResponse.next();
 }
 const from=request.nextUrl.pathname+request.nextUrl.search;
 if(!request.cookies.get('pall_access')?.value){
  return NextResponse.redirect(new URL(loginPath(from),request.url));
 }
 const headers=new Headers(request.headers);
 // Overwrite any client-supplied header; only admin path/query is forwarded.
 headers.set('x-pall-admin-path',from);
 return NextResponse.next({request:{headers}});
}
export const config={matcher:['/admin/:path*','/marketplace','/hub/marketplace','/hub/tourism','/hub/directories','/hub/festival']};
