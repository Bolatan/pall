import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import {loginPath} from '@/lib/auth/return-path';
// A missing access cookie may mean an expired short-lived token, not a
// signed-out visitor. The sign-in page restores the refresh session first.
export function middleware(request: NextRequest) {
 const from=request.nextUrl.pathname+request.nextUrl.search;
 if(!request.cookies.get('pall_access')?.value){
  return NextResponse.redirect(new URL(loginPath(from),request.url));
 }
 const headers=new Headers(request.headers);
 // Overwrite any client-supplied header; only admin path/query is forwarded.
 headers.set('x-pall-admin-path',from);
 return NextResponse.next({request:{headers}});
}
export const config={matcher:['/admin/:path*']};
