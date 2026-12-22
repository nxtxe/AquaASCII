'use strict';
const canvas=document.getElementById('tank'), ctx=canvas.getContext('2d'), panel=document.getElementById('panel');
const $=id=>document.getElementById(id), W=225,H=225, key='aquaascii-v1';
const defaults={size:151,x:0,y:0,mirror:false,rotation:0};
let saved=null;try{saved=JSON.parse(localStorage.getItem(key));}catch(e){}
let cfg={...defaults,...(saved||{})};let calibrating=!saved, wake=null;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function limits(){const w=innerWidth,h=innerHeight;let max=Math.min(w,h);$('size').max=max;$('x').min=-Math.round(w/2);$('x').max=Math.round(w/2);$('y').min=-Math.round(h/2);$('y').max=Math.round(h/2);cfg.size=clamp(Number(cfg.size)||151,40,max);cfg.x=clamp(Number(cfg.x)||0,-w/2,w/2);cfg.y=clamp(Number(cfg.y)||0,-h/2,h/2);}
function apply(){limits();canvas.style.width=cfg.size+'px';canvas.style.height=cfg.size+'px';canvas.style.transform=`translate(-50%,-50%) translate(${cfg.x}px,${cfg.y}px) rotate(${cfg.rotation}deg) scaleX(${cfg.mirror?-1:1})`;for(const k of ['size','x','y']){$(k).value=cfg[k];$(k+'Out').textContent=cfg[k]+' CSS px';}$('orientation').textContent=`Mirror: ${cfg.mirror?'ON':'OFF'} · Rotation: ${cfg.rotation}°`;}
function save(){try{localStorage.setItem(key,JSON.stringify(cfg));}catch(e){}}
function showSettings(){calibrating=true;panel.hidden=false;apply();}
async function keepAwake(){try{if(navigator.wakeLock&&!wake){wake=await navigator.wakeLock.request('screen');wake.addEventListener('release',()=>{wake=null;});}}catch(e){}}
function start(){calibrating=false;panel.hidden=true;save();keepAwake();}
for(const k of ['size','x','y'])$(k).addEventListener('input',e=>{cfg[k]=Number(e.target.value);apply();});
$('mirror').onclick=()=>{cfg.mirror=!cfg.mirror;apply();};$('rotate').onclick=()=>{cfg.rotation=(cfg.rotation+90)%360;apply();};$('reset').onclick=()=>{cfg={...defaults};apply();};$('done').onclick=start;
$('full').onclick=async()=>{try{if(!document.fullscreenElement&&document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else if(document.fullscreenElement)await document.exitFullscreen();else alert('Fullscreen is unavailable. On iPhone, add this page to your Home Screen.');}catch(e){alert('Fullscreen is unavailable in this browser.');}apply();};
let lastTap=0; $('stage').addEventListener('pointerup',()=>{const now=performance.now();if(now-lastTap<350){showSettings();lastTap=0;}else{lastTap=now;keepAwake();}});document.addEventListener('keydown',e=>{if(e.key==='Escape'||e.key.toLowerCase()==='s')showSettings();});addEventListener('resize',apply);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!calibrating)keepAwake();});
const fish=[{x:30,y:44,v:15,dir:1,color:'#72d5f5',font:13,body:['><(((°>','>~(((°>'],left:['<°)))><','<°)))~<']},{x:135,y:81,v:11,dir:-1,color:'#ffbd70',font:12,body:['><((°>','>~((°>'],left:['<°))><','<°))~<']},{x:80,y:119,v:21,dir:1,color:'#ff82bb',font:10,body:['><(°>','>~(°>'],left:['<°)><','<°)~<']},{x:168,y:153,v:13,dir:-1,color:'#b3e995',font:13,body:['><((°>','>~((°>'],left:['<°))><','<°))~<']},{x:57,y:173,v:18,dir:1,color:'#c4a5ff',font:10,body:['><°>','>~°>'],left:['<°><','<°~<']}];
const bubbles=Array.from({length:13},(_,i)=>({x:12+(i*53)%200,y:(i*37)%215,s:6+i%4,v:7+i%8,phase:i*1.7}));
function txt(s,x,y,color,size=10,align='left'){ctx.fillStyle=color;ctx.font=`${size}px monospace`;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(s,x,y);}
function calibration(){ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.strokeRect(.5,.5,224,224);ctx.strokeStyle='#557b71';ctx.beginPath();ctx.moveTo(112.5,0);ctx.lineTo(112.5,225);ctx.moveTo(0,112.5);ctx.lineTo(225,112.5);ctx.stroke();txt('40 × 40 mm',112,95,'#fff',15,'center');txt('TOP ↑  R →',112,130,'#fff',12,'center');}
let previous=performance.now(),t=0;
function frame(now){const dt=Math.min(.05,Math.max(0,(now-previous)/1000));previous=now;t+=dt;ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);if(calibrating){calibration();}else{
for(const b of bubbles){b.y-=b.v*dt;if(b.y<4)b.y=214;txt(b.s>7?'o':'·',b.x+Math.sin(t*1.2+b.phase)*3,b.y,'#43888e',b.s);}
for(const f of fish){f.x+=f.dir*f.v*dt;const a=f.dir>0?f.body:f.left;ctx.font=`${f.font}px monospace`;const half=ctx.measureText(a[0]).width/2;if(f.x>W-half-3){f.x=W-half-3;f.dir=-1;}if(f.x<half+3){f.x=half+3;f.dir=1;}const anim=Math.floor(t*3.3+f.v)%2;txt((f.dir>0?f.body:f.left)[anim],f.x,f.y+Math.sin(t*.9+f.v)*5,f.color,f.font,'center');}
for(const [x,h,p] of [[17,3,0],[46,2,1],[104,3,2],[160,2,3],[201,3,4]]){for(let j=0;j<h;j++){const sway=Math.sin(t*1.6+p+j*.6);txt(j===h-1?(sway>0?'\\|/':'/|\\'):'|',x+sway*j*2,207-j*8,'#479762',10,'center');}}
for(let x=2;x<225;x+=8)txt('~',x,219,'#4b685a',10);
}requestAnimationFrame(frame);}
apply();if(calibrating)showSettings();else start();requestAnimationFrame(frame);
