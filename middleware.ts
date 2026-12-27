import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
// A missing cookie can be rejected at the edge; authoritative role/session
// validation happens in the Node.js admin layout and every admin API.
export function middleware(request: NextRequest) {
 if(!request.cookies.get('pall_access')?.value){
  const url=request.nextUrl.clone();url.pathname='/login';url.search='';
  return NextResponse.redirect(url);
 }
 return NextResponse.next();
}
export const config={matcher:['/admin/:path*']};
