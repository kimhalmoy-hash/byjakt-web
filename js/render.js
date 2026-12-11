// Byjakt – motor: kart, figurer, KI, sabotasje, tegning
'use strict';
const IMG = {};
function loadImages(names, done){ let n=names.length; names.forEach(k=>{ const im=new Image(); im.onload=im.onerror=()=>{ if(--n===0) done(); }; im.src='assets/'+k+'.jpg'; IMG[k]=im; }); }
const rnd=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.floor(Math.random()*a.length)];
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y), clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const CH = Object.fromEntries(CHARS.map(c=>[c.id,c]));
function hexRgb(h){ h=h.replace('#',''); return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]; }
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

// ---------- STATISK KARTTEGNING ----------
function prerenderMap(M){
 const C=M.C, pal=C.pal, cv=document.createElement('canvas'); cv.width=M.W; cv.height=M.H; const g=cv.getContext('2d');
 g.fillStyle=pal.bg; g.fillRect(0,0,M.W,M.H);
 // bakgrunn: svake bygningsklosser (byen utenfor)
 for(let i=0;i<260;i++){ const x=Math.random()*M.W, y=Math.random()*M.H, w=rnd(40,140), h=rnd(40,140); g.fillStyle=rgba(pal.face,rnd(0.06,0.16)); g.fillRect(x,y,w,h); if(Math.random()<0.5){ g.fillStyle=rgba(pick(C.lamps),rnd(0.08,0.25)); for(let k=0;k<4;k++) g.fillRect(x+rnd(4,w-8),y+rnd(4,h-8),4,4);} }
 const pat=(name,s)=>{ const p=g.createPattern(IMG[name],'repeat'); try{ p.setTransform(new DOMMatrix([s,0,0,s,0,0])); }catch(e){} return p; };
 const all=[...M.rooms.map(r=>({r,room:true})), ...M.links.flatMap(l=>l.rects.map(r=>({r,room:false})))];
 // vegger
 all.forEach(({r,room})=>{ g.fillStyle=pal.wall; g.fillRect(r.x-16,r.y-16,r.w+32,r.h+32);
  if(room){ const gr=g.createLinearGradient(0,r.y-58,0,r.y); gr.addColorStop(0,shade(pal.face,0.15)); gr.addColorStop(1,shade(pal.face,-0.35)); g.fillStyle=gr; g.fillRect(r.x-16,r.y-58,r.w+32,58);
   g.fillStyle=pal.trim; g.globalAlpha=0.85; g.fillRect(r.x-16,r.y-60,r.w+32,4); g.globalAlpha=1;
   // vinduer i veggflaten
   for(let x=r.x+20;x<r.x+r.w-30;x+=70){ g.fillStyle=rgba(pick(C.lamps),0.35); g.fillRect(x,r.y-46,28,22); g.fillStyle='rgba(0,0,0,0.35)'; g.fillRect(x+13,r.y-46,2,22); }
  } });
 // korridorgulv
 M.links.forEach(l=>l.rects.forEach(r=>{ g.fillStyle=pat(C.floor,0.55); g.fillRect(r.x,r.y,r.w,r.h); g.fillStyle=pal.corridor; g.fillRect(r.x,r.y,r.w,r.h); }));
 // romgulv
 M.rooms.forEach(r=>{ g.fillStyle=pat(r.o.floor||C.floor,0.7); g.fillRect(r.x,r.y,r.w,r.h);
  if(r.o.tint){ g.fillStyle=r.o.tint; g.fillRect(r.x,r.y,r.w,r.h); }
  const vg=g.createRadialGradient(r.cx,r.cy,Math.min(r.w,r.h)*0.2,r.cx,r.cy,Math.max(r.w,r.h)*0.75); vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(0,0,0,0.45)'); g.fillStyle=vg; g.fillRect(r.x,r.y,r.w,r.h);
  const sg=g.createLinearGradient(0,r.y,0,r.y+40); sg.addColorStop(0,'rgba(0,0,0,0.55)'); sg.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=sg; g.fillRect(r.x,r.y,r.w,40);
  g.strokeStyle=rgba(pal.trim,0.25); g.lineWidth=2; g.strokeRect(r.x+1,r.y+1,r.w-2,r.h-2);
 });
 // rekvisitter
 M.rooms.forEach(r=>{ (C.props[r.id]||[]).forEach(p=>drawProp(g,p[0],r.x+p[1]*r.w,r.y+p[2]*r.h,p[3],pal,r)); });
 // romnavn
 M.rooms.forEach(r=>{ g.font='700 22px "Trebuchet MS",sans-serif'; g.fillStyle=rgba(pal.text.length===7?pal.text:'#ffffff',0.5); g.textAlign='left'; g.fillText(r.name.toUpperCase(), r.x+16, r.y+r.h-14); });
 return cv;
}
function glow(g,col,b){ g.shadowColor=col; g.shadowBlur=b; }
function noGlow(g){ g.shadowBlur=0; }
function drawProp(g,t,x,y,col,pal,room){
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

// ---------- FIGURER ----------
function drawFigure(g,x,y,look,o){
 const s=o.scale||1; g.save(); g.translate(x,y); g.scale(s*(o.face<0?-1:1),s); g.globalAlpha=o.alpha==null?1:o.alpha;
 const ph=o.phase||0, mv=o.moving?1:0, sw=Math.sin(ph)*5*mv, bob=Math.abs(Math.sin(ph))*2*mv;
 g.fillStyle='rgba(0,0,0,0.38)'; g.beginPath(); g.ellipse(0,1,17,6,0,0,7); g.fill();
 if(o.ghost){ g.globalAlpha*=0.5; }
 g.fillStyle='#1c1a22'; rr(g,-9,-14+sw*0.4,7,14,3); g.fill(); rr(g,2,-14-sw*0.4,7,14,3); g.fill();
 g.translate(0,-bob);
 const cg=g.createLinearGradient(-15,-40,15,-6); cg.addColorStop(0,shade(look.coat,0.35)); cg.addColorStop(0.55,look.coat); cg.addColorStop(1,shade(look.coat,-0.45)); g.fillStyle=cg;
 g.beginPath(); g.moveTo(-11,-38); g.quadraticCurveTo(0,-42,11,-38); g.lineTo(15,-8); g.quadraticCurveTo(0,-3,-15,-8); g.closePath(); g.fill(); g.strokeStyle='rgba(0,0,0,0.55)'; g.lineWidth=1.6; g.stroke();
 g.fillStyle=shade(look.coat,-0.3); g.beginPath(); g.moveTo(-7,-38); g.lineTo(0,-28); g.lineTo(7,-38); g.closePath(); g.fill();
 g.strokeStyle=shade(look.coat,-0.35); g.lineWidth=1.4; g.beginPath(); g.moveTo(0,-28); g.lineTo(0,-6); g.stroke();
 g.fillStyle=shade(look.coat,-0.15); rr(g,-17,-35-sw*0.5,6,18,3); g.fill(); rr(g,11,-35+sw*0.5,6,18,3); g.fill();
 g.fillStyle=look.skin; g.beginPath(); g.arc(-14,-16-sw*0.5,3.2,0,7); g.arc(14,-16+sw*0.5,3.2,0,7); g.fill();
 const hg=g.createRadialGradient(-3,-49,2,0,-46,13); hg.addColorStop(0,shade(look.skin,0.25)); hg.addColorStop(1,shade(look.skin,-0.2)); g.fillStyle=hg; g.beginPath(); g.arc(0,-47,11,0,7); g.fill(); g.strokeStyle='rgba(0,0,0,0.45)'; g.lineWidth=1.2; g.stroke();
 g.fillStyle=look.hair; g.beginPath(); g.arc(0,-49,11.5,Math.PI*1.02,Math.PI*1.98); g.quadraticCurveTo(6,-52,-11,-47); g.fill(); g.beginPath(); g.ellipse(-8,-46,4,7,0.3,0,7); g.fill();
 g.fillStyle='#16121a'; g.beginPath(); g.arc(4,-46,1.7,0,7); g.arc(9,-46,1.7,0,7); g.fill();
 drawAccessory(g,o.acc);
 g.restore();
}
function drawAccessory(g,a){
 if(!a||a==='none') return;
 g.save();
 if(a==='fedora'){ g.fillStyle='#22201e'; g.beginPath(); g.ellipse(0,-55,17,4.5,0,0,7); g.fill(); rr(g,-9,-67,18,12,4); g.fill(); g.fillStyle='#8a1a1a'; g.fillRect(-9,-59,18,3); }
 else if(a==='cap'){ g.fillStyle='#1d2a44'; g.beginPath(); g.arc(0,-53,11,Math.PI,0); g.fill(); g.fillRect(4,-55,14,4); }
 else if(a==='shades'){ g.fillStyle='#0a0a0a'; rr(g,1,-49,6,5,2); g.fill(); rr(g,8,-49,5,5,2); g.fill(); g.fillRect(-4,-48,6,1.5); }
 else if(a==='phones'){ g.strokeStyle='#ff3fa4'; g.lineWidth=3; g.beginPath(); g.arc(0,-48,13,Math.PI*1.05,Math.PI*1.95); g.stroke(); g.fillStyle='#ff3fa4'; rr(g,-14,-50,6,10,2); g.fill(); }
 else if(a==='monocle'){ g.strokeStyle='#e8c050'; g.lineWidth=1.6; g.beginPath(); g.arc(9,-46,4.5,0,7); g.stroke(); g.beginPath(); g.moveTo(9,-41.5); g.lineTo(6,-30); g.stroke(); }
 else if(a==='halo'){ glow(g,'#2ef2ff',12); g.strokeStyle='#2ef2ff'; g.lineWidth=2.5; g.beginPath(); g.ellipse(0,-64,11,3.5,0,0,7); g.stroke(); }
 else if(a==='crown'){ g.fillStyle='#f3c84a'; g.beginPath(); g.moveTo(-9,-56); g.lineTo(-9,-66); g.lineTo(-4,-61); g.lineTo(0,-68); g.lineTo(4,-61); g.lineTo(9,-66); g.lineTo(9,-56); g.closePath(); g.fill(); g.fillStyle='#e03a4a'; g.beginPath(); g.arc(0,-60,1.8,0,7); g.fill(); }
 g.restore();
}
function drawDowned(g,b,t){
 const look=CH[b.look]; g.save(); g.translate(b.x,b.y);
 g.fillStyle='rgba(0,0,0,0.4)'; g.beginPath(); g.ellipse(0,0,30,9,0,0,7); g.fill();
 g.rotate(-Math.PI/2); g.translate(-2,22); drawFigure(g,0,0,look,{face:1,phase:0,moving:false}); g.restore();
 for(let i=0;i<3;i++){ const a=t*3+i*2.09; g.fillStyle='#ffe066'; g.font='700 14px sans-serif'; g.textAlign='center'; g.fillText('★',b.x-14+Math.cos(a)*16,b.y-18+Math.sin(a)*6); }
 const p=0.5+0.5*Math.sin(t*6); g.strokeStyle='rgba(255,70,70,'+(0.4+p*0.5)+')'; g.lineWidth=3; g.beginPath(); g.arc(b.x,b.y,34+p*8,0,7); g.stroke();
}
