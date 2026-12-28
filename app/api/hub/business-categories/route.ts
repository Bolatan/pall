import {NextResponse} from 'next/server';
import {listBusinessCategories} from '@/lib/server/business-categories';
import {failure} from '@/lib/server/db';
export const dynamic='force-dynamic';
export async function GET(){try{return NextResponse.json({categories:await listBusinessCategories()},{headers:{'Cache-Control':'no-store'}});}catch(e){return failure(e);}}
