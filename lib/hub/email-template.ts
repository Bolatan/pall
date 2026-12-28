// All SMTP notifications render through this image-free, email-client-safe template.
// Content is always escaped plain text, not trusted HTML from a CMS or user.
export type EmailPresentation = 'standard' | 'verification' | 'password-reset' | 'newsletter';

const escape = (value:string) => value.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
const font = "Poppins, 'Segoe UI', Arial, sans-serif";
const paragraph = 'margin:0 0 16px;font-size:15px;line-height:1.7;overflow-wrap:anywhere;word-break:break-word;';
const labels = new Set(['Request type','Module','Request title','Purpose category','Category','Type','Related listing type','Related listing','Status','Update','Confirmed appointment','Reference','Listing reference','Item','Amount','Amount paid','Refund reference','Quantity','Ticket category','Event']);
const statusColors:Record<string,string>={'Approved':'#176143','Resolved':'#176143','Paid':'#176143','Confirmed':'#176143','Pending review':'#8a5a13','Pending approval':'#8a5a13','In progress':'#8a5a13','Rejected':'#a12626','Withdrawn':'#65564c','Archived':'#65564c'};

function originOf(site?:string){
 try{const url=new URL(site||'');return url.protocol==='https:'&&!url.username&&!url.password?url.origin:'';}catch{return '';}
}
function platformLink(raw:string,origin:string,presentation:EmailPresentation){
 try{
  if(!origin)return null;
  const url=new URL(raw);
  if(url.origin!==origin||url.protocol!=='https:'||url.username||url.password)return null;
  if(url.pathname==='/reset-password')return presentation==='password-reset'&&/^[a-f0-9]{64}$/.test(url.searchParams.get('token')||'')?{href:url.href,label:'Reset your password'}:null;
  const names:Record<string,string>={'/hub/my':'View my submissions','/hub/review':'Review request','/admin/operations/review':'Open moderation queue','/admin/content':'Review website content','/admin/operations/payments':'Review refund request','/admin/announcements':'Review newsletter','/admin':'Open administration dashboard','/revenue/invoice':'View payment receipt','/hub/ticketing':'View my tickets','/login':'Sign in','/hub/notifications':'Manage notification preferences'};
  const label=names[url.pathname]||(/^\/content\/[a-z0-9-]+$/i.test(url.pathname)?(presentation==='newsletter'?'Read the full story':'Read the full announcement'):/^\/hub\/(community|palace|festival|chiefs|development|opportunities)$/.test(url.pathname)&&/^[a-z0-9-]{1,64}$/i.test(url.searchParams.get('record')||'')?'Read the community update':'');
  return label?{href:url.href,label}:null;
 }catch{return null;}
}

