import type {Metadata} from 'next';
import {PalaceDepartments} from '@/components/palace-departments';
export const metadata:Metadata={title:'Palace Departments',description:'Explore the departments of the Ooni’s Palace, their heads and supporting staff.'};
export default function Page(){return <PalaceDepartments/>;}
