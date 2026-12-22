'use strict';
const canvas=document.getElementById('tank'), ctx=canvas.getContext('2d'), panel=document.getElementById('panel');
const $=id=>document.getElementById(id), W=225,H=225, key='aquaascii-v1';
const defaults={size:151,x:0,y:0,mirror:false,rotation:0};
let saved=null;try{saved=JSON.parse(localStorage.getItem(key));}catch(e){}
let cfg={...defaults,...(saved||{})};let calibrating=!saved, wake=null;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function limits(){const w=innerWidth,h=innerHeight;let max=Math.min(w,h);$('size').max=max;$('x').min=-Math.round(w/2);$('x').max=Math.round(w/2);$('y').min=-Math.round(h/2);$('y').max=Math.round(h/2);cfg.size=clamp(Number(cfg.size)||151,40,max);cfg.x=clamp(Number(cfg.x)||0,-w/2,w/2);cfg.y=clamp(Number(cfg.y)||0,-h/2,h/2);}
function apply(){
  limits();
  const pixels = Math.round(cfg.size * (window.devicePixelRatio || 1));
  if (canvas.width !== pixels) canvas.width = canvas.height = pixels;
  ctx.setTransform(pixels / W, 0, 0, pixels / H, 0, 0);
  canvas.style.width=cfg.size+'px';canvas.style.height=cfg.size+'px';canvas.style.transform=`translate(-50%,-50%) translate(${cfg.x}px,${cfg.y}px) rotate(${cfg.rotation}deg) scaleX(${cfg.mirror?-1:1})`;for(const k of ['size','x','y']){$(k).value=cfg[k];$(k+'Out').textContent=cfg[k]+' CSS px';}$('orientation').textContent=`Mirror: ${cfg.mirror?'ON':'OFF'} · Rotation: ${cfg.rotation}°`;}
function save(){try{localStorage.setItem(key,JSON.stringify(cfg));}catch(e){}}
const controls = $('controls');
let timer, pending = false;
function reveal() {
  controls.classList.remove('quiet');
  clearTimeout(timer);
  timer = setTimeout(() => controls.classList.add('quiet'), 5500);
}
function message(id, value) {
  $(id).textContent = value;
  if (!calibrating) reveal();
}
function showSettings() {
  calibrating = true;
  controls.hidden = true;
  panel.hidden = false;
  panel.insertBefore($('status'), $('done'));
  apply();
}
async function keepAwake() {
  if (document.hidden || pending || wake) return;
  const fallback = ' Auto-lock may still apply. Disable it manually if needed.';
  if (!window.isSecureContext || !navigator.wakeLock) {
    message('power', (!window.isSecureContext ? 'Wake Lock needs HTTPS.' : 'Wake Lock unavailable.') + fallback);
    return;
  }
  pending = true;
  try {
    const lock = await navigator.wakeLock.request('screen');
    if (lock.released) throw new Error('Released');
    wake = lock;
    message('power', 'Screen Wake Lock active.');
    lock.addEventListener('release', () => {
      if (wake !== lock) return;
      wake = null;
      message('power', 'Wake Lock released. Tap the aquarium to retry.' + fallback);
    });
  } catch {
    message('power', 'Wake Lock denied.' + fallback);
  } finally {
    pending = false;
  }
}
function start() {
  calibrating = false;
  panel.hidden = true;
  controls.appendChild($('status'));
  controls.hidden = false;
  save();
  reveal();
  keepAwake();
}
for (const k of ['size','x','y']) $(k).oninput = e => {
  cfg[k] = Number(e.target.value);
  apply();
};
$('mirror').onclick = () => { cfg.mirror = !cfg.mirror; apply(); };
$('rotate').onclick = $('turn').onclick = () => {
  cfg.rotation = (cfg.rotation + 90) % 360;
  apply();
  save();
};
$('reset').onclick = () => { cfg = {...defaults}; apply(); };
$('done').onclick = start;
$('settings').onclick = showSettings;
controls.addEventListener('click', e => {
  if (e.detail && e.target.tagName === 'BUTTON') e.target.blur();
  reveal();
});
const root = document.documentElement;
function fullscreen() {
  return document.fullscreenElement || document.webkitFullscreenElement;
}
function syncScreen() {
  $('full').textContent = $('expand').textContent = fullscreen() ? 'Exit fullscreen' : 'Fullscreen';
  apply();
}
$('full').onclick = $('expand').onclick = async () => {
  message('help', '');
  try {
    if (fullscreen()) {
      await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    } else {
      await (root.requestFullscreen || root.webkitRequestFullscreen).call(root);
    }
  } catch {
    message('help', navigator.standalone || window.matchMedia('(display-mode: standalone)').matches
      ? 'Already running as a web app. This device cannot hide more system controls.'
      : 'Fullscreen unavailable. On iPhone, open in Safari → Share → Add to Home Screen → Open as Web App if offered. Launch from the new icon.');
  }
  syncScreen();
};
for (const event of ['fullscreenchange','webkitfullscreenchange'])
  document.addEventListener(event, syncScreen);
let lastTap = -Infinity;
$('stage').addEventListener('click', () => {
  const now = performance.now();
  if (now - lastTap < 350) {
    showSettings();
    lastTap = -Infinity;
  } else {
    lastTap = now;
    reveal();
    keepAwake();
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' || e.key.toLowerCase() === 's') showSettings();
});
addEventListener('resize', apply);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    apply();
    if (wake && wake.released) wake = null;
    keepAwake();
  }
});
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
apply();if(calibrating){showSettings();keepAwake();}else start();requestAnimationFrame(frame);
