// Shadow Cities – motor: kart, figurer, KI, sabotasje, tegning
'use strict';
const IMG = {};
function loadImages(names, done){ let n=names.length; names.forEach(k=>{ const im=new Image(); im.onload=im.onerror=()=>{ if(--n===0) done(); }; im.src='assets/'+k+'.jpg'; IMG[k]=im; }); }
const rnd=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.floor(Math.random()*a.length)];
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y), clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const CH = Object.fromEntries(CHARS.map(c=>[c.id,c]));
function hexRgb(h){ if(h.charAt(0)==='r'){ const m=h.match(/[\d.]+/g); return [+m[0],+m[1],+m[2]]; } h=h.replace('#',''); if(h.length===3) h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2]; return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]; }
function shade(h,f){ const [r,g,b]=hexRgb(h); const m=v=>Math.round(f>0? v+(255-v)*f : v*(1+f)); return 'rgb('+m(r)+','+m(g)+','+m(b)+')'; }
function rgba(h,a){ const [r,g,b]=hexRgb(h); return 'rgba('+r+','+g+','+b+','+a+')'; }
function rr(g,x,y,w,h,r){ g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r); g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.closePath(); }

// ---------- KART ----------
function buildMap(key){
 const C=CITIES[key];
 const rooms=C.rooms.map(([id,name,x,y,w,h,o])=>({id,name,x,y,w,h,cx:x+w/2,cy:y+h/2,o:o||{}}));
 const R=Object.fromEntries(rooms.map(r=>[r.id,r]));
 const CW=86, links=[];
 C.links.forEach(([a,b],i)=>{
  const A=R[a],B=R[b]; const rects=[]; let wp;
  const yo0=Math.max(A.y,B.y), yo1=Math.min(A.y+A.h,B.y+B.h), xo0=Math.max(A.x,B.x), xo1=Math.min(A.x+A.w,B.x+B.w);
  if(yo1-yo0>=CW+20){ const ym=(yo0+yo1)/2, L=A.x<B.x?A:B, Rr=A.x<B.x?B:A;
   rects.push({x:L.x+L.w-30,y:ym-CW/2,w:Rr.x-(L.x+L.w)+60,h:CW}); wp=[[A.cx,ym],[B.cx,ym]]; }
  else if(xo1-xo0>=CW+20){ const xm=(xo0+xo1)/2, T=A.y<B.y?A:B, Bo=A.y<B.y?B:A;
   rects.push({x:xm-CW/2,y:T.y+T.h-30,w:CW,h:Bo.y-(T.y+T.h)+60}); wp=[[xm,A.cy],[xm,B.cy]]; }
  else { const x0=Math.min(A.cx,B.cx), x1=Math.max(A.cx,B.cx), y0=Math.min(A.cy,B.cy), y1=Math.max(A.cy,B.cy);
   rects.push({x:x0-CW/2,y:A.cy-CW/2,w:x1-x0+CW,h:CW}); rects.push({x:B.cx-CW/2,y:y0-CW/2,w:CW,h:y1-y0+CW});
   wp=[[A.cx,A.cy],[B.cx,A.cy],[B.cx,B.cy]]; }
  links.push({a,b,rects,wp,blocked:false,i});
 });
 const P=(arr)=>{ const r=R[arr[0]]; return {room:arr[0], x:clamp(r.x+arr[1]*r.w, r.x+28, r.x+r.w-28), y:clamp(r.y+arr[2]*r.h, r.y+30, r.y+r.h-26)}; };
 const stations=C.tasks.map((t,i)=>Object.assign(P(t),{i,type:t[3],name:t[4]}));
 const tunnels=C.tunnels.map((t,i)=>({i,a:P(t[0]),b:P(t[1]),kind:t[2]}));
 const sab={power:P(C.sab.power), comms:P(C.sab.comms), alarm:C.sab.alarm.map(P)};
 const button=P(C.button);
 let W=0,H=0; rooms.forEach(r=>{W=Math.max(W,r.x+r.w);H=Math.max(H,r.y+r.h);}); W+=160; H+=200;
 const lamps=[]; rooms.forEach((r,k)=>{ lamps.push({x:r.cx,y:r.cy,col:C.lamps[k%C.lamps.length],r:Math.max(r.w,r.h)*0.55,dim:r.o.dim}); });
 return {key,C,rooms,R,links,stations,tunnels,sab,button,W,H,lamps};
}
function roomAt(M,x,y){ for(const r of M.rooms) if(x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h) return r; return null; }
function walkable(M,x,y,rad){
 for(const r of M.rooms) if(x>=r.x+rad&&x<=r.x+r.w-rad&&y>=r.y+rad&&y<=r.y+r.h-rad) return true;
 for(const l of M.links){ if(l.blocked) continue; for(const r of l.rects) if(x>=r.x+rad&&x<=r.x+r.w-rad&&y>=r.y+rad&&y<=r.y+r.h-rad) return true; }
 return false;
}
function los(M,a,b){ const d=Math.hypot(b.x-a.x,b.y-a.y), n=Math.ceil(d/22); for(let i=1;i<n;i++){ const t=i/n; if(!walkable(M,a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,0)) return false; } return true; }
function findPath(M,from,to){
 if(from===to) return [];
 const prev={}, dq=[from], seen={[from]:1};
 while(dq.length){ const cur=dq.shift(); if(cur===to) break;
  for(const l of M.links){ if(l.blocked) continue; let nx=null; if(l.a===cur) nx=l.b; else if(l.b===cur) nx=l.a; if(nx&&!seen[nx]){ seen[nx]=1; prev[nx]={from:cur,l}; dq.push(nx);} } }
 if(!seen[to]) return null;
 const legs=[]; let c=to; while(c!==from){ const p=prev[c]; legs.unshift({l:p.l,fwd:p.l.a===p.from}); c=p.from; }
 const out=[]; legs.forEach(({l,fwd})=>{ const w=fwd?l.wp:[...l.wp].reverse(); w.forEach(p=>out.push(p)); });
 return out;
}

