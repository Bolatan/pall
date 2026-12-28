'use client';
import {useLanguage} from '@/components/language-provider';
import Link from 'next/link';
import {HeroBackdrop} from '@/components/hero-backdrop';
import {RouteIcon} from '@/components/route-icon';
import {Button} from '@/components/ui/button';
export function CommerceHero({title,description,image,path}:{title:string;description:string;image:string;path:string}){
 const {language}=useLanguage();const translations:Record<string,[string,string]>={'/marketplace':['Ọjà àti iṣẹ́ agbègbè','Ra iṣẹ́ ọnà, aṣọ àti ọjà lọ́wọ́ àwọn olùtajà Ilé-Ifẹ̀.'],'/directory':['Àkọsílẹ̀ ilé iṣẹ́ agbègbè','Ṣàwárí àwọn oníṣẹ́, ilé ìtajà àti iṣẹ́ ní Ilé-Ifẹ̀.'],'/tourism':['Ìrìn-àjò àti àṣà','Ṣàwárí àwọn ibi ìtàn, amọ̀nà àti ìrírí àṣà ní Ilé-Ifẹ̀.']};const copy=language==='yo'?translations[path]:undefined;
 const links=[{href:'/marketplace',label:'Marketplace',yo:'Ọjà'},{href:'/directory',label:'Business directory',yo:'Àwọn ilé iṣẹ́'},{href:'/tourism',label:'Tourism & heritage',yo:'Ìrìn-àjò àti àṣà'},{href:'/vendor/dashboard',label:'Vendor & visitor workspace',yo:'Ibi iṣẹ́ olùtajà'}];
 return <><section className="hero-section relative overflow-hidden"><HeroBackdrop src={image} alt="Ilé-Ifẹ̀ heritage"/><div className="container relative z-10 px-4 py-12 md:py-16 lg:px-8"><p className="mb-3 inline-flex items-center gap-2 rounded-full border border-gold/60 bg-primary px-3 py-1 text-sm font-medium text-gold"><RouteIcon href={path}/>Ilé-Ifẹ̀</p><h1 className="max-w-4xl font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">{copy?.[0]||title}</h1><p className="mt-3 max-w-2xl text-base leading-relaxed text-white/95 md:text-lg">{copy?.[1]||description}</p></div></section><nav aria-label="Marketplace and tourism" className="border-b bg-card"><div className="container flex flex-wrap items-center gap-2 px-4 py-3 lg:px-8">{links.map(l=><Button key={l.href} variant={l.href===path?'default':'outline'} size="sm" asChild><Link href={l.href} aria-current={l.href===path?'page':undefined} className="gap-2"><RouteIcon href={l.href}/>{language==='yo'?l.yo:l.label}</Link></Button>)}</div></nav></>;
}
