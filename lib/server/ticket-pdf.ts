import QRCode from 'qrcode';
import type {EventTicket} from '@/lib/hub/ticketing';

// Single-page, vector QR PDF. No external image service or file storage needed.
const ascii=(s:unknown)=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\x20-\x7e]/g,'?');
const literal=(s:unknown)=>ascii(s).replace(/[\\()]/g,'\\$&');
export function ticketPdf(t:EventTicket){
  const qr=QRCode.create(t.code,{errorCorrectionLevel:'M'}).modules, scale=3, size=(qr.size+8)*scale;
  const x=48,y=114, commands:string[]=['0.063 0.22 0.165 rg 0 319 432 113 re f','0.788 0.643 0.361 rg 0 315 432 4 re f','1 1 1 rg'];
  // Aso-oke-inspired geometric border is vector-only and outside QR/text areas.
  commands.push('0.788 0.643 0.361 rg');
  for(let i=0;i<36;i++){const xx=i*12;commands.push(`${xx} 425 6 7 re f`);}
  commands.push('0.063 0.22 0.165 rg');
  for(let i=0;i<36;i++){const xx=i*12+6;commands.push(`${xx} 425 6 7 re f`);}
  commands.push('1 1 1 rg');
  const text=(v:unknown,xx:number,yy:number,points=12)=>commands.push(`BT /F1 ${points} Tf ${xx} ${yy} Td (${literal(v)}) Tj ET`);
  const wrap=(v:string,limit=43)=>{const lines:string[]=[];let line='';for(const word of ascii(v).split(/\s+/)){if(line.length+word.length+1>limit&&line){lines.push(line);line='';}line+=(line?' ':'')+word;}if(line)lines.push(line);return lines.slice(0,2).map(l=>l.slice(0,limit));};
  text('ILE-IFE | COMMUNITY PLATFORM',24,399,16);text('EVENT ADMISSION TICKET',24,377,12);
  wrap(t.title).forEach((l,i)=>text(l,24,354-i*17,14));
  commands.push('0.973 0.957 0.922 rg 0 0 432 315 re f','0.788 0.643 0.361 rg 14 17 404 2 re f','0.145 0.149 0.129 rg');text(t.category+' | Ticket '+t.sequence,24,293,16);
  text('Event date: '+(t.date||'See programme'),24,271);
  wrap('Venue: '+(t.venue||'See programme'),55).forEach((l,i)=>text(l,24,251-i*15,11));
  commands.push('1 1 1 rg',`${x} ${y} ${size} ${size} re f`,'0 0 0 rg');
  // QR row zero is top; a quiet zone of four modules surrounds it.
  // Place QR slightly lower if symbol size grows.
  for(let row=0;row<qr.size;row++)for(let col=0;col<qr.size;col++)if(qr.get(row,col))commands.push(`${x+(col+4)*scale} ${y+(qr.size+3-row)*scale} ${scale} ${scale} re f`);
  text('Present at the event entrance',205,193,11);text('One admission per ticket.',205,175,10);
  text('Keep this code private.',205,157,10);text('Admission is verified online.',205,139,10);
  text(t.code,24,87,11);text('Order: '+t.paymentRef,24,65,9);text('Valid only if payment and ticket status are confirmed.',24,43,9);
  const stream=commands.join('\n'),objs=[
    '<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 432 432] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    `<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}\nendstream`
  ];
  let doc='%PDF-1.4\n',offsets=[0];objs.forEach((o,i)=>{offsets.push(Buffer.byteLength(doc));doc+=`${i+1} 0 obj\n${o}\nendobj\n`;});
  const at=Buffer.byteLength(doc);doc+='xref\n0 '+offsets.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+at+'\n%%EOF\n';
  return Buffer.from(doc,'ascii');
}
