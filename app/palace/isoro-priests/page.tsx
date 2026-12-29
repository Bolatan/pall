import type {Metadata} from 'next';
import {PalacePersonDirectory} from '@/components/palace-person-directory';
export const metadata:Metadata={title:"Isoro Priests of Ilé-Ifẹ̀",description:"Documented traditional priestly offices and profiles."};
export default function Page(){return <PalacePersonDirectory section="isoroPriests"/>;}
