/* React Bits SpotlightCard falloff, adapted from sergiomonteiro-atlas/react-bits, blob ae052fce900c0f1062db866a2997a0429b744a21. Copyright (c) 2026 David Haz, MIT + Commons Clause; see REACT-BITS-LICENSE.txt. */
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const falloff = (color, softness) => {
  const soft = clamp(softness, 0, 1);
  const core = (1 - soft) ** 1.5 * 0.85;
  const stop = (alpha, at) =>
    `color-mix(in srgb, ${color} ${(alpha * 100).toFixed(2)}%, transparent) ${(at * 100).toFixed(2)}%`;
  const list = [stop(1, 0)];
  for (let i = 0; i <= 14; i++) {
    const t = core + ((1 - core) * i) / 14;
    const g = (t - core) / (1 - core);
    const smooth = 1 - g * g * (3 - 2 * g);
    const glow = Math.exp(-4.6 * g * g) * (1 - g ** 6);
    list.push(stop(smooth + (glow - smooth) * soft, t));
  }
  return list.join(', ');
};


const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const motion=document.querySelector('#motion');
let stopped=reduce.matches;
function motionState(){motion?.setAttribute('aria-pressed',String(stopped));if(motion)motion.title=stopped?'Retomar animações':'Pausar animações';if(motion)motion.setAttribute('aria-label',motion.title);}
motion?.addEventListener('click',()=>{stopped=!stopped;motionState();wakeAll()});reduce.addEventListener('change',e=>{stopped=e.matches;motionState();wakeAll()});motionState();
for(const card of document.querySelectorAll('.spotlight')){
 const color=getComputedStyle(document.body).getPropertyValue('--accent').trim()||'#77e2c6';
 card.style.setProperty('--spot-stops',falloff(color,.7));card.style.setProperty('--spot-rim',falloff(color,1));
 function position(x,y){const r=card.getBoundingClientRect();card.style.setProperty('--px',x-r.left+'px');card.style.setProperty('--py',y-r.top+'px');card.style.setProperty('--light','.17')}
 card.addEventListener('pointermove',e=>{if(!stopped&&e.pointerType!=='touch')position(e.clientX,e.clientY)},{passive:true});
 card.addEventListener('pointerleave',()=>card.style.setProperty('--light','0'));card.addEventListener('focusin',e=>{const r=e.target.getBoundingClientRect();position(r.x+r.width/2,r.y+r.height/2)});card.addEventListener('focusout',()=>card.style.setProperty('--light','0'));
}
const scenes=[];
function wakeAll(){scenes.forEach(s=>s());}
function field(canvas){
 const ctx=canvas.getContext('2d');if(!ctx)return;
 let w=0,h=0,raf=0,visible=false,last=0,t=0;const wallet=document.body.classList.contains('wallet-theme');
 let pointerX=0,pointerY=0,pX=0,pY=0;
 function paint(now){
  raf=0;if(document.hidden||!visible)return;
  if(last&&now-last<31&&!stopped){raf=requestAnimationFrame(paint);return}
  const dt=last?Math.min(.05,(now-last)/1000):0;last=now;if(!stopped){t+=dt;pX+=(pointerX-pX)*.05;pY+=(pointerY-pY)*.05}
  ctx.clearRect(0,0,w,h);const cx=w*.82+pX*9,cy=h*.49+pY*9,r=Math.min(w*.35,h*.54);
  const rgb=wallet?'120,184,255':'91,231,192';
  const glow=ctx.createRadialGradient(cx,cy,4,cx,cy,r*1.7);glow.addColorStop(0,'rgba('+rgb+',.24)');glow.addColorStop(1,'rgba('+rgb+',0)');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
  for(let k=0;k<8;k++){const radius=r*(.43+k*.13),a=-.55+k*.12;ctx.strokeStyle='rgba('+rgb+','+(.08+k*.017)+')';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(cx,cy,radius,radius*.53,a,0,Math.PI*2);ctx.stroke();
   for(let j=0;j<3;j++){const theta=t*(.25+k*.04)+k*1.9+j*2.094,x=Math.cos(theta)*radius,y=Math.sin(theta)*radius*.53;const xx=cx+x*Math.cos(a)-y*Math.sin(a),yy=cy+x*Math.sin(a)+y*Math.cos(a);ctx.fillStyle='rgba('+rgb+',.78)';ctx.beginPath();ctx.arc(xx,yy,j===0?2.5:1.1,0,Math.PI*2);ctx.fill()}}
  for(let k=0;k<12;k++){const y=h*(.04+k*.083);ctx.beginPath();ctx.moveTo(0,y);ctx.bezierCurveTo(w*.36,y+Math.sin(t*.6+k)*26,w*.68,cy+Math.sin(t*.6+k)*r*.4,cx,cy);ctx.strokeStyle='rgba('+rgb+',.12)';ctx.stroke();let f=(t*.16+k*.083)%1;const x=f*w*.75;const yy=y+(cy-y)*f*f;ctx.fillStyle='rgba('+rgb+',.72)';ctx.fillRect(x,yy,4,1.5)}
  // Dimensioned central token: an original conceptual symbol, not a price/chain feed.
  const size=r*.46,spin=Math.sin(t*.5)*.11;ctx.save();ctx.translate(cx,cy);ctx.rotate(spin-.22);const face=ctx.createLinearGradient(-size,-size,size,size);face.addColorStop(0,wallet?'#caeaff':'#c7ffdf');face.addColorStop(.4,wallet?'#568ee0':'#4cc8a8');face.addColorStop(1,wallet?'#183f79':'#0e6752');
  ctx.shadowBlur=27;ctx.shadowColor='rgba('+rgb+',.42)';ctx.fillStyle=face;ctx.beginPath();for(let n=0;n<6;n++){let a=n*Math.PI/3+Math.PI/6;const x=Math.cos(a)*size,y=Math.sin(a)*size;n?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.closePath();ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle='rgba(255,255,255,.66)';ctx.lineWidth=1.2;ctx.stroke();
  ctx.fillStyle=wallet?'#113363':'#084c39';ctx.font='700 '+Math.round(size*.85)+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(wallet?'A':'D',0,1);ctx.restore();
  if(!stopped)raf=requestAnimationFrame(paint)
 }
 function wake(){cancelAnimationFrame(raf);raf=0;last=0;if(visible&&!document.hidden)raf=requestAnimationFrame(paint)}
 function size(){const rect=canvas.getBoundingClientRect();w=Math.max(1,rect.width);h=Math.max(1,rect.height);const d=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);wake()}
 new ResizeObserver(size).observe(canvas);new IntersectionObserver(([e])=>{visible=e.isIntersecting;wake()}).observe(canvas);canvas.parentElement.addEventListener('pointermove',e=>{const rect=canvas.getBoundingClientRect();pointerX=(e.clientX-rect.x)/rect.width*2-1;pointerY=(e.clientY-rect.y)/rect.height*2-1},{passive:true});canvas.parentElement.addEventListener('pointerleave',()=>{pointerX=pointerY=0});document.addEventListener('visibilitychange',wake);scenes.push(wake);size();
}
document.querySelectorAll('canvas[data-field]').forEach(field);
const theme=document.querySelector('#theme');theme?.addEventListener('click',()=>{const light=document.body.classList.toggle('light');theme.setAttribute('aria-pressed',String(light));theme.setAttribute('aria-label',light?'Ativar tema escuro':'Ativar tema claro')});
const menu=document.querySelector('#menu'),shade=document.querySelector('#shade');
function closeMenu(){document.body.classList.remove('menu-open');menu?.setAttribute('aria-expanded','false')}
menu?.addEventListener('click',()=>{const open=document.body.classList.toggle('menu-open');menu.setAttribute('aria-expanded',String(open))});shade?.addEventListener('click',closeMenu);document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
export function mountNav(){
 const buttons=[...document.querySelectorAll('[data-view]')];const views=[...document.querySelectorAll('[data-page]')];
 function select(id){if(!views.some(v=>v.dataset.page===id))id=views[0].dataset.page;views.forEach(v=>v.hidden=v.dataset.page!==id);buttons.forEach(b=>{if(b.dataset.view===id)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});const page=views.find(v=>v.dataset.page===id);document.querySelector('#crumb-title').textContent=page.dataset.title;closeMenu();window.scrollTo({top:0,behavior:'instant'});}
 buttons.forEach(b=>b.addEventListener('click',()=>{location.hash=b.dataset.view;select(b.dataset.view)}));window.addEventListener('hashchange',()=>select(location.hash.slice(1)));select(location.hash.slice(1));return select;
}
