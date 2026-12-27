'use client';
import React from 'react';
import {useLanguage} from '@/components/language-provider';
import { ifeImageCredits, officialPalaceContactUrl } from '@/lib/ife-theme';
export default function Credits(){
 const {language}=useLanguage();
 return <div className="container mx-auto max-w-3xl px-5 py-10"><h1 className="mb-4 text-3xl font-bold text-primary">Credits</h1>
        <div className="text-sm leading-8">
          {language === 'en' ? 'Historical references and image credits: ' : 'Orísun ìtàn àti fọ́tò: '}
          <a className="underline" href="https://www.osunstate.gov.ng/ile-ife/" target="_blank" rel="noreferrer">Osun State</a>{' · '}
          <a className="underline" href="https://www.oonirisa.org/biography" target="_blank" rel="noreferrer">Ooni biography</a>{' · '}
          <a className="underline" href="https://unhabitat.org/sites/default/files/2020/09/ile-ife_print_final.pdf" target="_blank" rel="noreferrer">UN-Habitat</a>{' · '}
          {ifeImageCredits.map((credit) => (
            <React.Fragment key={credit.image}>
              <a className="underline" href={credit.source} target="_blank" rel="noreferrer">{credit.subject}: {credit.author}</a>{' ('}
              <a className="underline" href={credit.licenseUrl} target="_blank" rel="noreferrer">{credit.license}</a>{') · '}
            </React.Fragment>
          ))}
          {language === 'en' ? 'Images are resized, converted to WebP and may be cropped for display.' : 'A ti ṣe àtúnṣe ìwọ̀n fọ́tò àti WebP fún àfihàn.'}
        </div>
 </div>;
}
