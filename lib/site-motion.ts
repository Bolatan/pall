/** Public editorial motion is intentionally separate from administrative workflows. */
export const revealSelector=[
 '.culture-heading','.culture-editorial-card','.culture-hero-tile','.culture-lineage-node',
 '.ife-quick-card','.ife-stat','.grid > .ife-card','.grid > a > .ife-card',
 '.grid > .culture-panel','article.culture-panel','[data-ife-reveal]'
].join(',');
export const publicMotionPath=(path:string)=>!/^\/(?:admin|dashboard|revenue|login|register|forgot-password|reset-password|verify-otp)(?:\/|$)/.test(path);
export const motionDelay=(position:number)=>Math.min(Math.max(0,position),4)*45;

/**
 * Progressive enhancement: content is visible before JS, with no IntersectionObserver,
 * and while off-screen. Only animate when a target actually enters the viewport.
 * New CMS records, filtered lists and switched tabs are picked up without polling.
 */
export function observeEditorialMotion(root:HTMLElement){
 if(typeof IntersectionObserver==='undefined'||typeof MutationObserver==='undefined')return ()=>{};
 const awaiting=new Set<Element>(),seen=new WeakSet<Element>();
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(!entry.isIntersecting)continue;
   const element=entry.target as HTMLElement;
   observer.unobserve(element);awaiting.delete(element);
   if(!root.contains(element)||seen.has(element))continue;
   seen.add(element);
   let previous=element.previousElementSibling,position=0;
   while(previous&&position<4){if(previous.matches(revealSelector))position++;else break;previous=previous.previousElementSibling;}
   element.style.setProperty('--ife-motion-delay',motionDelay(position)+'ms');
   element.classList.add('ife-in-view');
  }
 },{threshold:0.08});
 function targets(node:Node,fn:(el:Element)=>void){
  if(node.nodeType!==1)return;
  const el=node as Element;
  if(el.matches(revealSelector))fn(el);
  el.querySelectorAll(revealSelector).forEach(fn);
 }
 const watch=(el:Element)=>{
  if(seen.has(el)||awaiting.has(el)||el.classList.contains('ife-in-view')||el.closest('[data-ife-motion-off]'))return;
  awaiting.add(el);observer.observe(el);
 };
 const unwatch=(el:Element)=>{if(awaiting.delete(el))observer.unobserve(el);};
 targets(root,watch);
 const mutations=new MutationObserver(records=>{
  // Detach before attaching (React may move an existing DOM node in one batch).
  for(const r of records)r.removedNodes.forEach(n=>{awaiting.forEach(el=>{if(n===el||n.contains(el))unwatch(el);});});
  for(const r of records)r.addedNodes.forEach(n=>targets(n,watch));
 });
 mutations.observe(root,{childList:true,subtree:true});
 return ()=>{mutations.disconnect();observer.disconnect();awaiting.clear();};
}

// Explicit JS scrollIntoView options are not governed by CSS scroll-behavior.
export const preferredScrollBehavior=():ScrollBehavior=>typeof window!=='undefined'&&typeof window.matchMedia==='function'&&window.matchMedia('(prefers-reduced-motion: no-preference)').matches?'smooth':'auto';
