'use client';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {getModule} from '@/lib/hub/catalog';
import {ChevronRight} from '@/components/icons';
export function PublicBreadcrumbs(){
 const path=usePathname();if(!path||path.startsWith('/admin'))return null;
 const seg=path.split('/').filter(Boolean);if(seg.length<2||seg[0]==='content')return null;
 const parent=seg[0]==='hub'?{label:'Community Hub',href:'/hub'}:seg[0]==='marketplace'?{label:'Marketplace',href:'/marketplace'}:null;if(!parent)return null;const label=seg[0]==='hub'?(getModule(seg[1])?.title||({ticketing:'Events & tickets',summary:'Community insights',assistant:'Ife guide',my:'My activity',payments:'Payments',membership:'Membership'} as Record<string,string>)[seg[1]]||seg[1].replaceAll('-',' ')):seg[1]==='vendors'?'Vendor directory':seg[1].replaceAll('-',' ');
 return <nav aria-label="Breadcrumb" className="container px-4 py-2 text-xs sm:text-sm flex items-center flex-wrap gap-1 text-muted-foreground"><Link href="/" className="hover:underline">Home</Link><ChevronRight aria-hidden="true" className="h-3 w-3"/><Link href={parent.href} className="hover:underline">{parent.label}</Link><ChevronRight aria-hidden="true" className="h-3 w-3"/><span aria-current={seg.length===2?'page':undefined}>{label}</span>{seg.length>2&&<><ChevronRight aria-hidden="true" className="h-3 w-3"/><span aria-current="page">Details</span></>}</nav>;
}