// ---------- STATISK KARTTEGNING (v5: malte, atmosfæriske brett – alt bakes inn én gang) ----------
function mkRng(seed){ let a=seed>>>0; return ()=>{ a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
function shx(h,f){ const v=hexRgb(h), m=x=>Math.max(0,Math.min(255,Math.round(f>0? x+(255-x)*f : x*(1+f)))); return '#'+v.map(x=>m(x).toString(16).padStart(2,'0')).join(''); }
let RNG=Math.random, LIGHTQ=[];
const R2=(a,b)=>a+RNG()*(b-a);
const FLOORS={
 tokyo:{_:'darktile',_c:'darktile',heli:'steel',server:'steel',shin:'steel',market:'wetasphalt',arcade:'carpet',metro:'platform',ramen:'wood',power:'steel'},
 paris:{_:'herring',_c:'marble',sculpt:'marble',vault:'marbleDark',grand:'marbleCheck',cafe:'cafetile',terrace:'cobble',cata:'flag',crypt:'flag',resto:'planks'},
 newyork:{_:'marble',_c:'marble',pent:'herring',board:'carpet',roof:'deck',trade:'carpet',gen:'steel',sec:'steel',lobby:'deco',sub:'platform'},
 london:{_:'planks',_c:'cobble',office:'herring',ware:'concrete',tube:'platform',pier:'cobble',crane:'cobble'},
};
const CARPET={ tokyo:['#2a0f3a','#ff3fa4','#2ef2ff'], newyork:{board:['#4a1a1e','#c9a24a','#2a0c10'],trade:['#14263a','#c9a24a','#0a1624']} };
function light(x,y,r,col,a){ LIGHTQ.push({x,y,r,col,a:(a==null?0.3:a)*0.58}); }
function shOn(g,b,ox,oy,a){ g.shadowColor='rgba(0,0,0,'+(a==null?0.5:a)+')'; g.shadowBlur=b==null?12:b; g.shadowOffsetX=ox==null?6:ox; g.shadowOffsetY=oy==null?9:oy; }
function shOff(g){ g.shadowColor='rgba(0,0,0,0)'; g.shadowBlur=0; g.shadowOffsetX=0; g.shadowOffsetY=0; }
function grain(g,r,n,a){ for(let i=0;i<n;i++){ const s=R2(0.8,2.6); g.fillStyle=RNG()<0.5?'rgba(255,255,255,'+(a*RNG())+')':'rgba(0,0,0,'+(a*1.5*RNG())+')'; g.fillRect(r.x+RNG()*r.w,r.y+RNG()*r.h,s,s); } }
function stains(g,r,n,col,a,rad){ for(let i=0;i<n;i++){ const x=r.x+RNG()*r.w,y=r.y+RNG()*r.h,rd=R2(rad?rad*0.5:14,rad||60); const sg=g.createRadialGradient(x,y,1,x,y,rd); sg.addColorStop(0,rgba(col,a*R2(0.4,1))); sg.addColorStop(1,rgba(col,0)); g.fillStyle=sg; g.fillRect(x-rd,y-rd,rd*2,rd*2); } }
function sheen(g,r,a){ const sg=g.createLinearGradient(r.x,r.y,r.x+r.w*0.8,r.y+r.h); sg.addColorStop(0,'rgba(255,255,255,'+a+')'); sg.addColorStop(0.45,'rgba(255,255,255,0)'); sg.addColorStop(0.75,'rgba(255,255,255,'+(a*0.35)+')'); sg.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=sg; g.fillRect(r.x,r.y,r.w,r.h); }
function tileGrid(g,r,sz,base,v,joint,jw,stag,bevel){ g.fillStyle=joint; g.fillRect(r.x,r.y,r.w,r.h); let row=0;
 for(let y=r.y;y<r.y+r.h;y+=sz,row++){ const off=stag&&row%2?sz/2:0; for(let x=r.x-off;x<r.x+r.w;x+=sz){ const c=typeof base==='function'?base(x,y,row):base; g.fillStyle=shade(c,(RNG()-0.5)*v); g.fillRect(x+jw/2,y+jw/2,sz-jw,sz-jw);
  if(bevel){ g.fillStyle='rgba(255,255,255,'+bevel+')'; g.fillRect(x+jw/2,y+jw/2,sz-jw,1.2); g.fillRect(x+jw/2,y+jw/2,1.2,sz-jw); g.fillStyle='rgba(0,0,0,'+(bevel*1.6)+')'; g.fillRect(x+jw/2,y+sz-jw/2-1.2,sz-jw,1.2); g.fillRect(x+sz-jw/2-1.2,y+jw/2,1.2,sz-jw); } } } }
function veins(g,r,n,col,a){ g.lineCap='round'; for(let i=0;i<n;i++){ let x=r.x+RNG()*r.w, y=r.y+RNG()*r.h; g.strokeStyle=rgba(col,a*R2(0.4,1)); g.lineWidth=R2(0.5,1.6); g.beginPath(); g.moveTo(x,y); for(let k=0;k<4;k++){ const nx=x+R2(-60,90), ny=y+R2(-40,50); g.quadraticCurveTo(x+R2(-30,30),y+R2(-30,30),nx,ny); x=nx; y=ny; } g.stroke(); } }
function puddle(g,x,y,w,h,col){ g.save(); const pg=g.createRadialGradient(x-w*0.2,y-h*0.2,2,x,y,w); pg.addColorStop(0,'rgba(190,215,235,0.32)'); pg.addColorStop(0.5,'rgba(60,80,100,0.35)'); pg.addColorStop(1,'rgba(10,15,25,0.25)'); g.fillStyle=pg; g.beginPath(); g.ellipse(x,y,w,h,R2(-0.2,0.2),0,7); g.fill();
 if(col){ const cg=g.createLinearGradient(x,y-h,x,y+h); cg.addColorStop(0,rgba(col,0)); cg.addColorStop(0.5,rgba(col,0.35)); cg.addColorStop(1,rgba(col,0)); g.fillStyle=cg; g.fillRect(x-w*0.15,y-h,w*0.3,h*2); }
 g.strokeStyle='rgba(220,235,255,0.22)'; g.lineWidth=1.2; g.beginPath(); g.ellipse(x,y,w*0.98,h*0.96,0,3.4,5.6); g.stroke(); g.restore(); }
function paintFloor(g,type,r,key,room){
 const C=CITIES[key], L=C.lamps; g.save(); g.beginPath(); g.rect(r.x,r.y,r.w,r.h); g.clip(); const A=r.w*r.h;
 switch(type){
 case 'marble': case 'marbleDark': case 'marbleCheck': { const dark=type==='marbleDark'; const b1=dark?'#2a2830':(key==='newyork'?'#b9b3a8':'#d8ccb4'), b2=key==='paris'?'#5a4a3c':'#4a4a52';
  tileGrid(g,r,type==='marbleCheck'?56:72,type==='marbleCheck'?((x,y)=>(Math.floor((x-r.x)/56+100)+Math.floor((y-r.y)/56))%2?b1:b2):b1,0.07,dark?'#121116':'#9c907c',2,false,0.08);
  veins(g,r,A/5000,dark?'#d8b060':(key==='paris'?'#8a7a68':'#6a6a74'),dark?0.35:0.28); grain(g,r,A/90,0.05); sheen(g,r,dark?0.06:0.12); break; }
 case 'deco': { tileGrid(g,r,80,(x,y,row)=>((Math.floor((x-r.x)/80+50)+row)%2?'#1a1a1e':'#b8ab96'),0.06,'#7a6030',3,false,0.06); veins(g,r,A/7000,'#8a8070',0.25);
  g.strokeStyle='rgba(212,170,80,0.42)'; g.lineWidth=2; const cx=r.x+r.w/2, cy=r.y+r.h*0.45; for(let i=0;i<24;i++){ const a=i/24*6.283; g.beginPath(); g.moveTo(cx+Math.cos(a)*40,cy+Math.sin(a)*40); g.lineTo(cx+Math.cos(a)*170,cy+Math.sin(a)*170); g.stroke(); }
  g.lineWidth=4; g.strokeRect(r.x+20,r.y+20,r.w-40,r.h-40); g.lineWidth=1.5; g.strokeRect(r.x+28,r.y+28,r.w-56,r.h-56); sheen(g,r,0.1); grain(g,r,A/120,0.04); break; }
 case 'herring': { const base=key==='newyork'?'#5c3a22':key==='london'?'#6e4628':'#94612f', cw=30, t=12, rise=cw*0.55;
  g.fillStyle=shade(base,-0.55); g.fillRect(r.x,r.y,r.w,r.h);
  for(let c=0, x0=r.x-cw; x0<r.x+r.w+cw; c++, x0+=cw){ for(let y=r.y-rise-t; y<r.y+r.h+rise; y+=t){ const up=c%2===0; const pts=up?[[x0,y+rise],[x0+cw,y],[x0+cw,y+t],[x0,y+rise+t]]:[[x0,y],[x0+cw,y+rise],[x0+cw,y+rise+t],[x0,y+t]];
   g.fillStyle=shade(base,(RNG()-0.5)*0.32); g.beginPath(); g.moveTo(pts[0][0]+0.6,pts[0][1]+0.6); for(let k=1;k<4;k++) g.lineTo(pts[k][0]+(k<3?-0.6:0.6),pts[k][1]+(k>1?-0.6:0.6)); g.closePath(); g.fill();
   g.strokeStyle='rgba(255,230,190,0.1)'; g.lineWidth=0.7; g.beginPath(); g.moveTo(pts[0][0]+2,pts[0][1]+t*0.35); g.lineTo(pts[1][0]-2,pts[1][1]+t*0.35); g.stroke(); g.strokeStyle='rgba(40,20,5,0.16)'; g.beginPath(); g.moveTo(pts[0][0]+3,pts[0][1]+t*0.7); g.lineTo(pts[1][0]-3,pts[1][1]+t*0.7); g.stroke(); } }
  stains(g,r,A/40000+2,'#000000',0.12); sheen(g,r,0.14); grain(g,r,A/150,0.04); break; }
 case 'planks': case 'wood': case 'deck': { const base=type==='deck'?'#80603e':type==='wood'?'#9a6a3e':(key==='paris'?'#6a4a2c':'#5e3c22'), h=type==='wood'?14:18, vert=type==='deck';
  g.fillStyle=shade(base,-0.6); g.fillRect(r.x,r.y,r.w,r.h);
  if(vert){ for(let x=r.x;x<r.x+r.w;x+=h){ g.fillStyle=shade(base,(RNG()-0.5)*0.3); g.fillRect(x+1.5,r.y,h-3,r.h); for(let y=r.y+20;y<r.y+r.h;y+=60){ g.fillStyle='rgba(30,20,10,0.5)'; g.fillRect(x+4,y,1.6,1.6); g.fillRect(x+h-6,y,1.6,1.6); } } }
  else for(let y=r.y;y<r.y+r.h;y+=h){ let x=r.x-R2(0,120); while(x<r.x+r.w){ const L2=R2(90,220); g.fillStyle=shade(base,(RNG()-0.5)*0.34); g.fillRect(x+1,y+1,L2-2,h-2);
   g.strokeStyle='rgba(30,15,5,0.2)'; g.lineWidth=0.6; for(let k=0;k<2;k++){ const gy=y+R2(3,h-3); g.beginPath(); g.moveTo(x+3,gy); g.bezierCurveTo(x+L2*0.3,gy+R2(-2,2),x+L2*0.6,gy+R2(-2,2),x+L2-3,gy+R2(-1,1)); g.stroke(); }
   g.fillStyle='rgba(255,235,200,0.1)'; g.fillRect(x+1,y+1,L2-2,1); g.fillStyle='rgba(20,10,0,0.45)'; g.fillRect(x+4,y+h/2-1,1.6,1.6); g.fillRect(x+L2-6,y+h/2-1,1.6,1.6); x+=L2; } }
  stains(g,r,A/30000+2,'#1a0c04',0.16); sheen(g,r,type==='deck'?0.05:0.1); grain(g,r,A/120,0.05); break; }
 case 'cobble': { const base=key==='paris'?'#6c645a':'#34343c', joint=key==='paris'?'#2e2a26':'#16161c'; g.fillStyle=joint; g.fillRect(r.x,r.y,r.w,r.h);
  for(let y=r.y-4;y<r.y+r.h+10;y+=17){ let x=r.x-R2(0,20); while(x<r.x+r.w+10){ const w=R2(17,27); const c=shx(base,(RNG()-0.5)*0.35); const cg=g.createRadialGradient(x+w*0.35,y+5,1,x+w/2,y+8,w*0.7); cg.addColorStop(0,shade(c,0.15)); cg.addColorStop(1,shade(c,-0.35)); g.fillStyle=cg; rr(g,x+1.4,y+1.4,w-2.8,14,5); g.fill(); g.fillStyle='rgba(255,255,255,'+R2(0.03,key==='london'?0.09:0.15)+')'; g.beginPath(); g.ellipse(x+w*0.38,y+5,w*0.18,2,0,0,7); g.fill(); x+=w; } }
  if(key==='london'||key==='tokyo'){ for(let i=0;i<A/60000+1;i++) puddle(g,r.x+R2(40,r.w-40),r.y+R2(30,r.h-30),R2(24,60),R2(10,22),pick(L)); }
  stains(g,r,4,'#000000',0.2); sheen(g,r,key==='london'?0.1:0.06); break; }
 case 'flag': { const base='#55483a'; g.fillStyle='#1c150e'; g.fillRect(r.x,r.y,r.w,r.h);
  for(let y=r.y;y<r.y+r.h;){ const h=R2(38,58); let x=r.x-R2(0,40); while(x<r.x+r.w){ const w=R2(50,110); const c=shx(base,(RNG()-0.5)*0.4); const fg=g.createLinearGradient(x,y,x+w,y+h); fg.addColorStop(0,shade(c,0.18)); fg.addColorStop(1,shade(c,-0.25)); g.fillStyle=fg; rr(g,x+2.5,y+2.5,w-5,h-5,7); g.fill();
   if(RNG()<0.35){ g.strokeStyle='rgba(10,6,2,0.5)'; g.lineWidth=0.9; g.beginPath(); let cx=x+R2(8,w-8), cy=y+4; g.moveTo(cx,cy); for(let k=0;k<4;k++){ cx+=R2(-8,8); cy+=h/5; g.lineTo(cx,cy); } g.stroke(); } x+=w; } y+=h; }
  stains(g,r,6,'#000000',0.3); grain(g,r,A/80,0.06); break; }
 case 'steel': { const base=key==='tokyo'?'#2c323e':'#454c56'; g.fillStyle='#101318'; g.fillRect(r.x,r.y,r.w,r.h);
  for(let y=r.y;y<r.y+r.h;y+=64) for(let x=r.x;x<r.x+r.w;x+=96){ const c=shx(base,(RNG()-0.5)*0.16); const pg=g.createLinearGradient(x,y,x+96,y+64); pg.addColorStop(0,shade(c,0.16)); pg.addColorStop(1,shade(c,-0.12)); g.fillStyle=pg; g.fillRect(x+1.5,y+1.5,93,61);
   if(RNG()<0.45){ g.fillStyle='rgba(255,255,255,0.07)'; for(let ty=y+6;ty<y+60;ty+=8) for(let tx=x+6+((ty-y)/8%2)*4;tx<x+92;tx+=8){ g.save(); g.translate(tx,ty); g.rotate(0.6); g.fillRect(-2.5,-0.7,5,1.4); g.restore(); } }
   g.fillStyle='rgba(255,255,255,0.12)'; g.fillRect(x+1.5,y+1.5,93,1); g.fillStyle='rgba(0,0,0,0.3)'; g.fillRect(x+1.5,y+61.5,93,1);
   [[5,5],[90,5],[5,58],[90,58]].forEach(p=>{ g.fillStyle='#1a1d22'; g.beginPath(); g.arc(x+p[0],y+p[1],2.2,0,7); g.fill(); g.fillStyle='rgba(255,255,255,0.4)'; g.beginPath(); g.arc(x+p[0]-0.6,y+p[1]-0.6,0.9,0,7); g.fill(); }); }
  g.strokeStyle='rgba(255,255,255,0.06)'; g.lineWidth=0.7; for(let i=0;i<A/9000;i++){ const x=r.x+RNG()*r.w,y=r.y+RNG()*r.h; g.beginPath(); g.moveTo(x,y); g.lineTo(x+R2(-30,30),y+R2(-6,6)); g.stroke(); }
  stains(g,r,A/50000+1,'#000000',0.22); sheen(g,r,0.07); break; }
 case 'darktile': { tileGrid(g,r,52,'#16141f',0.12,'#07070c',2,false,0.05);
  for(let i=0;i<Math.max(3,r.w/120);i++){ const x=r.x+R2(0,r.w), c=pick(L), w=R2(10,34); const rg=g.createLinearGradient(x,r.y,x,r.y+r.h); rg.addColorStop(0,rgba(c,0.16)); rg.addColorStop(0.5,rgba(c,0.05)); rg.addColorStop(1,rgba(c,0)); g.fillStyle=rg; g.fillRect(x-w/2,r.y,w,r.h); }
  sheen(g,r,0.08); grain(g,r,A/160,0.04); break; }
 case 'wetasphalt': { g.fillStyle='#1b1b22'; g.fillRect(r.x,r.y,r.w,r.h); grain(g,r,A/25,0.09); stains(g,r,6,'#000000',0.25);
  g.fillStyle='rgba(240,240,220,0.16)'; for(let x=r.x+20;x<r.x+r.w;x+=70) g.fillRect(x,r.y+r.h*0.55,38,5);
  for(let i=0;i<A/40000+2;i++) puddle(g,r.x+R2(40,r.w-40),r.y+R2(30,r.h-30),R2(26,64),R2(10,22),pick(L)); sheen(g,r,0.06); break; }
 case 'carpet': { const cc=key==='tokyo'?CARPET.tokyo:(CARPET.newyork[room&&room.id]||CARPET.newyork.board); g.fillStyle=cc[0]; g.fillRect(r.x,r.y,r.w,r.h);
  g.globalAlpha=0.5; for(let y=r.y+24;y<r.y+r.h;y+=48) for(let x=r.x+24+((y-r.y-24)/48%2)*24;x<r.x+r.w;x+=48){ g.strokeStyle=cc[1]; g.lineWidth=1.6; g.beginPath(); g.moveTo(x,y-11); g.lineTo(x+11,y); g.lineTo(x,y+11); g.lineTo(x-11,y); g.closePath(); g.stroke(); g.fillStyle=cc[2]; g.beginPath(); g.arc(x,y,3,0,7); g.fill(); } g.globalAlpha=1;
  g.strokeStyle=rgba(cc[1].length===7?cc[1]:'#c9a24a',0.6); g.lineWidth=3; g.strokeRect(r.x+14,r.y+14,r.w-28,r.h-28); g.lineWidth=1; g.strokeRect(r.x+20,r.y+20,r.w-40,r.h-40); grain(g,r,A/30,0.07); break; }
 case 'platform': { tileGrid(g,r,80,'#55545a',0.12,'#2a2a2e',2,true,0.05); stains(g,r,A/40000+2,'#000000',0.22); grain(g,r,A/60,0.06); break; }
 case 'cafetile': { tileGrid(g,r,26,(x,y,row)=>(Math.floor((x-r.x)/26+100)+row)%2?'#1c1a18':'#ece4d4',0.1,'#8a8070',1.2,false,0.05); stains(g,r,5,'#3a2a1a',0.15); sheen(g,r,0.12); break; }
 case 'concrete': { g.fillStyle='#46423c'; g.fillRect(r.x,r.y,r.w,r.h); grain(g,r,A/30,0.08); g.strokeStyle='rgba(0,0,0,0.35)'; g.lineWidth=1.2; for(let x=r.x+120;x<r.x+r.w;x+=120){ g.beginPath(); g.moveTo(x,r.y); g.lineTo(x,r.y+r.h); g.stroke(); } for(let y=r.y+110;y<r.y+r.h;y+=110){ g.beginPath(); g.moveTo(r.x,y); g.lineTo(r.x+r.w,y); g.stroke(); }
  stains(g,r,8,'#120c06',0.3); g.fillStyle='rgba(240,190,40,0.45)'; g.fillRect(r.x+30,r.y+r.h-36,r.w-60,6); g.fillRect(r.x+30,r.y+40,6,r.h-76); sheen(g,r,0.05); break; }
 default: g.fillStyle='#333'; g.fillRect(r.x,r.y,r.w,r.h);
 }
 g.restore();
}

function paintFacade(g,key,r,pal,C){ const x0=r.x-16, w=r.w+32, y0=r.y-58, H=58;
 g.save(); g.beginPath(); g.rect(x0,y0,w,H); g.clip();
 if(key==='tokyo'){ const fg=g.createLinearGradient(0,y0,0,y0+H); fg.addColorStop(0,'#1c2040'); fg.addColorStop(1,'#0a0b18'); g.fillStyle=fg; g.fillRect(x0,y0,w,H);
  for(let x=x0+6;x<x0+w;x+=30){ for(let y=y0+10;y<y0+H-6;y+=14){ const lit=RNG()<0.35; g.fillStyle=lit?rgba(pick(C.lamps),R2(0.3,0.7)):'rgba(40,50,90,0.35)'; g.fillRect(x,y,24,10); if(lit){ g.fillStyle='rgba(255,255,255,0.25)'; g.fillRect(x,y,24,1.5); } } g.fillStyle='rgba(120,140,200,0.35)'; g.fillRect(x-3,y0,1.5,H); }
  g.shadowColor=pal.trim; g.shadowBlur=14; g.fillStyle=pal.trim; g.fillRect(x0,y0+3,w,3); g.shadowColor=pal.trim2; g.fillStyle=pal.trim2; g.fillRect(x0,y0+H-5,w,2); shOff(g); }
 else if(key==='paris'){ g.fillStyle='#cdb894'; g.fillRect(x0,y0,w,H); for(let y=y0+12,row=0;y<y0+H;y+=11,row++){ for(let x=x0-(row%2)*22;x<x0+w;x+=44){ g.fillStyle=shade('#cdb894',(RNG()-0.5)*0.12); g.fillRect(x+1,y+1,42,9); } }
  for(let x=x0+40;x<x0+w-40;x+=96){ const wg=g.createLinearGradient(0,y0+18,0,y0+H); wg.addColorStop(0,'#ffe3a0'); wg.addColorStop(1,'#c88a3a'); g.fillStyle='#4a3420'; g.beginPath(); g.moveTo(x-1,y0+H-4); g.lineTo(x-1,y0+26); g.arc(x+13,y0+26,14,Math.PI,0); g.lineTo(x+27,y0+H-4); g.closePath(); g.fill(); g.fillStyle=wg; g.beginPath(); g.moveTo(x+2,y0+H-6); g.lineTo(x+2,y0+27); g.arc(x+13,y0+27,11,Math.PI,0); g.lineTo(x+24,y0+H-6); g.closePath(); g.fill(); g.fillStyle='rgba(60,40,20,0.7)'; g.fillRect(x+12,y0+16,2,H-22); g.fillRect(x+2,y0+36,22,1.6); }
  g.fillStyle='#efe2c4'; g.fillRect(x0,y0,w,10); g.fillStyle='rgba(0,0,0,0.25)'; for(let x=x0;x<x0+w;x+=8) g.fillRect(x,y0+8,4,3); g.fillStyle=pal.trim; g.fillRect(x0,y0+H-4,w,2.5); }
 else if(key==='newyork'){ const fg=g.createLinearGradient(0,y0,0,y0+H); fg.addColorStop(0,'#3a4552'); fg.addColorStop(1,'#161d26'); g.fillStyle=fg; g.fillRect(x0,y0,w,H);
  for(let x=x0+10;x<x0+w;x+=40){ for(let y=y0+12;y<y0+H-8;y+=13){ g.fillStyle=RNG()<0.5?rgba('#ffd88a',R2(0.35,0.75)):'rgba(30,40,55,0.8)'; g.fillRect(x,y,26,9); } g.fillStyle='#c9a24a'; g.fillRect(x+30,y0+6,3,H-10); g.fillStyle='rgba(255,240,200,0.5)'; g.fillRect(x+30,y0+6,1,H-10); }
  g.fillStyle='#c9a24a'; g.fillRect(x0,y0+3,w,2.5); g.beginPath(); for(let x=x0;x<x0+w;x+=24){ g.moveTo(x,y0+6); g.lineTo(x+12,y0+12); g.lineTo(x+24,y0+6); } g.strokeStyle='rgba(201,162,74,0.7)'; g.lineWidth=1.2; g.stroke(); }
 else { g.fillStyle='#4a2a20'; g.fillRect(x0,y0,w,H); for(let y=y0,row=0;y<y0+H;y+=7,row++){ for(let x=x0-(row%2)*9;x<x0+w;x+=18){ g.fillStyle=shade(pick(['#7a3c2a','#6a3424','#82442e','#5e2e20']),(RNG()-0.5)*0.15); g.fillRect(x+0.8,y+0.8,16.4,5.4); } }
  for(let x=x0+36;x<x0+w-30;x+=110){ g.fillStyle='#2a1a12'; g.fillRect(x-3,y0+12,34,H-16); const wg=g.createLinearGradient(0,y0+14,0,y0+H); wg.addColorStop(0,'#ffd08a'); wg.addColorStop(1,'#b8662a'); g.fillStyle=wg; g.fillRect(x,y0+15,28,H-22); g.fillStyle='#2a1a12'; g.fillRect(x+13,y0+15,2,H-22); g.fillRect(x,y0+30,28,2); }
  g.fillStyle='#2e1e16'; g.fillRect(x0,y0,w,6); g.fillStyle=rgba(pal.trim,0.6); g.fillRect(x0,y0+6,w,1.5); }
 const sh=g.createLinearGradient(0,y0+H-14,0,y0+H); sh.addColorStop(0,'rgba(0,0,0,0)'); sh.addColorStop(1,'rgba(0,0,0,0.45)'); g.fillStyle=sh; g.fillRect(x0,y0+H-14,w,14);
 g.restore();
 g.fillStyle=shade(pal.wall,0.35); g.fillRect(x0,y0-3,w,4); g.fillStyle='rgba(255,255,255,0.18)'; g.fillRect(x0,y0-3,w,1);
}
function wallAO(g,r,isRoom){ const bands=isRoom?[['t',62,0.55],['l',36,0.42],['r',18,0.24],['b',16,0.22]]:(r.w>r.h?[['t',22,0.45],['b',12,0.25]]:[['l',22,0.45],['r',12,0.25]]);
 bands.forEach(([s,d,a])=>{ let gr; if(s==='t'){ gr=g.createLinearGradient(0,r.y,0,r.y+d); g.fillStyle=gr; } else if(s==='b'){ gr=g.createLinearGradient(0,r.y+r.h,0,r.y+r.h-d); } else if(s==='l'){ gr=g.createLinearGradient(r.x,0,r.x+d,0); } else gr=g.createLinearGradient(r.x+r.w,0,r.x+r.w-d,0);
  gr.addColorStop(0,'rgba(0,0,0,'+a+')'); gr.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=gr; if(s==='t') g.fillRect(r.x,r.y,r.w,d); else if(s==='b') g.fillRect(r.x,r.y+r.h-d,r.w,d); else if(s==='l') g.fillRect(r.x,r.y,d,r.h); else g.fillRect(r.x+r.w-d,r.y,d,r.h); }); }
function paintSkyline(g,M,key,pal,C){ const n=Math.round(M.W*M.H/26000);
 for(let i=0;i<n;i++){ const x=R2(-40,M.W), y=R2(-40,M.H), w=R2(60,190), h=R2(50,170); const c=shx(pal.face,R2(-0.75,-0.45));
  const rg=g.createLinearGradient(x,y,x+w,y+h); rg.addColorStop(0,shade(c,0.25)); rg.addColorStop(1,shade(c,-0.3)); g.fillStyle=rg; g.fillRect(x,y,w,h); g.fillStyle='rgba(0,0,0,0.35)'; g.fillRect(x+w,y+6,8,h); g.fillRect(x+6,y+h,w,8);
  g.strokeStyle='rgba(255,255,255,0.07)'; g.lineWidth=2; g.strokeRect(x+3,y+3,w-6,h-6);
  if(key==='newyork'&&RNG()<0.25){ g.fillStyle='#3a2a1a'; g.beginPath(); g.arc(x+w*0.7,y+h*0.3,10,0,7); g.fill(); g.strokeStyle='rgba(0,0,0,0.5)'; g.beginPath(); g.arc(x+w*0.7,y+h*0.3,6,0,7); g.stroke(); }
  if(key==='london'&&RNG()<0.4){ g.fillStyle='#4a2a20'; g.fillRect(x+R2(8,w-20),y+R2(8,h-20),12,10); }
  if(key==='paris'&&RNG()<0.5){ g.fillStyle='rgba(120,130,140,0.25)'; g.fillRect(x+4,y+4,w-8,10); }
  if(RNG()<0.4){ g.fillStyle='rgba(60,70,80,0.6)'; g.fillRect(x+R2(6,w-26),y+R2(6,h-20),18,12); }
  const lc=pick(C.lamps); for(let k=0;k<R2(0,6);k++){ const lx=x+R2(6,w-8), ly=y+R2(6,h-8); g.fillStyle=rgba(lc,R2(0.25,0.7)); g.fillRect(lx,ly,3,3); light(lx,ly,R2(10,26),lc,0.12); }
  if(key==='tokyo'&&RNG()<0.2){ const nc=pick(C.lamps); g.shadowColor=nc; g.shadowBlur=12; g.fillStyle=nc; g.fillRect(x+8,y+8,R2(20,50),4); shOff(g); } }
}
function prerenderMap(M){
 const C=M.C, pal=C.pal, key=M.key, cv=document.createElement('canvas'); cv.width=M.W; cv.height=M.H; const g=cv.getContext('2d');
 RNG=mkRng(hashStr(key)+7); LIGHTQ=[]; const FL=FLOORS[key]||{};
 g.fillStyle=pal.bg; g.fillRect(0,0,M.W,M.H); paintSkyline(g,M,key,pal,C);
 { const vg=g.createRadialGradient(M.W/2,M.H/2,Math.min(M.W,M.H)*0.2,M.W/2,M.H/2,Math.max(M.W,M.H)*0.75); vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(0,0,0,0.5)'); g.fillStyle=vg; g.fillRect(0,0,M.W,M.H); }
 const all=[...M.rooms.map(r=>({r,room:true})), ...M.links.flatMap(l=>l.rects.map(r=>({r,room:false})))];
 // ytre skygge fra bygningskroppen
 g.save(); shOn(g,26,14,18,0.6); g.fillStyle=pal.wall; all.forEach(({r})=>g.fillRect(r.x-16,r.y-16,r.w+32,r.h+32)); g.restore(); shOff(g);
 // vegger: tykkelse, topplist og fasade
 all.forEach(({r})=>{ const wg=g.createLinearGradient(r.x-16,r.y-16,r.x+r.w+16,r.y+r.h+16); wg.addColorStop(0,shade(pal.wall,0.2)); wg.addColorStop(1,shade(pal.wall,-0.25)); g.fillStyle=wg; g.fillRect(r.x-16,r.y-16,r.w+32,r.h+32); });
 all.forEach(({r})=>{ g.strokeStyle=shade(pal.wall,0.45); g.lineWidth=2; g.strokeRect(r.x-15,r.y-15,r.w+30,r.h+30); g.strokeStyle='rgba(0,0,0,0.5)'; g.lineWidth=2; g.strokeRect(r.x-2,r.y-2,r.w+4,r.h+4); });
 M.rooms.forEach(r=>paintFacade(g,key,r,pal,C));
 // korridorgulv
 M.links.forEach(l=>l.rects.forEach(r=>{ paintFloor(g,FL._c||'marble',r,key,null);
  if(key==='paris'){ const hz=r.w>r.h, rw=hz?{x:r.x,y:r.y+r.h/2-17,w:r.w,h:34}:{x:r.x+r.w/2-17,y:r.y,w:34,h:r.h}; g.fillStyle='#7a1c26'; g.fillRect(rw.x,rw.y,rw.w,rw.h); g.strokeStyle='#d8b060'; g.lineWidth=2; g.strokeRect(rw.x+3,rw.y+3,rw.w-6,rw.h-6); grain(g,rw,rw.w*rw.h/40,0.08); }
  if(pal.corridor){ g.fillStyle=pal.corridor; g.globalAlpha=0.5; g.fillRect(r.x,r.y,r.w,r.h); g.globalAlpha=1; } }));
 // romgulv
 M.rooms.forEach(r=>{ paintFloor(g,FL[r.id]||FL._||'marble',r,key,r);
  if(r.o.tint){ g.globalAlpha=0.55; g.fillStyle=r.o.tint; g.fillRect(r.x,r.y,r.w,r.h); g.globalAlpha=1; }
  if(r.o.dim){ g.fillStyle='rgba(10,5,0,0.25)'; g.fillRect(r.x,r.y,r.w,r.h); } });
 // korridor-AO, så rom-AO
 M.links.forEach(l=>l.rects.forEach(r=>wallAO(g,r,false)));
 M.rooms.forEach(r=>{ wallAO(g,r,true); const vg=g.createRadialGradient(r.cx,r.cy,Math.min(r.w,r.h)*0.3,r.cx,r.cy,Math.max(r.w,r.h)*0.8); vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(0,0,0,0.3)'); g.fillStyle=vg; g.fillRect(r.x,r.y,r.w,r.h); g.strokeStyle=rgba(pal.trim,0.22); g.lineWidth=1.5; g.strokeRect(r.x+1,r.y+1,r.w-2,r.h-2); });
 // vinduslys fra fasaden
 g.save(); g.globalCompositeOperation='lighter'; M.rooms.forEach(r=>{ if(r.o.dim) return; const col=key==='tokyo'?pal.trim2:pick(C.lamps); for(let x=r.x+20;x<r.x+r.w-40;x+=key==='paris'?96:110){ const lg=g.createLinearGradient(0,r.y,0,r.y+r.h*0.55); lg.addColorStop(0,rgba(col,0.075)); lg.addColorStop(1,rgba(col,0)); g.fillStyle=lg; g.beginPath(); g.moveTo(x,r.y); g.lineTo(x+30,r.y); g.lineTo(x+30+r.h*0.3,r.y+r.h*0.55); g.lineTo(x+r.h*0.3,r.y+r.h*0.55); g.closePath(); g.fill(); } }); g.restore();
 // rekvisitter
 M.rooms.forEach(r=>{ (C.props[r.id]||[]).forEach(p=>drawProp(g,p[0],r.x+p[1]*r.w,r.y+p[2]*r.h,p[3],pal,r)); });
 // bakt belysning: myke lysbassenger
 g.save(); g.globalCompositeOperation='lighter'; LIGHTQ.forEach(l=>{ const lg=g.createRadialGradient(l.x,l.y,1,l.x,l.y,l.r); lg.addColorStop(0,rgba(l.col,l.a)); lg.addColorStop(0.4,rgba(l.col,l.a*0.4)); lg.addColorStop(1,rgba(l.col,0)); g.fillStyle=lg; g.fillRect(l.x-l.r,l.y-l.r,l.r*2,l.r*2); }); g.restore();
 if(key==='london'){ M.rooms.forEach(r=>{ for(let i=0;i<3;i++){ const fx=r.x+R2(0,r.w), fy=r.y+R2(0,r.h), fr=R2(80,180); const fg=g.createRadialGradient(fx,fy,4,fx,fy,fr); fg.addColorStop(0,'rgba(200,210,220,0.035)'); fg.addColorStop(1,'rgba(200,210,220,0)'); g.fillStyle=fg; g.fillRect(fx-fr,fy-fr,fr*2,fr*2); } }); }
 // romnavn
 M.rooms.forEach(r=>{ g.save(); g.font='800 21px "Trebuchet MS",sans-serif'; g.textAlign='left'; const tx=rgba(pal.text.length===7?pal.text:'#ffffff',0.42); g.fillStyle='rgba(0,0,0,0.35)'; g.fillText(r.name.toUpperCase(), r.x+17, r.y+r.h-12); g.fillStyle=tx; g.fillText(r.name.toUpperCase(), r.x+16, r.y+r.h-14); g.restore(); });
 RNG=Math.random; return cv;
}
function hashStr(s){ let h=11; for(let i=0;i<s.length;i++) h=(h*31+s.charCodeAt(i))|0; return Math.abs(h); }

function box3(g,x,y,w,d,h,top,front,rad){ g.fillStyle=front; rr(g,x,y-h+d*0.2,w,d+h-d*0.2,rad||3); g.fill(); const tg=g.createLinearGradient(x,y-h,x+w,y-h+d); tg.addColorStop(0,shade(top,0.18)); tg.addColorStop(1,shade(top,-0.12)); g.fillStyle=tg; rr(g,x,y-h,w,d,rad||3); g.fill(); g.fillStyle='rgba(255,255,255,0.18)'; g.fillRect(x+2,y-h+1,w-4,1.2); }
function drawProp(g,t,x,y,col,pal,room){
 g.save(); col=col||pal.trim; let done=true;
 switch(t){
 case 'neon': { light(x,y+40,170,col,0.32); g.fillStyle='#0c0c14'; rr(g,x-56,y-22,112,44,10); g.fill(); glow(g,col,22); g.strokeStyle=col; g.lineWidth=4; rr(g,x-50,y-16,100,32,8); g.stroke(); g.lineWidth=3; for(let i=0;i<4;i++){ g.beginPath(); g.moveTo(x-36+i*22,y-7); g.lineTo(x-26+i*22,y+7); g.stroke(); } noGlow(g); g.strokeStyle='rgba(255,255,255,0.7)'; g.lineWidth=1; rr(g,x-50,y-16,100,32,8); g.stroke(); break; }
 case 'plant': case 'bonsai': { const bz=t==='bonsai'; shOn(g,10,6,8,0.5); const pg=g.createLinearGradient(x-16,y,x+16,y+20); pg.addColorStop(0,bz?'#4a4a56':'#a0623a'); pg.addColorStop(1,bz?'#1c1c24':'#5a321a'); g.fillStyle=pg; if(bz){ rr(g,x-26,y-2,52,18,4); g.fill(); } else { g.beginPath(); g.moveTo(x-15,y-4); g.lineTo(x+15,y-4); g.lineTo(x+11,y+16); g.lineTo(x-11,y+16); g.closePath(); g.fill(); } shOff(g);
  g.fillStyle='#2a1a10'; g.beginPath(); g.ellipse(x,y-3,bz?22:13,4,0,0,7); g.fill();
  if(bz){ g.strokeStyle='#4a3020'; g.lineWidth=4; g.lineCap='round'; g.beginPath(); g.moveTo(x,y-3); g.quadraticCurveTo(x-12,y-16,x+4,y-26); g.quadraticCurveTo(x+12,y-30,x+18,y-24); g.stroke(); [[x-10,y-20,13],[x+6,y-30,15],[x+20,y-24,11]].forEach(([cx,cy,rd])=>{ const lg=g.createRadialGradient(cx-4,cy-4,2,cx,cy,rd); lg.addColorStop(0,'#8ad07a'); lg.addColorStop(1,'#1e4a26'); g.fillStyle=lg; g.beginPath(); g.ellipse(cx,cy,rd,rd*0.6,0,0,7); g.fill(); }); }
  else { for(let i=0;i<9;i++){ const a=i/9*6.28+0.3, lx=x+Math.cos(a)*12, ly=y-14+Math.sin(a)*9; const lg=g.createRadialGradient(lx-3,ly-4,1,lx,ly,13); lg.addColorStop(0,'#9be07a'); lg.addColorStop(0.6,'#3a8a3e'); lg.addColorStop(1,'#163a1e'); g.fillStyle=lg; g.save(); g.translate(lx,ly); g.rotate(a); g.beginPath(); g.ellipse(4,0,12,6,0,0,7); g.fill(); g.strokeStyle='rgba(20,60,20,0.5)'; g.lineWidth=0.8; g.beginPath(); g.moveTo(-6,0); g.lineTo(14,0); g.stroke(); g.restore(); } } break; }
 case 'sofa': case 'leathersofa': { const lc=t==='leathersofa'?'#5a2e1a':shade(pal.trim,-0.45), fc=t==='leathersofa'?'#3a1c10':shade(pal.face,0.05); shOn(g,14,8,10,0.55); g.fillStyle=fc; rr(g,x-66,y-28,132,56,14); g.fill(); shOff(g);
  const bg=g.createLinearGradient(0,y-28,0,y-12); bg.addColorStop(0,shade(lc,0.3)); bg.addColorStop(1,lc); g.fillStyle=bg; rr(g,x-62,y-26,124,18,9); g.fill(); [-1,0,1].forEach(k=>{ const cg=g.createLinearGradient(0,y-8,0,y+20); cg.addColorStop(0,shade(lc,0.25)); cg.addColorStop(1,shade(lc,-0.2)); g.fillStyle=cg; rr(g,x-58+(k+1)*39,y-8,38,28,7); g.fill(); g.fillStyle='rgba(255,255,255,0.16)'; g.fillRect(x-54+(k+1)*39,y-6,28,2); });
  g.fillStyle=fc; rr(g,x-68,y-24,12,50,6); g.fill(); rr(g,x+56,y-24,12,50,6); g.fill(); if(t==='leathersofa'){ g.fillStyle='rgba(30,10,0,0.5)'; for(let i=0;i<6;i++){ g.beginPath(); g.arc(x-50+i*20,y-18,1.4,0,7); g.fill(); } } break; }
 case 'lamp': { light(x,y,150,'#ffd59a',0.4); shOn(g,8,4,6,0.5); g.fillStyle='#2a2420'; g.beginPath(); g.arc(x,y,13,0,7); g.fill(); shOff(g); glow(g,'#ffd59a',30); const lg=g.createRadialGradient(x-3,y-3,1,x,y,10); lg.addColorStop(0,'#fffbe8'); lg.addColorStop(1,'#ffc870'); g.fillStyle=lg; g.beginPath(); g.arc(x,y,10,0,7); g.fill(); noGlow(g); g.strokeStyle='#c9a24a'; g.lineWidth=2; g.beginPath(); g.arc(x,y,12,0,7); g.stroke(); break; }
 case 'streetlamp': { light(x,y+10,200,'#ffc070',0.38); light(x,y,90,'#fff0c8',0.22); shOn(g,6,22,26,0.45); g.fillStyle='#1c1c20'; g.fillRect(x-3,y-4,6,20); shOff(g); g.fillStyle='#24242a'; g.beginPath(); g.arc(x,y+16,9,0,7); g.fill(); g.strokeStyle='#3a3a42'; g.lineWidth=2; g.beginPath(); g.arc(x,y+16,9,0,7); g.stroke();
  glow(g,'#ffcc80',34); g.fillStyle='#ffe2a6'; g.beginPath(); g.moveTo(x-10,y-14); g.lineTo(x+10,y-14); g.lineTo(x+7,y+2); g.lineTo(x-7,y+2); g.closePath(); g.fill(); noGlow(g); g.strokeStyle='#14141a'; g.lineWidth=2; g.beginPath(); g.moveTo(x-10,y-14); g.lineTo(x+10,y-14); g.lineTo(x+7,y+2); g.lineTo(x-7,y+2); g.closePath(); g.moveTo(x,y-14); g.lineTo(x,y+2); g.stroke(); g.fillStyle='#14141a'; g.beginPath(); g.moveTo(x-12,y-14); g.lineTo(x,y-22); g.lineTo(x+12,y-14); g.closePath(); g.fill(); break; }
 case 'wlantern': { light(x,y+30,140,'#ffb347',0.38); glow(g,'#ffb347',26); g.fillStyle='#ffcf7a'; g.beginPath(); g.ellipse(x,y,7,10,0,0,7); g.fill(); noGlow(g); g.strokeStyle='#2a1a0a'; g.lineWidth=2; g.strokeRect(x-8,y-11,16,22); g.beginPath(); g.moveTo(x,y-11); g.lineTo(x,y+11); g.stroke(); g.fillStyle='#2a1a0a'; g.fillRect(x-10,y-14,20,4); break; }
 case 'crate': { shOn(g,10,7,9,0.55); box3(g,x-26,y+24,52,46,8,'#7a5028','#3e2410',3); shOff(g); g.save(); g.beginPath(); g.rect(x-26,y-24,52,46); g.clip(); g.strokeStyle='rgba(60,35,15,0.55)'; g.lineWidth=1; for(let i=-20;i<26;i+=9){ g.beginPath(); g.moveTo(x-26,y+i); g.lineTo(x+26,y+i); g.stroke(); } g.restore();
  g.fillStyle='#22252a'; g.fillRect(x-26,y-17,52,5); g.fillRect(x-26,y+12,52,5); g.fillStyle='rgba(255,255,255,0.35)'; g.fillRect(x-26,y-17,52,1); g.fillRect(x-26,y+12,52,1); g.fillStyle='#8a9098'; [[-22,-15],[22,-15],[-22,14],[22,14]].forEach(p=>{ g.beginPath(); g.arc(x+p[0],y+p[1],1.4,0,7); g.fill(); });
  g.strokeStyle='#c8a86a'; g.lineWidth=2.4; g.beginPath(); g.moveTo(x+4,y-24); g.quadraticCurveTo(x+8,y,x+3,y+22); g.stroke(); g.strokeStyle='rgba(90,60,20,0.6)'; g.lineWidth=0.8; g.setLineDash([2,2]); g.stroke(); g.setLineDash([]); g.fillStyle='rgba(20,10,0,0.55)'; g.font='700 9px sans-serif'; g.textAlign='center'; g.fillText('FRAGILE',x-10,y+6); break; }
 case 'ropecoil': { shOn(g,6,4,5,0.5); g.fillStyle='#8a6a3a'; g.beginPath(); g.arc(x,y,22,0,7); g.fill(); shOff(g); g.strokeStyle='#c8a86a'; for(let k=0;k<5;k++){ g.lineWidth=3; g.beginPath(); g.arc(x,y,20-k*4,0,7); g.stroke(); g.strokeStyle=k%2?'#c8a86a':'#a8884a'; } g.fillStyle='#2a1a0a'; g.beginPath(); g.arc(x,y,3,0,7); g.fill(); break; }
 case 'bollard': { shOn(g,6,6,8,0.55); const bg=g.createRadialGradient(x-4,y-4,1,x,y,12); bg.addColorStop(0,'#5a5e66'); bg.addColorStop(1,'#16181c'); g.fillStyle=bg; g.beginPath(); g.arc(x,y,12,0,7); g.fill(); shOff(g); g.fillStyle='rgba(255,255,255,0.3)'; g.beginPath(); g.arc(x-4,y-4,3,0,7); g.fill(); g.strokeStyle='#c8a86a'; g.lineWidth=2.4; g.beginPath(); g.arc(x,y,14,0.4,2.6); g.stroke(); break; }
 case 'puddle': puddle(g,x,y,R2(40,70),R2(14,22),pick(['#ffcc80','#9fd3ff',pal.trim])); break;
 case 'server': { light(x,y+10,90,'#2ef2ff',0.18); shOn(g,12,8,10,0.6); const sg=g.createLinearGradient(x-24,0,x+24,0); sg.addColorStop(0,'#2a3046'); sg.addColorStop(1,'#141824'); g.fillStyle=sg; rr(g,x-24,y-46,48,92,4); g.fill(); shOff(g); g.fillStyle='rgba(255,255,255,0.12)'; g.fillRect(x-24,y-46,48,2);
  for(let i=0;i<8;i++){ g.fillStyle='#0b0d14'; g.fillRect(x-20,y-40+i*11,40,8); g.fillStyle='rgba(255,255,255,0.08)'; g.fillRect(x-20,y-40+i*11,40,1); for(let k=0;k<4;k++){ const c=pick(['#2ef2ff','#39ff8a','#ff3fa4','#2ef2ff','#39ff8a']); g.fillStyle=c; glow(g,c,6); g.fillRect(x-17+k*5,y-37+i*11,2.6,2.6); noGlow(g);} g.fillStyle='#2a3040'; for(let k=0;k<5;k++) g.fillRect(x+2+k*3.4,y-38+i*11,2,5); } break; }
 case 'console': case 'camconsole': { const cc=t==='camconsole'?'#3ec7c7':(col||'#2ef2ff'); light(x,y-10,120,cc,0.22); shOn(g,12,7,10,0.55); g.fillStyle='#1c2230'; rr(g,x-70,y-18,140,44,10); g.fill(); shOff(g); g.fillStyle='#2a3244'; rr(g,x-64,y-14,128,18,6); g.fill();
  for(let i=0;i<(t==='camconsole'?4:3);i++){ const n=t==='camconsole'?4:3, sw=128/n-6, sx=x-62+i*(sw+6); g.fillStyle='#05080c'; g.fillRect(sx,y-40,sw,24); glow(g,cc,10); g.fillStyle=rgba(cc,0.35); g.fillRect(sx+2,y-38,sw-4,20); noGlow(g); if(t==='camconsole'){ g.fillStyle='rgba(200,240,255,0.25)'; g.fillRect(sx+4,y-32,8,10); g.fillRect(sx+14,y-26,12,5); g.fillStyle='#ff4040'; g.beginPath(); g.arc(sx+sw-6,y-35,1.4,0,7); g.fill(); } else { g.strokeStyle=cc; g.lineWidth=1; g.beginPath(); for(let k=0;k<6;k++) g.lineTo(sx+3+k*(sw-6)/5,y-28+R2(-7,7)); g.stroke(); } }
  for(let k=0;k<10;k++){ g.fillStyle=pick(['#ff4040','#39ff8a','#ffd23f','#2ef2ff']); g.fillRect(x-58+k*12,y+10,6,4); } break; }
 case 'vending': { const vc=col||'#ff3fa4'; light(x,y+20,110,vc,0.28); shOn(g,12,7,10,0.6); g.fillStyle=shade(vc,-0.55); rr(g,x-24,y-36,48,70,5); g.fill(); shOff(g); glow(g,vc,14); g.fillStyle=rgba(vc,0.35); g.fillRect(x-20,y-32,28,48); noGlow(g);
  for(let r2=0;r2<5;r2++) for(let c2=0;c2<3;c2++){ g.fillStyle=pick(['#ffd23f','#2ef2ff','#ff6a3d','#ffffff','#39ff8a']); rr(g,x-18+c2*9,y-30+r2*9,6,7,2); g.fill(); } g.fillStyle='#0a0a12'; g.fillRect(x+10,y-30,10,20); g.fillStyle='#ffd23f'; g.fillRect(x+12,y-26,6,3); g.fillStyle='#05050a'; g.fillRect(x-20,y+20,40,8); g.fillStyle='rgba(255,255,255,0.18)'; g.fillRect(x-20,y-32,2,48); break; }
 case 'glasstable': { shOn(g,10,6,8,0.4); g.fillStyle='rgba(180,220,255,0.22)'; rr(g,x-44,y-24,88,48,8); g.fill(); shOff(g); g.strokeStyle='rgba(200,240,255,0.7)'; g.lineWidth=1.5; rr(g,x-44,y-24,88,48,8); g.stroke(); g.fillStyle='rgba(255,255,255,0.35)'; g.beginPath(); g.moveTo(x-38,y-20); g.lineTo(x-20,y-20); g.lineTo(x-34,y+18); g.lineTo(x-40,y+18); g.closePath(); g.fill(); g.fillStyle='#e8e0d0'; g.beginPath(); g.arc(x+18,y,6,0,7); g.fill(); g.fillStyle='#3a2010'; g.beginPath(); g.arc(x+18,y,4,0,7); g.fill(); break; }
 case 'screen': { light(x,y+20,120,col,0.25); shOn(g,10,6,8,0.5); g.fillStyle='#0a0f18'; rr(g,x-46,y-28,92,56,6); g.fill(); shOff(g); glow(g,col,20); g.fillStyle=rgba(col,0.3); g.fillRect(x-40,y-22,80,44); noGlow(g); g.strokeStyle=rgba(col,0.35); g.lineWidth=0.6; for(let i=-20;i<22;i+=4){ g.beginPath(); g.moveTo(x-40,y+i); g.lineTo(x+40,y+i); g.stroke(); } g.strokeStyle=col; g.lineWidth=2; g.beginPath(); for(let i=0;i<9;i++) g.lineTo(x-36+i*9,y+R2(-14,14)); g.stroke(); g.fillStyle='rgba(255,255,255,0.15)'; g.beginPath(); g.moveTo(x-40,y-22); g.lineTo(x-10,y-22); g.lineTo(x-30,y+22); g.lineTo(x-40,y+22); g.closePath(); g.fill(); break; }
 case 'desk': { light(x,y-6,80,'#7fd3ff',0.16); shOn(g,12,7,10,0.55); box3(g,x-48,y+24,96,40,8,'#6a4a30','#3a2616',4); shOff(g); g.fillStyle='rgba(255,230,200,0.12)'; g.fillRect(x-44,y-14,88,2);
  g.fillStyle='#14161c'; rr(g,x-20,y-30,40,26,3); g.fill(); glow(g,'#7fd3ff',10); const sg=g.createLinearGradient(x-17,y-27,x+17,y-7); sg.addColorStop(0,'#9fe0ff'); sg.addColorStop(1,'#2a78c8'); g.fillStyle=sg; g.fillRect(x-17,y-27,34,19); noGlow(g); g.fillStyle='rgba(255,255,255,0.6)'; for(let i=0;i<4;i++) g.fillRect(x-14,y-24+i*4,R2(10,26),1.4);
  g.fillStyle='#2a2c34'; rr(g,x-16,y,32,8,2); g.fill(); g.fillStyle='#e8e4dc'; g.fillRect(x+22,y-10,14,18); g.fillStyle='#8a5a3a'; g.beginPath(); g.arc(x-32,y-4,5,0,7); g.fill(); g.fillStyle='#2a1a10'; g.beginPath(); g.arc(x-32,y-4,3.4,0,7); g.fill(); g.fillStyle='#1a1c22'; g.beginPath(); g.arc(x,y+40,13,0,7); g.fill(); break; }
 case 'lantern': { light(x,y+10,150,'#ff5a3a',0.34); glow(g,'#ff4a3a',26); const lg=g.createRadialGradient(x-5,y-6,2,x,y,20); lg.addColorStop(0,'#ff9a6a'); lg.addColorStop(1,'#c8201a'); g.fillStyle=lg; g.beginPath(); g.ellipse(x,y,16,20,0,0,7); g.fill(); noGlow(g); g.strokeStyle='rgba(80,0,0,0.45)'; g.lineWidth=1.5; for(let i=-1;i<=1;i++){ g.beginPath(); g.ellipse(x,y,16*Math.abs(i)*0.6+3,20,0,0,7); g.stroke(); } g.fillStyle='#1a1a1a'; g.fillRect(x-7,y-24,14,5); g.fillRect(x-7,y+19,14,4); g.fillStyle='#ffd23f'; g.fillRect(x-1,y+23,2,8); break; }
 case 'arcade': { light(x,y+10,110,col,0.3); shOn(g,12,7,10,0.6); box3(g,x-26,y+32,52,22,42,'#2a2238','#14101e',5); shOff(g); glow(g,col,18); g.fillStyle=col; g.fillRect(x-19,y-26,38,24); noGlow(g); g.fillStyle='rgba(0,0,0,0.4)'; for(let i=0;i<24;i+=3) g.fillRect(x-19,y-26+i,38,1); g.fillStyle='#fff'; g.fillRect(x-6,y-18,6,6); g.fillStyle='#111'; rr(g,x-22,y+2,44,16,3); g.fill(); g.fillStyle='#ff3030'; g.beginPath(); g.arc(x-10,y+10,4,0,7); g.fill(); g.fillStyle='#ffd23f'; g.beginPath(); g.arc(x+4,y+10,4,0,7); g.fill(); g.fillStyle='#2ef2ff'; g.beginPath(); g.arc(x+13,y+8,3,0,7); g.fill(); break; }
 case 'rails': { const w=room.w-40; g.fillStyle='#1a1814'; g.fillRect(x-w/2,y-30,w,60); for(let i=0;i<w;i+=22){ const tg=g.createLinearGradient(0,y-26,0,y+26); tg.addColorStop(0,'#5a4a3a'); tg.addColorStop(1,'#2e241a'); g.fillStyle=tg; g.fillRect(x-w/2+i,y-26,11,52); } grain(g,{x:x-w/2,y:y-30,w,h:60},w/2,0.15);
  [y-16,y+12].forEach(ry=>{ g.fillStyle='#6a727c'; g.fillRect(x-w/2,ry,w,4); g.fillStyle='rgba(230,240,255,0.8)'; g.fillRect(x-w/2,ry,w,1.3); });
  g.fillStyle='#8a8a90'; g.fillRect(x-w/2,y+30,w,6); g.fillStyle='#f0c020'; g.fillRect(x-w/2,y+38,w,10); g.fillStyle='rgba(0,0,0,0.35)'; for(let i=0;i<w;i+=10) g.fillRect(x-w/2+i+3,y+41,4,4); g.fillStyle='rgba(255,255,255,0.3)'; g.fillRect(x-w/2,y+38,w,1.5); break; }
 case 'subwayrail': { shOn(g,6,5,7,0.5); g.strokeStyle='#2a6a3a'; g.lineWidth=5; g.lineCap='round'; g.beginPath(); g.moveTo(x-30,y-40); g.lineTo(x-30,y+40); g.moveTo(x+30,y-40); g.lineTo(x+30,y+40); g.stroke(); shOff(g); g.fillStyle='#0a0a0e'; g.fillRect(x-26,y-36,52,72); for(let i=0;i<7;i++){ g.fillStyle=shade('#6a6a70',-i*0.1); g.fillRect(x-24,y-34+i*10,48,8); } g.fillStyle='#2a6a3a'; g.beginPath(); g.arc(x-30,y-46,7,0,7); g.arc(x+30,y-46,7,0,7); g.fill(); glow(g,'#9cffb0',12); g.fillStyle='#eaffee'; g.beginPath(); g.arc(x-30,y-46,4,0,7); g.arc(x+30,y-46,4,0,7); g.fill(); noGlow(g); light(x,y-40,90,'#c8ffd8',0.2); break; }
 case 'bench': { shOn(g,8,6,8,0.5); g.fillStyle='#3a2414'; rr(g,x-52,y-12,104,24,6); g.fill(); shOff(g); for(let i=0;i<4;i++){ const bg=g.createLinearGradient(0,y-10+i*5,0,y-6+i*5); bg.addColorStop(0,'#a8784a'); bg.addColorStop(1,'#6a4424'); g.fillStyle=bg; g.fillRect(x-50,y-10+i*5.4,100,4.4); } g.fillStyle='#2a2a30'; g.fillRect(x-48,y-12,5,24); g.fillRect(x+43,y-12,5,24); break; }
 case 'counter': case 'coffeebar': { shOn(g,14,8,10,0.55); box3(g,x-104,y+22,208,26,16,'#8a5a32','#3e2512',8); shOff(g); g.fillStyle='rgba(255,230,180,0.22)'; g.fillRect(x-100,y-4,200,2);
  if(t==='coffeebar'||col==='coffee'){ g.fillStyle='#c0c4ca'; rr(g,x-40,y-14,36,14,3); g.fill(); g.fillStyle='#2a2a30'; g.fillRect(x-36,y-10,28,4); g.fillStyle='#fff'; [[x+10,y-6],[x+24,y-8],[x+38,y-6]].forEach(p=>{ g.beginPath(); g.arc(p[0],p[1],4,0,7); g.fill(); g.fillStyle='#4a2a14'; g.beginPath(); g.arc(p[0],p[1],2.6,0,7); g.fill(); g.fillStyle='#fff'; }); light(x,y,130,'#ffcf8a',0.24); }
  else { g.fillStyle='#d8b060'; g.fillRect(x-104,y+20,208,2); [x-60,x+50].forEach(bx=>{ g.fillStyle='#2a2a30'; g.fillRect(bx,y-12,14,8); g.fillStyle='#c9a24a'; g.beginPath(); g.arc(bx+7,y-14,4,0,7); g.fill(); }); light(x,y,120,'#ffd08a',0.2); }
  for(let i=0;i<5;i++){ g.fillStyle='#1a1008'; g.beginPath(); g.arc(x-80+i*40,y+38,11,0,7); g.fill(); const sg=g.createRadialGradient(x-83+i*40,y+34,1,x-80+i*40,y+37,8); sg.addColorStop(0,'#e05a4a'); sg.addColorStop(1,'#8a1a1a'); g.fillStyle=sg; g.beginPath(); g.arc(x-80+i*40,y+37,8,0,7); g.fill(); } break; }
 case 'painting': { const cone=g.createLinearGradient(0,y,0,y+150); cone.addColorStop(0,'rgba(255,230,170,0.22)'); cone.addColorStop(1,'rgba(255,230,170,0)'); g.save(); g.globalCompositeOperation='lighter'; g.fillStyle=cone; g.beginPath(); g.moveTo(x-40,y+40); g.lineTo(x+40,y+40); g.lineTo(x+80,y+150); g.lineTo(x-80,y+150); g.closePath(); g.fill(); g.restore(); light(x,y+60,110,'#ffe4a8',0.22);
  shOn(g,12,6,10,0.6); const fg=g.createLinearGradient(x-50,y-10,x+50,y+56); fg.addColorStop(0,'#fff0a8'); fg.addColorStop(0.4,'#d8a540'); fg.addColorStop(1,'#7a4c10'); g.fillStyle=fg; g.fillRect(x-52,y-12,104,70); shOff(g);
  g.strokeStyle='rgba(255,250,210,0.7)'; g.lineWidth=1; g.strokeRect(x-48,y-8,96,62); g.strokeStyle='rgba(90,50,0,0.6)'; g.strokeRect(x-44,y-4,88,54); g.fillStyle=shade(col,-0.45); g.fillRect(x-42,y-2,84,50);
  for(let i=0;i<22;i++){ g.fillStyle=i%3?(i%2?col:'#ffe9c0'):shade(col,0.4); g.globalAlpha=0.55; g.beginPath(); g.ellipse(x+R2(-36,36),y+R2(4,44),R2(3,13),R2(2,7),R2(0,3),0,7); g.fill(); g.globalAlpha=1; }
  g.fillStyle='rgba(255,255,255,0.12)'; g.beginPath(); g.moveTo(x-42,y-2); g.lineTo(x-12,y-2); g.lineTo(x-32,y+48); g.lineTo(x-42,y+48); g.closePath(); g.fill(); g.fillStyle='#d8b060'; g.fillRect(x-10,y+62,20,5); break; }
 case 'statue': { light(x,y-30,100,'#fff4dc',0.2); shOn(g,14,10,12,0.55); box3(g,x-28,y+30,56,22,18,'#e4dccb','#9a9282',3); shOff(g); g.fillStyle='#c9a24a'; g.fillRect(x-28,y+8,56,2);
  shOn(g,10,8,10,0.4); const sg2=g.createRadialGradient(x-6,y-40,4,x,y-30,30); sg2.addColorStop(0,'#ffffff'); sg2.addColorStop(0.7,'#d6cfc0'); sg2.addColorStop(1,'#8a8476'); g.fillStyle=sg2; g.beginPath(); g.moveTo(x-12,y-4); g.quadraticCurveTo(x-18,y-30,x-8,y-46); g.lineTo(x+8,y-46); g.quadraticCurveTo(x+18,y-30,x+12,y-4); g.closePath(); g.fill(); g.beginPath(); g.arc(x,y-56,10,0,7); g.fill(); shOff(g);
  g.strokeStyle='rgba(120,110,95,0.45)'; g.lineWidth=1; for(let i=0;i<4;i++){ g.beginPath(); g.moveTo(x-8+i*4,y-40); g.quadraticCurveTo(x-10+i*5,y-22,x-8+i*5,y-6); g.stroke(); } g.strokeStyle='#d6cfc0'; g.lineWidth=5; g.lineCap='round'; g.beginPath(); g.moveTo(x+8,y-42); g.quadraticCurveTo(x+22,y-50,x+20,y-66); g.stroke(); break; }
 case 'stanchion': { g.strokeStyle='#7a1022'; g.lineWidth=4; g.beginPath(); const pts=[[-70,30],[0,46],[70,30]]; g.moveTo(x-70,y+30); g.quadraticCurveTo(x-35,y+48,x,y+46); g.quadraticCurveTo(x+35,y+48,x+70,y+30); g.stroke(); g.strokeStyle='rgba(255,120,140,0.4)'; g.lineWidth=1.2; g.stroke(); pts.forEach(p=>{ shOn(g,4,3,4,0.5); const pg=g.createRadialGradient(x+p[0]-2,y+p[1]-2,1,x+p[0],y+p[1],6); pg.addColorStop(0,'#fff4c0'); pg.addColorStop(1,'#a8781a'); g.fillStyle=pg; g.beginPath(); g.arc(x+p[0],y+p[1],6,0,7); g.fill(); shOff(g); }); break; }
 case 'pillar': { shOn(g,14,12,14,0.55); const pg=g.createLinearGradient(x-20,0,x+20,0); pg.addColorStop(0,col==='stone'?'#6a5a48':'#f0e6d2'); pg.addColorStop(0.4,col==='stone'?'#8a7860':'#ffffff'); pg.addColorStop(1,col==='stone'?'#3a3024':'#a89c86'); g.fillStyle=pg; g.beginPath(); g.arc(x,y,20,0,7); g.fill(); shOff(g); g.strokeStyle='rgba(0,0,0,0.2)'; g.lineWidth=1; for(let a=0;a<6.28;a+=0.52){ g.beginPath(); g.moveTo(x+Math.cos(a)*8,y+Math.sin(a)*8); g.lineTo(x+Math.cos(a)*19,y+Math.sin(a)*19); g.stroke(); } g.strokeStyle='#c9a24a'; g.lineWidth=2; g.beginPath(); g.arc(x,y,22,0,7); g.stroke(); break; }
 case 'rug': { const rw=Math.min(room.w*0.42,240), rh=Math.min(room.h*0.36,130); g.fillStyle='rgba(0,0,0,0.25)'; g.fillRect(x-rw/2+4,y-rh/2+5,rw,rh); const base=col&&col.length===7?col:'#7a1c26'; g.fillStyle=base; g.fillRect(x-rw/2,y-rh/2,rw,rh); g.strokeStyle='#d8b060'; g.lineWidth=3; g.strokeRect(x-rw/2+8,y-rh/2+8,rw-16,rh-16); g.lineWidth=1; g.strokeRect(x-rw/2+14,y-rh/2+14,rw-28,rh-28);
  g.fillStyle='rgba(216,176,96,0.5)'; g.beginPath(); g.ellipse(x,y,rw*0.22,rh*0.24,0,0,7); g.fill(); g.fillStyle=shade(base,-0.3); g.beginPath(); g.ellipse(x,y,rw*0.14,rh*0.15,0,0,7); g.fill(); for(let i=0;i<8;i++){ const a=i/8*6.28; g.fillStyle='rgba(216,176,96,0.45)'; g.beginPath(); g.arc(x+Math.cos(a)*rw*0.34,y+Math.sin(a)*rh*0.32,4,0,7); g.fill(); }
  g.strokeStyle='#efe2c4'; g.lineWidth=1.2; for(let fx=x-rw/2+2;fx<x+rw/2;fx+=4){ g.beginPath(); g.moveTo(fx,y-rh/2); g.lineTo(fx,y-rh/2-6); g.moveTo(fx,y+rh/2); g.lineTo(fx,y+rh/2+6); g.stroke(); } grain(g,{x:x-rw/2,y:y-rh/2,w:rw,h:rh},rw*rh/30,0.08); break; }
 case 'brassdeco': { g.strokeStyle='rgba(212,170,80,0.85)'; g.lineWidth=3; g.beginPath(); g.arc(x,y,70,0,7); g.stroke(); g.lineWidth=1.5; g.beginPath(); g.arc(x,y,58,0,7); g.stroke(); for(let i=0;i<16;i++){ const a=i/16*6.28; g.beginPath(); g.moveTo(x+Math.cos(a)*58,y+Math.sin(a)*58); g.lineTo(x+Math.cos(a+0.2)*70,y+Math.sin(a+0.2)*70); g.stroke(); } break; }
 case 'chandelier': { light(x,y,220,'#ffcf6b',0.3); g.save(); g.globalAlpha=0.6; g.fillStyle='rgba(0,0,0,0.35)'; g.beginPath(); g.ellipse(x+16,y+22,50,26,0,0,7); g.fill(); g.restore(); glow(g,'#ffcf6b',30); g.strokeStyle='#e8b84a'; g.lineWidth=5; g.beginPath(); g.arc(x,y,46,0,7); g.stroke(); g.beginPath(); g.arc(x,y,22,0,7); g.stroke(); noGlow(g); g.strokeStyle='rgba(255,250,220,0.8)'; g.lineWidth=1.2; g.beginPath(); g.arc(x,y,46,3.4,5.2); g.stroke();
  for(let i=0;i<10;i++){ const a=i/10*6.28; glow(g,'#fff1c9',12); g.fillStyle='#fff6dc'; g.beginPath(); g.arc(x+Math.cos(a)*46,y+Math.sin(a)*46,5,0,7); g.fill(); noGlow(g); g.strokeStyle='rgba(232,184,74,0.7)'; g.lineWidth=1.5; g.beginPath(); g.moveTo(x+Math.cos(a)*22,y+Math.sin(a)*22); g.lineTo(x+Math.cos(a)*46,y+Math.sin(a)*46); g.stroke(); } g.fillStyle='#fff'; for(let i=0;i<14;i++){ const a=R2(0,6.28), rd=R2(26,44); g.fillRect(x+Math.cos(a)*rd,y+Math.sin(a)*rd,1.5,1.5); } break; }
 case 'table': case 'bistro': { const bis=t==='bistro'; shOn(g,10,6,9,0.5); for(let i=0;i<(bis?2:3);i++){ const a=bis?(i?0:3.14):i*2.09-1.57; g.fillStyle=bis?'#2a2a30':'#3a2414'; g.beginPath(); g.arc(x+Math.cos(a)*(bis?36:42),y+Math.sin(a)*(bis?14:42),bis?10:12,0,7); g.fill(); }
  const tg=g.createRadialGradient(x-8,y-8,4,x,y,bis?24:30); tg.addColorStop(0,bis?'#f4f0ea':'#fff6e6'); tg.addColorStop(1,bis?'#a8a29a':'#cdbb9c'); g.fillStyle=tg; g.beginPath(); g.arc(x,y,bis?22:28,0,7); g.fill(); shOff(g); g.strokeStyle=bis?'#c9a24a':'rgba(120,90,50,0.6)'; g.lineWidth=bis?2:1; g.beginPath(); g.arc(x,y,bis?22:28,0,7); g.stroke();
  if(bis){ g.fillStyle='#fff'; g.beginPath(); g.arc(x-7,y-3,5,0,7); g.fill(); g.fillStyle='#4a2a14'; g.beginPath(); g.arc(x-7,y-3,3.2,0,7); g.fill(); g.fillStyle='#e8dcc8'; g.beginPath(); g.ellipse(x+8,y+4,7,4,0.3,0,7); g.fill(); g.fillStyle='#c8803a'; g.beginPath(); g.ellipse(x+8,y+3,4,2,0.3,0,7); g.fill(); light(x,y,70,'#ffd08a',0.12); }
  else { g.fillStyle='#7a3a2a'; g.beginPath(); g.arc(x+6,y-4,6,0,7); g.fill(); g.fillStyle='rgba(255,220,120,0.7)'; g.beginPath(); g.arc(x-8,y+6,4,0,7); g.fill(); } break; }
 case 'barrel': { shOn(g,10,6,8,0.55); const bg=g.createRadialGradient(x-6,y-6,3,x,y,22); bg.addColorStop(0,'#b8844a'); bg.addColorStop(1,'#4a2c12'); g.fillStyle=bg; g.beginPath(); g.arc(x,y,22,0,7); g.fill(); shOff(g); g.strokeStyle='rgba(40,20,5,0.4)'; g.lineWidth=1; for(let a=0;a<6.28;a+=0.6){ g.beginPath(); g.moveTo(x+Math.cos(a)*6,y+Math.sin(a)*6); g.lineTo(x+Math.cos(a)*20,y+Math.sin(a)*20); g.stroke(); } [21,13].forEach(rd=>{ g.strokeStyle='#3a3a40'; g.lineWidth=2.6; g.beginPath(); g.arc(x,y,rd,0,7); g.stroke(); g.strokeStyle='rgba(255,255,255,0.35)'; g.lineWidth=0.8; g.beginPath(); g.arc(x,y,rd,3.6,4.8); g.stroke(); }); break; }
 case 'candles': { light(x,y,110,'#ffb347',0.34); for(let i=0;i<3;i++){ const cx=x-14+i*14; const cg=g.createLinearGradient(cx-3,0,cx+3,0); cg.addColorStop(0,'#fffaf0'); cg.addColorStop(1,'#c8b898'); g.fillStyle=cg; g.fillRect(cx-3,y-4-i*3,6,18+i*3); g.fillStyle='rgba(255,250,230,0.7)'; g.fillRect(cx-3,y-4-i*3,6,2); glow(g,'#ffb347',20); g.fillStyle='#ffcf6b'; g.beginPath(); g.ellipse(cx,y-9-i*3,3,6,0,0,7); g.fill(); noGlow(g); g.fillStyle='#fff6d0'; g.beginPath(); g.ellipse(cx,y-8-i*3,1.2,2.6,0,0,7); g.fill(); } break; }
 case 'gears': { for(let k=0;k<2;k++){ const gx=x+k*34-17, gy=y+k*10, rad=22-k*6; shOn(g,8,5,7,0.5); const gg=g.createRadialGradient(gx-6,gy-6,2,gx,gy,rad+7); gg.addColorStop(0,'#f0cc7a'); gg.addColorStop(0.6,'#b8883a'); gg.addColorStop(1,'#6a4a1a'); g.fillStyle=gg; g.beginPath(); for(let i=0;i<20;i++){ const a=i/20*6.28, rd=i%2?rad:rad+7; g.lineTo(gx+Math.cos(a)*rd,gy+Math.sin(a)*rd);} g.closePath(); g.fill(); shOff(g); g.fillStyle='#3a2a1a'; g.beginPath(); g.arc(gx,gy,6,0,7); g.fill(); g.strokeStyle='rgba(255,240,200,0.5)'; g.lineWidth=1; g.beginPath(); g.arc(gx,gy,rad-5,3.5,5); g.stroke(); } break; }
 case 'water': { if(y>=room.y+room.h-2){ const wy=room.y+room.h+16; g.fillStyle='#8a8478'; g.fillRect(room.x-16,wy-4,room.w+32,8); for(let qx=room.x-16;qx<room.x+room.w+16;qx+=26){ g.fillStyle=shade('#8a8478',(RNG()-0.5)*0.3); g.fillRect(qx+1,wy-4,24,8); }
   const wg=g.createLinearGradient(0,wy+4,0,wy+150); wg.addColorStop(0,'#0e2430'); wg.addColorStop(1,'#03090e'); g.fillStyle=wg; g.fillRect(room.x-16,wy+4,room.w+32,150);
   for(let i=0;i<room.w/40;i++){ const rx=room.x+R2(0,room.w), lc=pick(pal.trim?[pal.trim,'#ffcc80']:['#ffcc80']); const rg=g.createLinearGradient(0,wy+6,0,wy+120); rg.addColorStop(0,rgba(lc,0.3)); rg.addColorStop(1,rgba(lc,0)); g.fillStyle=rg; for(let k=0;k<8;k++) g.fillRect(rx+R2(-4,4),wy+8+k*13,R2(4,14),2.5); }
   g.strokeStyle='rgba(160,210,230,0.2)'; g.lineWidth=1.5; for(let i=0;i<room.w/18;i++){ const wx=room.x+R2(0,room.w), wy2=wy+R2(18,140); g.beginPath(); g.moveTo(wx,wy2); g.quadraticCurveTo(wx+12,wy2-4,wx+24,wy2); g.stroke(); } }
  else { const pg=g.createRadialGradient(x-20,y-10,10,x,y,90); pg.addColorStop(0,'#7fd8f0'); pg.addColorStop(1,'#14466a'); shOn(g,10,4,6,0.4); g.fillStyle='#d8cfb8'; g.beginPath(); g.ellipse(x,y,98,48,0,0,7); g.fill(); shOff(g); g.fillStyle=pg; g.beginPath(); g.ellipse(x,y,86,38,0,0,7); g.fill(); g.strokeStyle='rgba(255,255,255,0.35)'; g.lineWidth=1.5; for(let i=0;i<5;i++){ g.beginPath(); g.ellipse(x+R2(-40,40),y+R2(-15,15),R2(8,20),R2(2,5),0,0,7); g.stroke(); } } break; }
 default: done=false;
 }
 g.restore(); shOff(g);
 if(!done){ g.save(); shOn(g,12,7,10,0.35); drawPropBase(g,t,x,y,col,pal,room); g.restore(); shOff(g); }
}
function key2(pal){ return pal.dark>=0.6||pal.wall==='#4d361f'?'stone':'marble'; }

function glow(g,col,b){ g.shadowColor=col; g.shadowBlur=b; }
function noGlow(g){ g.shadowBlur=0; }
function drawPropBase(g,t,x,y,col,pal,room){
 g.save(); col=col||pal.trim;
 const drop=()=>{ g.fillStyle='rgba(0,0,0,0.35)'; };
 switch(t){
 case 'neon': glow(g,col,18); g.strokeStyle=col; g.lineWidth=4; rr(g,x-50,y-16,100,32,8); g.stroke(); g.lineWidth=3; for(let i=0;i<4;i++){ g.beginPath(); g.moveTo(x-36+i*22,y-7); g.lineTo(x-26+i*22,y+7); g.stroke(); } break;
 case 'plant': drop(); g.beginPath(); g.ellipse(x+4,y+6,24,12,0,0,7); g.fill(); g.fillStyle='#5a3b28'; g.beginPath(); g.arc(x,y,14,0,7); g.fill(); for(let i=0;i<7;i++){ const a=i/7*6.28; const gr=g.createRadialGradient(x+Math.cos(a)*12,y-6+Math.sin(a)*10,2,x+Math.cos(a)*12,y-6+Math.sin(a)*10,16); gr.addColorStop(0,'#7fd06a'); gr.addColorStop(1,'#1f5a2a'); g.fillStyle=gr; g.beginPath(); g.arc(x+Math.cos(a)*12,y-6+Math.sin(a)*10,14,0,7); g.fill(); } break;
 case 'sofa': drop(); rr(g,x-62,y-20,128,52,14); g.fill(); g.fillStyle=shade(pal.face,0.1); rr(g,x-64,y-26,128,50,14); g.fill(); g.fillStyle=shade(pal.trim,-0.45); rr(g,x-56,y-16,112,32,10); g.fill(); g.strokeStyle='rgba(0,0,0,0.3)'; g.beginPath(); g.moveTo(x-18,y-16); g.lineTo(x-18,y+16); g.moveTo(x+18,y-16); g.lineTo(x+18,y+16); g.stroke(); break;
 case 'helipad': g.fillStyle='rgba(20,22,30,0.7)'; g.beginPath(); g.arc(x,y,110,0,7); g.fill(); glow(g,'#ffd23f',14); g.strokeStyle='#ffd23f'; g.lineWidth=6; g.beginPath(); g.arc(x,y,96,0,7); g.stroke(); g.font='900 110px sans-serif'; g.fillStyle='rgba(255,255,255,0.85)'; g.textAlign='center'; g.textBaseline='middle'; noGlow(g); g.fillText('H',x,y+6); for(let i=0;i<12;i++){ const a=i/12*6.28; g.fillStyle=i%2?'#ff3fa4':'#2ef2ff'; glow(g,g.fillStyle,10); g.beginPath(); g.arc(x+Math.cos(a)*118,y+Math.sin(a)*118,5,0,7); g.fill(); } break;
 case 'lamp': glow(g,'#ffd59a',30); g.fillStyle='#ffe7b0'; g.beginPath(); g.arc(x,y,9,0,7); g.fill(); noGlow(g); g.fillStyle='#222'; g.beginPath(); g.arc(x,y,4,0,7); g.fill(); break;
 case 'crate': drop(); g.fillRect(x-22,y-18,52,50); g.fillStyle='#8a5a2e'; g.fillRect(x-26,y-26,52,50); g.strokeStyle='#5a3a1a'; g.lineWidth=3; g.strokeRect(x-26,y-26,52,50); g.beginPath(); g.moveTo(x-26,y-26); g.lineTo(x+26,y+24); g.moveTo(x+26,y-26); g.lineTo(x-26,y+24); g.stroke(); g.fillStyle='rgba(255,230,180,0.15)'; g.fillRect(x-26,y-26,52,8); break;
 case 'server': drop(); g.fillRect(x-20,y-40,48,92); const sg=g.createLinearGradient(x-24,0,x+24,0); sg.addColorStop(0,'#141824'); sg.addColorStop(1,'#2a3046'); g.fillStyle=sg; g.fillRect(x-24,y-46,48,92); for(let i=0;i<8;i++){ g.fillStyle='#0b0d14'; g.fillRect(x-20,y-40+i*11,40,8); for(let k=0;k<3;k++){ const c=pick(['#2ef2ff','#39ff8a','#ff3fa4','#2ef2ff']); g.fillStyle=c; glow(g,c,6); g.fillRect(x-16+k*6,y-38+i*11,3,3); noGlow(g);} } break;
 case 'screen': glow(g,col,22); g.fillStyle='#0a0f18'; rr(g,x-44,y-26,88,52,6); g.fill(); g.fillStyle=rgba(col,0.35); g.fillRect(x-38,y-20,76,40); noGlow(g); g.strokeStyle=col; g.lineWidth=2; g.beginPath(); for(let i=0;i<8;i++) g.lineTo(x-34+i*10,y+rnd(-14,14)); g.stroke(); break;
 case 'train': drop(); rr(g,x-176,y-24,360,62,30); g.fill(); { const tg=g.createLinearGradient(0,y-32,0,y+30); tg.addColorStop(0,'#ffffff'); tg.addColorStop(1,'#a9b6c4'); g.fillStyle=tg; } g.beginPath(); g.moveTo(x-180,y-30); g.lineTo(x+120,y-30); g.quadraticCurveTo(x+190,y-30,x+190,y); g.quadraticCurveTo(x+190,y+30,x+120,y+30); g.lineTo(x-180,y+30); g.closePath(); g.fill(); g.fillStyle='#1f6fd0'; g.fillRect(x-180,y+8,330,6); g.fillStyle='#1b2a3e'; for(let i=0;i<9;i++) rr(g,x-170+i*32,y-20,22,16,4), g.fill(); break;
 case 'desk': drop(); g.fillRect(x-42,y-16,90,48); g.fillStyle='#4a3424'; g.fillRect(x-46,y-22,92,46); g.fillStyle='#5f4430'; g.fillRect(x-46,y-22,92,8); g.fillStyle='#111'; g.fillRect(x-16,y-18,32,20); glow(g,'#7fd3ff',8); g.fillStyle='#5fb8ff'; g.fillRect(x-13,y-15,26,14); noGlow(g); break;
 case 'stall': drop(); g.fillRect(x-50,y-24,108,70); g.fillStyle='#3a2a20'; g.fillRect(x-54,y-30,108,66); for(let i=0;i<6;i++){ g.fillStyle=i%2?col:'#fff3e0'; g.fillRect(x-54+i*18,y-40,18,26); } g.fillStyle='rgba(0,0,0,0.25)'; g.fillRect(x-54,y-14,108,4); for(let i=0;i<5;i++){ g.fillStyle=pick(['#ffb347','#ff6a6a','#9be36a','#ffe066']); g.beginPath(); g.arc(x-40+i*20,y+6,7,0,7); g.fill(); } break;
 case 'lantern': glow(g,'#ff4a3a',26); g.fillStyle='#e8352a'; g.beginPath(); g.ellipse(x,y,16,20,0,0,7); g.fill(); noGlow(g); g.strokeStyle='rgba(0,0,0,0.4)'; g.lineWidth=1.5; for(let i=-1;i<=1;i++){ g.beginPath(); g.ellipse(x,y,16*Math.abs(i)*0.6+3,20,0,0,7); g.stroke(); } g.fillStyle='#ffd23f'; g.fillRect(x-6,y-24,12,5); break;
 case 'arcade': drop(); g.fillRect(x-22,y-26,52,64); g.fillStyle='#1a1426'; rr(g,x-26,y-32,52,64,6); g.fill(); glow(g,col,16); g.fillStyle=col; g.fillRect(x-19,y-26,38,26); noGlow(g); g.fillStyle='#111'; g.fillRect(x-14,y-20,10,6); g.fillStyle='#fff'; g.fillRect(x+4,y-14,6,4); g.fillStyle='#ff3030'; g.beginPath(); g.arc(x-8,y+14,5,0,7); g.fill(); g.fillStyle='#ffd23f'; g.beginPath(); g.arc(x+8,y+14,5,0,7); g.fill(); break;
 case 'rails': { const w=room.w-40; g.fillStyle='#2a2620'; g.fillRect(x-w/2,y-26,w,52); g.fillStyle='#4a3e30'; for(let i=0;i<w;i+=22) g.fillRect(x-w/2+i,y-26,10,52); g.fillStyle='#b9c2cc'; g.fillRect(x-w/2,y-16,w,4); g.fillRect(x-w/2,y+12,w,4); g.fillStyle='#ffd23f'; g.fillRect(x-w/2,y+30,w,5); } break;
 case 'bench': drop(); g.fillRect(x-48,y-6,100,24); g.fillStyle='#6a4a2a'; rr(g,x-52,y-12,104,22,6); g.fill(); g.fillStyle='#7d5a36'; g.fillRect(x-50,y-10,100,5); break;
 case 'counter': drop(); g.fillRect(x-100,y-14,210,46); { const cg=g.createLinearGradient(0,y-20,0,y+24); cg.addColorStop(0,'#7a4e2a'); cg.addColorStop(1,'#3e2512'); g.fillStyle=cg; } rr(g,x-104,y-20,208,42,8); g.fill(); g.fillStyle='rgba(255,220,160,0.25)'; g.fillRect(x-100,y-18,200,5); for(let i=0;i<5;i++){ g.fillStyle='#2a1a10'; g.beginPath(); g.arc(x-80+i*40,y+38,10,0,7); g.fill(); g.fillStyle='#b23a2a'; g.beginPath(); g.arc(x-80+i*40,y+37,7,0,7); g.fill(); } break;
 case 'generator': drop(); g.fillRect(x-42,y-30,92,74); g.fillStyle='#4a525c'; rr(g,x-46,y-36,92,72,8); g.fill(); for(let i=0;i<8;i++){ g.fillStyle=i%2?'#ffd23f':'#1a1a1a'; g.fillRect(x-46+i*11.5,y+26,11.5,10);} g.fillStyle='#2a2e34'; g.beginPath(); g.arc(x,y-4,22,0,7); g.fill(); g.strokeStyle='#8a929c'; g.lineWidth=3; for(let i=0;i<4;i++){ const a=i*1.57+0.4; g.beginPath(); g.moveTo(x,y-4); g.lineTo(x+Math.cos(a)*20,y-4+Math.sin(a)*20); g.stroke(); } glow(g,'#39ff8a',8); g.fillStyle='#39ff8a'; g.fillRect(x+30,y-30,6,6); break;
 case 'painting': g.fillStyle='rgba(0,0,0,0.45)'; g.fillRect(x-46,y-6,96,66); { const fg=g.createLinearGradient(x-50,y-10,x+50,y+60); fg.addColorStop(0,'#f3cf6a'); fg.addColorStop(1,'#9a6a1a'); g.fillStyle=fg; } g.fillRect(x-50,y-10,100,66); g.fillStyle=shade(col,-0.4); g.fillRect(x-42,y-2,84,50); for(let i=0;i<14;i++){ g.fillStyle=rgba(i%3?col:'#ffe9c0',0.6); g.beginPath(); g.ellipse(x+rnd(-34,34),y+rnd(6,42),rnd(4,14),rnd(3,8),rnd(0,3),0,7); g.fill(); } break;
 case 'statue': drop(); g.fillRect(x-24,y-8,52,40); g.fillStyle='#d8d0c0'; g.fillRect(x-26,y-12,52,40); g.fillStyle='#bdb3a0'; g.fillRect(x-26,y+20,52,8); { const sg2=g.createRadialGradient(x-6,y-40,4,x,y-30,30); sg2.addColorStop(0,'#ffffff'); sg2.addColorStop(1,'#a9a294'); g.fillStyle=sg2; } g.beginPath(); g.ellipse(x,y-30,15,24,0,0,7); g.fill(); g.beginPath(); g.arc(x,y-60,10,0,7); g.fill(); break;
 case 'vaultdoor': drop(); g.beginPath(); g.arc(x+4,y+6,74,0,7); g.fill(); { const vg=g.createRadialGradient(x-20,y-20,10,x,y,74); vg.addColorStop(0,'#d9dde2'); vg.addColorStop(1,'#59606a'); g.fillStyle=vg; } g.beginPath(); g.arc(x,y,72,0,7); g.fill(); g.strokeStyle='#3a3f46'; g.lineWidth=6; g.beginPath(); g.arc(x,y,58,0,7); g.stroke(); g.lineWidth=7; for(let i=0;i<3;i++){ const a=i*2.09; g.beginPath(); g.moveTo(x-Math.cos(a)*36,y-Math.sin(a)*36); g.lineTo(x+Math.cos(a)*36,y+Math.sin(a)*36); g.stroke(); } g.fillStyle='#ffcf6b'; g.beginPath(); g.arc(x,y,12,0,7); g.fill(); break;
 case 'laser': glow(g,'#ff2a2a',10); g.strokeStyle='rgba(255,40,40,0.75)'; g.lineWidth=2; for(let i=0;i<4;i++){ g.beginPath(); g.moveTo(room.x+20,y-30+i*20); g.lineTo(room.x+room.w-20,y-20+i*16); g.stroke(); } break;
 case 'chandelier': glow(g,'#ffcf6b',30); g.strokeStyle='#e8b84a'; g.lineWidth=5; g.beginPath(); g.arc(x,y,46,0,7); g.stroke(); g.beginPath(); g.arc(x,y,22,0,7); g.stroke(); for(let i=0;i<10;i++){ const a=i/10*6.28; g.fillStyle='#fff1c9'; g.beginPath(); g.arc(x+Math.cos(a)*46,y+Math.sin(a)*46,5,0,7); g.fill(); } break;
 case 'table': drop(); g.beginPath(); g.arc(x+3,y+5,30,0,7); g.fill(); for(let i=0;i<3;i++){ const a=i*2.09-1.57; g.fillStyle='#3a2414'; g.beginPath(); g.arc(x+Math.cos(a)*42,y+Math.sin(a)*42,12,0,7); g.fill(); } { const tg=g.createRadialGradient(x-8,y-8,4,x,y,30); tg.addColorStop(0,'#fff6e6'); tg.addColorStop(1,'#cdbb9c'); g.fillStyle=tg; } g.beginPath(); g.arc(x,y,28,0,7); g.fill(); g.fillStyle='#7a3a2a'; g.beginPath(); g.arc(x+6,y-4,6,0,7); g.fill(); break;
 case 'water': if(y>=room.y+room.h-2){ const wg=g.createLinearGradient(0,room.y+room.h+16,0,room.y+room.h+140); wg.addColorStop(0,'#1c3a4a'); wg.addColorStop(1,'#061218'); g.fillStyle=wg; g.fillRect(room.x-16,room.y+room.h+16,room.w+32,140); g.strokeStyle='rgba(160,210,230,0.25)'; g.lineWidth=2; for(let i=0;i<24;i++){ const wx=room.x+rnd(0,room.w), wy=room.y+room.h+rnd(30,130); g.beginPath(); g.moveTo(wx,wy); g.quadraticCurveTo(wx+12,wy-5,wx+24,wy); g.stroke(); } }
  else { const pg=g.createRadialGradient(x,y,10,x,y,90); pg.addColorStop(0,'#5fc0e0'); pg.addColorStop(1,'#1a4a6a'); g.fillStyle='#bfb6a0'; g.beginPath(); g.ellipse(x,y,96,46,0,0,7); g.fill(); g.fillStyle=pg; g.beginPath(); g.ellipse(x,y,86,38,0,0,7); g.fill(); } break;
 case 'boat': { const by=room.y+room.h+70; g.fillStyle='#5a3a22'; g.beginPath(); g.ellipse(x,by,80,24,0,0,7); g.fill(); g.fillStyle='#7a5232'; g.beginPath(); g.ellipse(x,by-3,70,18,0,0,7); g.fill(); g.fillStyle='#c9c0aa'; g.fillRect(x-6,by-50,4,46); g.beginPath(); g.moveTo(x-2,by-48); g.lineTo(x+34,by-14); g.lineTo(x-2,by-14); g.fill(); } break;
 case 'bones': for(let i=0;i<7;i++){ const bx=x+rnd(-40,40), byy=y+rnd(-14,14); g.fillStyle='#e8dfc8'; g.beginPath(); g.arc(bx,byy,9,0,7); g.fill(); g.fillStyle='#2a1a10'; g.beginPath(); g.arc(bx-3,byy-1,2.2,0,7); g.arc(bx+3,byy-1,2.2,0,7); g.fill(); } break;
 case 'candles': for(let i=0;i<3;i++){ const cx=x-14+i*14; g.fillStyle='#f0e6cc'; g.fillRect(cx-3,y-4-i*3,6,18+i*3); glow(g,'#ffb347',20); g.fillStyle='#ffcf6b'; g.beginPath(); g.ellipse(cx,y-9-i*3,3,6,0,0,7); g.fill(); noGlow(g);} break;
 case 'easel': g.strokeStyle='#6a4a2a'; g.lineWidth=4; g.beginPath(); g.moveTo(x-20,y+30); g.lineTo(x,y-34); g.lineTo(x+20,y+30); g.stroke(); g.fillStyle='#fff6e0'; g.fillRect(x-26,y-30,52,40); for(let i=0;i<6;i++){ g.fillStyle=pick(['#d05a3a','#3a7ad0','#e0b030','#4aa060']); g.fillRect(x-20+rnd(0,36),y-24+rnd(0,28),rnd(6,14),rnd(4,10)); } break;
 case 'piano': drop(); g.beginPath(); g.ellipse(x+4,y+6,60,40,0,0,7); g.fill(); g.fillStyle='#0d0d10'; g.beginPath(); g.moveTo(x-50,y-30); g.lineTo(x+20,y-30); g.quadraticCurveTo(x+60,y-30,x+56,y+10); g.quadraticCurveTo(x+50,y+38,x+10,y+36); g.lineTo(x-50,y+36); g.closePath(); g.fill(); g.fillStyle='#f4f4f4'; g.fillRect(x-50,y-30,12,66); g.fillStyle='#111'; for(let i=0;i<10;i++) g.fillRect(x-46,y-26+i*6.4,8,3); break;
 case 'bigtable': drop(); g.beginPath(); g.ellipse(x+4,y+6,150,50,0,0,7); g.fill(); for(let i=0;i<8;i++){ const cx=x-120+i*34; g.fillStyle='#202428'; g.beginPath(); g.arc(cx,y-56,12,0,7); g.arc(cx,y+56,12,0,7); g.fill(); } { const tg=g.createLinearGradient(0,y-46,0,y+46); tg.addColorStop(0,'#6a4224'); tg.addColorStop(1,'#2e1a0c'); g.fillStyle=tg; } g.beginPath(); g.ellipse(x,y,150,46,0,0,7); g.fill(); g.fillStyle='rgba(255,220,160,0.18)'; g.beginPath(); g.ellipse(x,y-14,120,14,0,0,7); g.fill(); break;
 case 'ticker': { const w=room.w-60; g.fillStyle='#050608'; g.fillRect(x-w/2,y-10,w,30); for(let i=0;i<w/14;i++){ const c=Math.random()<0.5?'#39ff8a':'#ff4a4a'; g.fillStyle=c; glow(g,c,6); g.fillRect(x-w/2+6+i*14,y-2+rnd(-2,2),8,10); } noGlow(g); } break;
 case 'taxi': drop(); rr(g,x-50,y-20,108,56,12); g.fill(); g.fillStyle='#f4c21a'; rr(g,x-54,y-26,108,52,14); g.fill(); g.fillStyle='#24303a'; rr(g,x-30,y-20,26,40,5); g.fill(); rr(g,x+10,y-20,24,40,5); g.fill(); g.fillStyle='#111'; for(let i=0;i<6;i++) g.fillRect(x-50+i*16,y+18,8,6); break;
 case 'barrel': drop(); g.beginPath(); g.arc(x+3,y+5,22,0,7); g.fill(); { const bg=g.createRadialGradient(x-6,y-6,3,x,y,22); bg.addColorStop(0,'#a8743e'); bg.addColorStop(1,'#4a2c12'); g.fillStyle=bg; } g.beginPath(); g.arc(x,y,22,0,7); g.fill(); g.strokeStyle='#2a2a2a'; g.lineWidth=3; g.beginPath(); g.arc(x,y,16,0,7); g.stroke(); break;
 case 'clockface': drop(); g.beginPath(); g.arc(x+5,y+6,84,0,7); g.fill(); g.fillStyle='#3a2a1a'; g.beginPath(); g.arc(x,y,84,0,7); g.fill(); glow(g,'#ffe1a6',30); { const cg2=g.createRadialGradient(x,y,10,x,y,74); cg2.addColorStop(0,'#fff8e6'); cg2.addColorStop(1,'#e0c890'); g.fillStyle=cg2; } g.beginPath(); g.arc(x,y,74,0,7); g.fill(); noGlow(g); g.fillStyle='#2a1a10'; for(let i=0;i<12;i++){ const a=i/12*6.28; g.fillRect(x+Math.cos(a)*62-3,y+Math.sin(a)*62-3,6,6); } g.strokeStyle='#1a1008'; g.lineWidth=6; g.beginPath(); g.moveTo(x,y); g.lineTo(x+30,y-30); g.moveTo(x,y); g.lineTo(x-4,y-56); g.stroke(); break;
 case 'gears': g.fillStyle='#8a6a3a'; for(let k=0;k<2;k++){ const gx=x+k*34-17, gy=y+k*10, rad=22-k*6; g.beginPath(); for(let i=0;i<16;i++){ const a=i/16*6.28, rd=i%2?rad:rad+7; g.lineTo(gx+Math.cos(a)*rd,gy+Math.sin(a)*rd);} g.closePath(); g.fill(); g.fillStyle='#3a2a1a'; g.beginPath(); g.arc(gx,gy,6,0,7); g.fill(); g.fillStyle='#b0884a'; } break;
 case 'cabinet': drop(); g.fillRect(x-24,y-30,52,64); g.fillStyle='#5a6068'; g.fillRect(x-28,y-36,52,64); g.fillStyle='#3a4048'; for(let i=0;i<3;i++){ g.fillRect(x-24,y-32+i*20,44,16); g.fillStyle='#c0c4c8'; g.fillRect(x-8,y-26+i*20,16,3); g.fillStyle='#3a4048'; } break;
 case 'roundel': g.fillStyle='#1a3a8a'; rr(g,x-40,y-26,80,52,8); g.fill(); g.font='900 40px sans-serif'; g.fillStyle='#fff'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('U',x,y+2); break;
 case 'crane': drop(); g.fillRect(x-36,y-30,80,80); g.fillStyle='#e0a81a'; g.fillRect(x-40,y-36,80,80); for(let i=0;i<8;i++){ g.fillStyle=i%2?'#1a1a1a':'#e0a81a'; g.fillRect(x-200+i*30,y-10,30,22); } g.strokeStyle='#5a4a1a'; g.lineWidth=3; g.strokeRect(x-40,y-36,80,80); g.fillStyle='#333'; g.fillRect(x-210,y-6,12,60); break;
 }
 g.restore();
}

// ---------- FIGURER: se figure.js, figure2.js og pets.js ----------
function drawDowned(g,b,t){
 const look=CH[b.look]; g.save(); g.translate(b.x,b.y);
 g.fillStyle='rgba(0,0,0,0.4)'; g.beginPath(); g.ellipse(0,0,30,9,0,0,7); g.fill();
 g.rotate(-Math.PI/2); g.translate(-2,22); drawFigure(g,0,0,look,{face:1,phase:0,moving:false,still:true,t:t*0.3,outfit:b.cfg&&b.cfg.outfit,hat:b.cfg&&b.cfg.hat,acc:b.cfg&&b.cfg.acc}); g.restore();
 for(let i=0;i<3;i++){ const a=t*3+i*2.09; g.fillStyle='#ffe066'; g.font='700 14px sans-serif'; g.textAlign='center'; g.fillText('★',b.x-14+Math.cos(a)*16,b.y-18+Math.sin(a)*6); }
 const p=0.5+0.5*Math.sin(t*6); g.strokeStyle='rgba(255,70,70,'+(0.4+p*0.5)+')'; g.lineWidth=3; g.beginPath(); g.arc(b.x,b.y,34+p*8,0,7); g.stroke();
}