/** The text alternative stays unchanged; only the HTML representation is generated here. */
export function renderEmailHtml(subject:string,body:string,options:{site?:string;presentation?:EmailPresentation}={}){
 const origin=originOf(options.site),presentation=options.presentation||'standard';
 const renderInline=(line:string)=>line.split(/(https:\/\/[^\s<>"']+)/g).map((part,i)=>{
  if(i%2===0)return escape(part);
  // Existing queued text may contain trailing sentence punctuation.
  const url=part.replace(/[.,;!?)]{1,}$/,'');
  const link=platformLink(url,origin,presentation);
  return link?'<a href="'+escape(link.href)+'" style="color:#245f49;text-decoration:underline;word-break:break-all;">'+escape(url)+'</a>'+escape(part.slice(url.length)):escape(part);
 }).join('');
 const blocks:string[]=[];
 let rows:string[]=[];
 const flushRows=()=>{if(rows.length){blocks.push('<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="width:100%;border:1px solid #e5dbc9;background:#f8f5ee;margin:0 0 20px;border-collapse:collapse;">'+rows.join('')+'</table>');rows=[];}};
 for(const raw of body.replace(/\r\n?/g,'\n').split('\n')){
  const line=raw.trim();
  if(!line){flushRows();continue;}
  if(presentation==='newsletter'&&line.startsWith('## ')){flushRows();blocks.push('<h2 style="margin:24px 0 8px;padding-top:15px;border-top:1px solid #e5dbc9;color:#103d2d;font-size:18px;line-height:1.4;">'+escape(line.slice(3))+'</h2>');continue;}
  const otp=presentation==='verification'&&line.match(/^Your verification code is (\d{6})\.(.*)$/);
  if(otp){
   flushRows();
   blocks.push('<p style="'+paragraph+'">Your verification code is:</p><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 18px;"><tr><td align="center" style="padding:22px 12px;background:#f5efe2;border:1px solid #d4ac58;color:#103d2d;font-size:32px;line-height:1.3;font-weight:700;letter-spacing:6px;">'+otp[1]+'</td></tr></table>');
   if(otp[2].trim())blocks.push('<p style="'+paragraph+'">'+escape(otp[2].trim())+'</p>');
   continue;
  }
  // Only same-origin, allowlisted platform routes turn into call-to-action buttons.
  const target=line.match(/^(?:(?:Receipt|Tickets|Reset your password):\s*)?(https:\/\/[^\s<>"']+)$/);
  const link=target&&platformLink(target[1],origin,presentation);
  if(link){
   flushRows();
   blocks.push('<table role="presentation" cellspacing="0" cellpadding="0" style="margin:4px 0 12px;"><tr><td bgcolor="#103d2d" style="border-radius:6px;"><a href="'+escape(link.href)+'" style="display:inline-block;padding:14px 24px;color:#ffffff;font-family:'+font.replace(/'/g,'&apos;')+';font-size:15px;line-height:1.3;font-weight:600;text-decoration:none;">'+escape(link.label)+'</a></td></tr></table><p style="margin:0 0 20px;color:#65564c;font-size:12px;line-height:1.5;overflow-wrap:anywhere;word-break:break-all;">If the button does not work, use this link:<br><a style="color:#245f49;" href="'+escape(link.href)+'">'+escape(link.href)+'</a></p>');
   continue;
  }
  const field=line.match(/^([^:]+):\s+(.+)$/);
  if(field&&labels.has(field[1])){
   const state=field[1]==='Status',color=state?statusColors[field[2]]:undefined;
   rows.push('<tr><td valign="top" width="37%" style="padding:11px 12px;border-bottom:1px solid #e5dbc9;color:#615448;font-size:13px;font-weight:600;">'+escape(field[1])+'</td><td valign="top" style="padding:11px 12px;border-bottom:1px solid #e5dbc9;font-size:14px;line-height:1.5;overflow-wrap:anywhere;word-break:break-word;'+(color?'font-weight:700;color:'+color+';':'')+'">'+escape(field[2])+'</td></tr>');
   continue;
  }
  flushRows();
  blocks.push('<p style="'+paragraph+'">'+renderInline(line)+'</p>');
 }
 flushRows();
 // Table layout and inline styling work even when clients strip CSS or block images.
 // No external assets, tracking pixels, remote fonts, or injected markup.
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+escape(subject)+'</title></head><body style="margin:0;padding:0;background:#f3eee5;color:#26251f;font-family:'+font.replace(/'/g,'&apos;')+';"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#f3eee5"><tr><td align="center" style="padding:24px 12px;"><!--[if mso]><table role="presentation" width="600" cellspacing="0" cellpadding="0"><tr><td><![endif]--><table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#ffffff" style="max-width:600px;width:100%;border:1px solid #e5dbc9;border-collapse:separate;"><tr><td bgcolor="#103d2d" style="padding:25px 28px;color:#ffffff;"><p style="margin:0 0 3px;font-size:24px;font-weight:700;line-height:1.3;letter-spacing:1px;">Ilé-Ifẹ̀</p><p style="margin:0;font-size:13px;color:#e8d29b;line-height:1.5;">Community Platform</p></td></tr><tr><td bgcolor="#c69a43" height="5" style="font-size:1px;line-height:5px;">&nbsp;</td></tr><tr><td style="padding:28px;"><h1 style="margin:0 0 23px;font-size:22px;line-height:1.4;color:#103d2d;overflow-wrap:anywhere;word-break:break-word;">'+escape(subject)+'</h1>'+blocks.join('')+'</td></tr><tr><td bgcolor="#f8f5ee" style="border-top:1px solid #e5dbc9;padding:20px 28px;color:#615448;font-size:12px;line-height:1.7;"><strong style="color:#103d2d;">Ilé-Ifẹ̀ Community Platform</strong><br>This is an automated platform notification. For assistance, use the contact channels on the website.'+(origin?'<br><a href="'+escape(origin+'/')+'" style="color:#245f49;text-decoration:underline;">Visit the community platform</a>':'')+'</td></tr></table><!--[if mso]></td></tr></table><![endif]--></td></tr></table></body></html>';
}
