'use client';
import {useEffect,useRef,useState} from 'react';
import {Button} from '@/components/ui/button';
import {ChevronLeft,ChevronRight,Plus,Minus} from '@/components/icons';
import {safeMediaUrl} from '@/lib/cms';

const vertex='attribute vec2 pos; varying vec2 uv; void main(){uv=pos;gl_Position=vec4(pos,0.,1.);}';
const fragment=`precision mediump float;
varying vec2 uv; uniform sampler2D photo; uniform vec3 camera; uniform float aspect;
void main(){
 vec3 ray=normalize(vec3(uv.x*aspect*camera.z,uv.y*camera.z,1.));
 float cp=cos(camera.y),sp=sin(camera.y),cy=cos(camera.x),sy=sin(camera.x);
 vec3 tilted=vec3(ray.x,ray.y*cp+ray.z*sp,ray.z*cp-ray.y*sp);
 vec3 d=vec3(tilted.x*cy+tilted.z*sy,tilted.y,tilted.z*cy-tilted.x*sy);
 vec2 p=vec2(fract(atan(d.x,d.z)/6.2831853+.5),.5-asin(clamp(d.y,-1.,1.))/3.14159265);
 gl_FragColor=texture2D(photo,p);
}`;
const clamp=(v:number,min:number,max:number)=>Math.max(min,Math.min(max,v));
export function SphericalTour({src,title,fallback}:{src:string;title:string;fallback:React.ReactNode}){
 const canvas=useRef<HTMLCanvasElement>(null),camera=useRef({yaw:0,pitch:0,zoom:.8}),draw=useRef<()=>void>(()=>{}),drag=useRef<{x:number;y:number;yaw:number;pitch:number}|null>(null);
 const [ready,setReady]=useState(false),[failed,setFailed]=useState(false);
 const url=safeMediaUrl(src);
 useEffect(()=>{
  const el=canvas.current;if(!el||!url)return;
  const gl=el.getContext('webgl',{alpha:false,antialias:true});
  if(!gl){setFailed(true);return;}
  let disposed=false,observer:ResizeObserver|undefined,program:WebGLProgram|null=null,buffer:WebGLBuffer|null=null,texture:WebGLTexture|null=null;
  const shaders:WebGLShader[]=[];
  const image=new Image();
  const shader=(type:number,source:string)=>{const s=gl.createShader(type);if(!s)throw Error('Shader unavailable');shaders.push(s);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error('Shader compilation failed');return s;};
  try{
   program=gl.createProgram();if(!program)throw Error('Program unavailable');
   gl.attachShader(program,shader(gl.VERTEX_SHADER,vertex));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Program unavailable');
   gl.useProgram(program);buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
   const pos=gl.getAttribLocation(program,'pos');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
   texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
   const cam=gl.getUniformLocation(program,'camera'),aspect=gl.getUniformLocation(program,'aspect');
   const render=()=>{if(disposed||!gl||!el||!image.complete||!image.naturalWidth)return;const w=Math.max(1,Math.floor(el.clientWidth*Math.min(devicePixelRatio,2))),h=Math.max(1,Math.floor(el.clientHeight*Math.min(devicePixelRatio,2)));if(el.width!==w||el.height!==h){el.width=w;el.height=h;}gl.viewport(0,0,w,h);const c=camera.current;gl.uniform3f(cam,c.yaw,c.pitch,c.zoom);gl.uniform1f(aspect,w/h);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);};
   image.crossOrigin='anonymous';image.onload=()=>{if(disposed)return;try{if(Math.abs(image.naturalWidth/image.naturalHeight-2)>.2||image.naturalWidth>gl.getParameter(gl.MAX_TEXTURE_SIZE))throw Error('Expected supported 2:1 panoramic image');gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);if(gl.getError()!==gl.NO_ERROR)throw Error('Texture unavailable');draw.current=render;observer=new ResizeObserver(render);observer.observe(el);render();setReady(true);}catch{setFailed(true);}};image.onerror=()=>{if(!disposed)setFailed(true);};image.src=url;
  }catch{setFailed(true);}
  const contextLost=(e:Event)=>{e.preventDefault();setFailed(true);};el.addEventListener('webglcontextlost',contextLost);
  return()=>{disposed=true;image.onload=null;image.onerror=null;draw.current=()=>{};observer?.disconnect();el.removeEventListener('webglcontextlost',contextLost);if(texture)gl.deleteTexture(texture);if(buffer)gl.deleteBuffer(buffer);if(program)gl.deleteProgram(program);shaders.forEach(s=>gl.deleteShader(s));};
 },[url]);
 function rotate(yaw:number,pitch=0){const c=camera.current;c.yaw=(c.yaw+yaw)%(Math.PI*2);c.pitch=clamp(c.pitch+pitch,-1.45,1.45);draw.current();}
 function zoom(by:number){camera.current.zoom=clamp(camera.current.zoom+by,.25,1.4);draw.current();}
 if(!url||failed)return <>{fallback}<p className="text-xs text-muted-foreground">Interactive 360° rendering is unavailable for this image or browser; the panoramic photo is shown instead.</p></>;
 return <figure className="culture-panel overflow-hidden"><div className="relative bg-black"><canvas ref={canvas} tabIndex={0} aria-label={'360 degree tour of '+title+'. Arrow keys rotate; plus and minus zoom.'} onKeyDown={e=>{const actions:Record<string,()=>void>={ArrowLeft:()=>rotate(-.22),ArrowRight:()=>rotate(.22),ArrowUp:()=>rotate(0,.18),ArrowDown:()=>rotate(0,-.18),'+':()=>zoom(-.1),'=':()=>zoom(-.1),'-':()=>zoom(.1)};if(actions[e.key]){e.preventDefault();actions[e.key]();}}} onPointerDown={e=>{drag.current={x:e.clientX,y:e.clientY,yaw:camera.current.yaw,pitch:camera.current.pitch};e.currentTarget.setPointerCapture(e.pointerId);}} onPointerMove={e=>{if(drag.current){camera.current.yaw=drag.current.yaw-(e.clientX-drag.current.x)*.006;camera.current.pitch=clamp(drag.current.pitch+(e.clientY-drag.current.y)*.006,-1.45,1.45);draw.current();}}} onPointerUp={()=>{drag.current=null;}} onPointerCancel={()=>{drag.current=null;}} className="block w-full aspect-[16/10] cursor-grab active:cursor-grabbing touch-none"/>{!ready&&<div className="absolute inset-0 grid place-items-center text-white text-sm" role="status">Loading 360° tour…</div>}</div><figcaption className="p-3 flex flex-wrap items-center gap-2"><span className="mr-auto text-sm font-medium">360° virtual tour · drag to rotate</span><Button variant="outline" size="icon" disabled={!ready} aria-label="Turn left" onClick={()=>rotate(-.25)}><ChevronLeft className="h-4 w-4"/></Button><Button variant="outline" size="icon" disabled={!ready} aria-label="Turn right" onClick={()=>rotate(.25)}><ChevronRight className="h-4 w-4"/></Button><Button variant="outline" size="icon" disabled={!ready} aria-label="Zoom in" onClick={()=>zoom(-.1)}><Plus className="h-4 w-4"/></Button><Button variant="outline" size="icon" disabled={!ready} aria-label="Zoom out" onClick={()=>zoom(.1)}><Minus className="h-4 w-4"/></Button><Button variant="outline" size="sm" disabled={!ready} onClick={()=>{camera.current={yaw:0,pitch:0,zoom:.8};draw.current();}}>Reset</Button></figcaption></figure>;
}
