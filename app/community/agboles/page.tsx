import type {Metadata} from 'next';
import {IfeDirectoryPage} from '@/components/ife-showcase';
export const metadata:Metadata={title:'Agboles of Ilé-Ifẹ̀',description:'Explore documented family compounds of Ilé-Ifẹ̀.'};
export default function Page(){return <IfeDirectoryPage section="agboles"/>;}
