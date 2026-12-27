import {NextResponse} from 'next/server';
import QRCode from 'qrcode';
import {failure,sameOrigin,cleanText} from '@/lib/server/db';
import {ticketingView,getOwnTicket,checkIn} from '@/lib/server/ticketing';
import {ticketPdf} from '@/lib/server/ticket-pdf';
export const dynamic='force-dynamic';
export const runtime='nodejs';
export async function GET(req:Request){try{
  const q=new URL(req.url).searchParams,id=cleanText(q.get('ticket'),64);
  if(id){
    const ticket=await getOwnTicket(req,id),format=q.get('format');
    const buffer=format==='qr'?await QRCode.toBuffer(ticket.code,{margin:4,scale:5,errorCorrectionLevel:'M'}):ticketPdf(ticket);
    return new NextResponse(new Uint8Array(buffer),{headers:{'Content-Type':format==='qr'?'image/png':'application/pdf','Cache-Control':'private, no-store',...(format==='qr'?{}:{'Content-Disposition':`attachment; filename="Ife-ticket-${ticket.id}.pdf"`})}});
  }
  return NextResponse.json(await ticketingView(req),{headers:{'Cache-Control':'private, no-store'}});
}catch(e){return failure(e);}}
export async function POST(req:Request){try{sameOrigin(req);return NextResponse.json(await checkIn(req,await req.json()));}catch(e){return failure(e);}}
