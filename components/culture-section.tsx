import Link from 'next/link';
import type {ReactNode} from 'react';
import {ArrowRight,BookOpen} from '@/components/icons';
import {itemTitle,itemDescription,safeMediaUrl,cmsUrl} from '@/lib/cms';
import type {CultureRecord} from '@/lib/culture';
export function CultureHeading({title,description,href,linkLabel='Explore more'}:{title:string;description?:string;href?:string;linkLabel?:string}){
 return <div className="culture-heading"><div><h2>{title}</h2>{description&&<p>{description}</p>}</div>{href&&<Link href={href} className="culture-link">{linkLabel}<ArrowRight className="h-4 w-4"/></Link>}</div>;
}
export function CultureEmpty({children,href,label}:{children:ReactNode;href?:string;label?:string}){
 return <div className="culture-empty"><BookOpen className="h-7 w-7 text-primary/70"/><div><p>{children}</p>{href&&<Link className="culture-link mt-2" href={href}>{label||'Explore related content'}<ArrowRight className="h-4 w-4"/></Link>}</div></div>;
}
export function EditorialCard({data,language='en',fallback,children}:{data:CultureRecord;language?:string;fallback?:string;children?:ReactNode}){
 const title=itemTitle(data,language),image=safeMediaUrl(data.image||data.src)||safeMediaUrl(fallback),href=data.cmsSlug?cmsUrl(data.cmsSlug):'/content';
 return <article className="culture-editorial-card">{image&&<Link href={href} tabIndex={-1} aria-hidden="true"><img src={image} alt="" loading="lazy" className="aspect-[16/10] w-full object-cover"/></Link>}<div className="p-5 space-y-3"><Link href={href} className="block text-lg leading-snug font-semibold hover:text-primary">{title}</Link>{itemDescription(data,language)&&<p className="text-sm leading-relaxed text-muted-foreground line-clamp-3">{itemDescription(data,language)}</p>}{children}<Link href={href} className="culture-link text-sm">Read more<ArrowRight className="h-4 w-4"/></Link></div></article>;
}
