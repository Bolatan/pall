import {NextResponse} from 'next/server';
import {database,failure,HttpError,cleanText,sameOrigin} from '@/lib/server/db';
import {rateLimit,actorFor} from '@/lib/server/auth';
import {sanitizeHistory} from '@/lib/hub/ai-assistant';
import {answerCommunityQuestion} from '@/lib/server/community-assistant';
import {recordAssistantMode} from '@/lib/server/groq-assistant';
export const dynamic='force-dynamic';
export const runtime='nodejs';
export const maxDuration=45;
export async function POST(req:Request){try{
 sameOrigin(req);
 const user=await actorFor(req,false);
 await rateLimit('assistant:'+(user?.id||'public'),user?30:60,60);
 await rateLimit('assistant:global',300,60);
 const body=await req.json(),question=cleanText(body?.question,500);
 if(!question)throw new HttpError(400,'Enter a question.');
 const db=await database();
 const result=await answerCommunityQuestion(db,question,sanitizeHistory(body.history),body.language==='yo'?'yo':'en');
 await recordAssistantMode(db,result.mode);
 return NextResponse.json(result,{headers:{'Cache-Control':'no-store'}});
}catch(e){return failure(e);}}
