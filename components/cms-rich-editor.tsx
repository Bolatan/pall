'use client';
import {useRef,useEffect} from 'react';
import {sanitizeRichText} from '@/lib/cms';
export function RichEditor({value,onChange,label}:{value:string;onChange:(html:string)=>void;label:string}){
 const ref=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(ref.current)ref.current.innerHTML=sanitizeRichText(value);},[]);
 const change=()=>{if(ref.current)onChange(sanitizeRichText(ref.current.innerHTML));};
 const command=(name:string,arg?:string)=>{ref.current?.focus();document.execCommand(name,false,arg);change();};
 return <div className="rounded-lg border bg-background overflow-hidden"><div className="flex flex-wrap gap-1 border-b bg-muted/50 p-2" role="toolbar" aria-label={'Formatting '+label}>
 {([['bold','Bold'],['italic','Italic'],['underline','Underline'],['insertUnorderedList','Bullets'],['insertOrderedList','Numbered list'],['formatBlock','Heading','h2'],['formatBlock','Quote','blockquote'],['removeFormat','Clear format']] as string[][]).map(([cmd,text,arg])=><button key={text} type="button" onMouseDown={e=>e.preventDefault()} className="rounded border bg-card px-2 py-1 text-xs font-semibold hover:bg-muted" onClick={()=>command(cmd,arg)}>{text}</button>)}
 </div><div ref={ref} role="textbox" aria-multiline="true" aria-label={label} contentEditable suppressContentEditableWarning onInput={change} onPaste={e=>{e.preventDefault();document.execCommand('insertText',false,e.clipboardData.getData('text/plain'));change();}} className="min-h-[150px] p-3 outline-none focus:ring-2 focus:ring-primary [&_ul]:list-disc [&_ol]:list-decimal [&_ul]:pl-6 [&_ol]:pl-6 [&_h2]:text-xl [&_h2]:font-bold [&_blockquote]:border-l-4 [&_blockquote]:pl-3"/></div>;
}
