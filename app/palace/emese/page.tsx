import type {Metadata} from 'next';
import {PalacePersonDirectory} from '@/components/palace-person-directory';
export const metadata:Metadata={title:"Emese of Ilé-Ifẹ̀",description:"Traditional palace attendants and their roles."};
export default function Page(){return <PalacePersonDirectory section="emese"/>;}
