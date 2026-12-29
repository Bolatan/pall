import type {Metadata} from 'next';
import {IfeDirectoryPage} from '@/components/ife-showcase';
export const metadata:Metadata={title:'Prominent individuals of Ilé-Ifẹ̀',description:'Explore people with documented connections to Ilé-Ifẹ̀.'};
export default function Page(){return <IfeDirectoryPage section="prominentPeople"/>;}
