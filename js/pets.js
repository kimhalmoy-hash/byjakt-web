// Shadow Cities – følgesvenner (mini-kjæledyr) og miniatyrbilder
'use strict';
function drawPet(g,type,x,y,o){
 const T=o.t!=null?o.t:performance.now()/1000, ph=o.phase||0, mv=o.moving?1:0, fs=o.face<0?-1:1, sc=o.scale||1, st=Math.sin(ph)*mv;
 g.save(); g.translate(x,y); g.scale(fs*sc,sc); g.globalAlpha=o.alpha==null?1:o.alpha;
 const shd=(w,a)=>{ g.save(); g.scale(1,0.36); const sg=g.createRadialGradient(1,2.8,0.5,1,2.8,w*1.15); sg.addColorStop(0,'rgba(0,0,0,'+((a||0.3)*1.3)+')'); sg.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=sg; g.beginPath(); g.arc(1,2.8,w*1.15,0,7); g.fill(); g.restore(); };
 switch(type){
 case 'cat': { shd(11); const bob=mv*Math.abs(Math.sin(ph))*1.2; const lg=(lx,s2,back)=>{ line(g,lx,-6,lx+s2*3.2,-0.8-Math.max(0,s2)*1.2,2.6,back?'#a85a1e':'#d57a2c'); };
  lg(-6,-st,true); lg(5.4,st,true);
  const tw=Math.sin(T*3)*3+mv*2; g.strokeStyle='#d57a2c'; g.lineWidth=3.2; g.lineCap='round'; g.beginPath(); g.moveTo(-8.4,-10-bob); g.bezierCurveTo(-15,-12,-15+tw*0.4,-20,-11+tw,-23); g.stroke(); g.strokeStyle='#3a1a08'; g.lineWidth=3.4; g.beginPath(); g.moveTo(-11.6+tw*0.9,-22.2); g.lineTo(-11+tw,-23); g.stroke();
  const bg=g.createLinearGradient(0,-15,0,-5); bg.addColorStop(0,'#f09a44'); bg.addColorStop(1,'#c26a22'); g.fillStyle=bg; g.beginPath(); g.ellipse(0,-9.8-bob,9.6,5.3,0,0,7); g.fill(); g.strokeStyle='rgba(110,50,12,0.5)'; g.lineWidth=0.9; g.stroke();
  g.strokeStyle='rgba(120,50,10,0.55)'; g.lineWidth=1.3; for(let i=0;i<3;i++){ g.beginPath(); g.moveTo(-4+i*3.6,-14.4-bob); g.quadraticCurveTo(-3.4+i*3.6,-11.4-bob,-4.6+i*3.6,-8.4-bob); g.stroke(); } g.fillStyle='rgba(255,235,200,0.5)'; g.beginPath(); g.ellipse(1,-7.4-bob,5.4,1.8,0,0,7); g.fill(); g.fillStyle='rgba(255,255,255,0.28)'; g.beginPath(); g.ellipse(-2.5,-13.2-bob,4.6,1.3,-0.1,0,7); g.fill(); g.strokeStyle='rgba(255,220,170,0.4)'; g.lineWidth=0.7; g.beginPath(); g.ellipse(0,-9.8-bob,9.2,5,0,3.6,5.4); g.stroke();
  lg(-5,st,false); lg(6.6,-st,false);
  g.strokeStyle='#d02a3a'; g.lineWidth=2; g.beginPath(); g.arc(7.4,-12-bob,3.4,2.2,4.1); g.stroke(); g.fillStyle='#f3c84a'; g.beginPath(); g.arc(9.2,-9.6-bob,1,0,7); g.fill();
  { const hg=g.createRadialGradient(7.6,-16,0.5,9,-14.2-bob,5.4); hg.addColorStop(0,'#ffb060'); hg.addColorStop(1,'#c8681e'); g.fillStyle=hg; } g.beginPath(); g.arc(9,-14.2-bob,5.1,0,7); g.fill(); g.strokeStyle='rgba(110,50,12,0.5)'; g.lineWidth=0.9; g.stroke();
  polyF(g,[[5.2,-17.4-bob],[5.6,-22.6-bob],[9,-18.6-bob]]); g.fill(); g.stroke(); polyF(g,[[9.8,-18.6-bob],[13,-22.2-bob],[13.6,-16.8-bob]]); g.fill(); g.stroke(); g.fillStyle='#f0a0a0'; polyF(g,[[6.2,-18-bob],[6.2,-21-bob],[8.2,-18.6-bob]]); g.fill(); polyF(g,[[10.6,-18.6-bob],[12.4,-20.8-bob],[12.6,-17.6-bob]]); g.fill();
  g.strokeStyle='rgba(120,50,10,0.6)'; g.lineWidth=0.9; g.beginPath(); g.moveTo(8.4,-18.8-bob); g.lineTo(8.4,-17.2-bob); g.moveTo(10.2,-18.8-bob); g.lineTo(10.2,-17.2-bob); g.stroke();
  const blink=((T*0.8)%3.7)<0.12; if(!blink){ g.fillStyle='#b8e060'; g.beginPath(); g.ellipse(7.8,-14.6-bob,1.3,1.6,0,0,7); g.ellipse(11.4,-14.6-bob,1.3,1.6,0,0,7); g.fill(); g.fillStyle='#000'; g.fillRect(7.5,-16.1-bob,0.6,3); g.fillRect(11.1,-16.1-bob,0.6,3); g.fillStyle='#fff'; g.fillRect(8.1,-15.5-bob,0.5,0.5); g.fillRect(11.7,-15.5-bob,0.5,0.5); } else { g.strokeStyle='#000'; g.lineWidth=0.8; g.beginPath(); g.moveTo(6.6,-14.6-bob); g.lineTo(9,-14.6-bob); g.moveTo(10.2,-14.6-bob); g.lineTo(12.6,-14.6-bob); g.stroke(); }
  g.fillStyle='#f08a8a'; polyF(g,[[12.6,-13.2-bob],[14,-13.4-bob],[13.2,-12.2-bob]]); g.fill(); g.strokeStyle='rgba(255,255,255,0.6)'; g.lineWidth=0.5; g.beginPath(); g.moveTo(13,-12.6-bob); g.lineTo(17,-13.8-bob); g.moveTo(13,-12-bob); g.lineTo(17,-11.8-bob); g.stroke(); break; }
 case 'drone': { const fy=-25+Math.sin(T*4)*2-mv*1; shd(8-Math.sin(T*4)*0.8,0.22); g.save(); g.translate(0,fy); g.rotate(0.14*mv);
  g.fillStyle='rgba(46,242,255,0.08)'; polyF(g,[[4,2],[14,9],[14,-5]]); g.fill();
  [-1,1].forEach(sd=>{ line(g,sd*4,-3,sd*11,-7,1.6,'#5a6680'); const sp=Math.abs(Math.sin(T*38+sd)); g.fillStyle='rgba(190,215,255,0.55)'; g.beginPath(); g.ellipse(sd*11,-8,7*(0.35+sp*0.65),1.4,0,0,7); g.fill(); g.fillStyle='#2a3144'; g.fillRect(sd*11-0.9,-8,1.8,1.8); });
  const bg=g.createRadialGradient(-2,-3,1,0,0,10); bg.addColorStop(0,'#f2f6ff'); bg.addColorStop(1,'#7684a0'); g.fillStyle=bg; g.beginPath(); g.ellipse(0,0,8.4,5.6,0,0,7); g.fill(); g.strokeStyle='rgba(10,15,30,0.7)'; g.lineWidth=1; g.stroke();
  g.fillStyle='#0d1424'; g.beginPath(); g.ellipse(3.6,-0.4,4.6,3.2,0,0,7); g.fill(); const pu=0.6+0.4*Math.sin(T*6); g.fillStyle='rgba(46,242,255,'+pu+')'; g.beginPath(); g.arc(4.6,-0.4,1.9,0,7); g.fill(); g.fillStyle='#fff'; g.beginPath(); g.arc(5.2,-1,0.6,0,7); g.fill();
  g.strokeStyle='#5a6680'; g.lineWidth=1; g.beginPath(); g.moveTo(-3,-5); g.lineTo(-4.4,-10); g.stroke(); g.fillStyle=Math.sin(T*5)>0?'#ff4040':'#5a1010'; g.beginPath(); g.arc(-4.4,-10.4,1.2,0,7); g.fill(); g.fillStyle='rgba(60,80,120,0.5)'; g.fillRect(-6,3,12,1.4); g.restore(); break; }
 case 'pigeon': { shd(9); const hx=7+Math.sin(ph*2)*1.5*mv, bob=mv*Math.abs(Math.sin(ph))*0.9;
  const leg=(lx,s2)=>{ line(g,lx,-4.4,lx+s2*3,-0.6,1.1,'#e0884a'); line(g,lx+s2*3-0.8,-0.4,lx+s2*3+2.2,-0.4,1.1,'#e0884a'); }; leg(-1,-st); leg(2,st);
  g.fillStyle='#5a6070'; polyF(g,[[-6,-9-bob],[-13.5,-6.4-bob],[-12.5,-11.5-bob]]); g.fill(); g.strokeStyle='rgba(20,20,30,0.5)'; g.lineWidth=0.8; g.stroke();
  const bg=g.createLinearGradient(0,-13,0,-4); bg.addColorStop(0,'#b4bac6'); bg.addColorStop(1,'#7e8596'); g.fillStyle=bg; g.beginPath(); g.ellipse(0,-8.6-bob,7.6,4.9,-0.12,0,7); g.fill(); g.stroke();
  g.fillStyle='#6a7284'; g.beginPath(); g.ellipse(-1.4,-9-bob,5.2,3.1,-0.2,0,7); g.fill(); g.strokeStyle='#2a2e3a'; g.lineWidth=1.1; g.beginPath(); g.moveTo(-5,-9.6-bob); g.lineTo(0,-10.4-bob); g.moveTo(-5.4,-7.8-bob); g.lineTo(-0.4,-8.4-bob); g.stroke();
  const ng=g.createLinearGradient(hx-3,-14,hx-3,-9); ng.addColorStop(0,'#3a9a8a'); ng.addColorStop(1,'#8a5aa8'); g.fillStyle=ng; g.beginPath(); g.ellipse(hx-2.4,-11.4-bob,3.2,2.6,0.3,0,7); g.fill();
  g.fillStyle='#8a92a6'; g.beginPath(); g.arc(hx,-14.4-bob,3.4,0,7); g.fill(); g.strokeStyle='rgba(20,20,30,0.5)'; g.lineWidth=0.8; g.stroke();
  g.fillStyle='#e8b050'; polyF(g,[[hx+2.8,-15.2-bob],[hx+6.4,-14-bob],[hx+2.8,-13.2-bob]]); g.fill(); g.fillStyle='#fff'; g.fillRect(hx+2.6,-15.1-bob,1.2,1);
  g.fillStyle='#f08a2a'; g.beginPath(); g.arc(hx+1,-14.9-bob,1,0,7); g.fill(); g.fillStyle='#000'; g.beginPath(); g.arc(hx+1.2,-14.9-bob,0.5,0,7); g.fill(); break; }
 case 'puppy': { shd(11); const wag=Math.sin(T*9)*3, bob=mv*Math.abs(Math.sin(ph))*0.9;
  const lg=(lx,s2,back)=>{ const fx=lx+s2*3.2, fy=-0.8-Math.max(0,s2)*1.2; line(g,lx,-6.5,fx,fy,2.8,back?'#7088a4':'#9ab0c8'); g.fillStyle='#2ef2ff'; g.beginPath(); g.arc((lx+fx)/2,(-6.5+fy)/2,0.9,0,7); g.fill(); }; lg(-6.4,-st,true); lg(5.4,st,true);
  g.strokeStyle='#8aa0b8'; g.lineWidth=1.6; g.beginPath(); g.moveTo(-8.6,-12-bob); g.quadraticCurveTo(-13,-15,-12.4+wag*0.3,-20); g.stroke(); const tp=0.6+0.4*Math.sin(T*5); g.fillStyle='rgba(46,242,255,'+tp+')'; g.beginPath(); g.arc(-12.4+wag*0.3,-20.4,1.8,0,7); g.fill(); g.fillStyle='#fff'; g.beginPath(); g.arc(-12.4+wag*0.3,-20.4,0.7,0,7); g.fill();
  const bg=g.createLinearGradient(0,-16,0,-6); bg.addColorStop(0,'#f4f8fd'); bg.addColorStop(1,'#a8b8cc'); g.fillStyle=bg; rr(g,-9.4,-15.6-bob,18,9.4,4.2); g.fill(); g.strokeStyle='rgba(40,60,90,0.55)'; g.lineWidth=0.8; g.stroke(); g.fillStyle='rgba(255,255,255,0.6)'; g.fillRect(-7,-14.8-bob,10,1);
  g.strokeStyle='rgba(46,242,255,0.8)'; g.beginPath(); g.moveTo(-5,-14.6-bob); g.lineTo(-5,-8.2-bob); g.moveTo(1,-14.6-bob); g.lineTo(1,-8.2-bob); g.stroke(); g.fillStyle='#1a2436'; g.fillRect(-9,-12.4-bob,2.4,2);
  lg(-4.6,st,false); lg(6.8,-st,false);
  g.fillStyle='#2ef2ff'; g.fillRect(5,-14.4-bob,2.4,1.2);
  g.fillStyle='#f4f8fd'; rr(g,3.6,-25-bob,11.4,9.6,4); g.fill(); g.strokeStyle='rgba(20,30,50,0.6)'; g.lineWidth=0.9; g.stroke();
  g.fillStyle='#6a7e98'; polyF(g,[[5.4,-24.6-bob],[4.8,-30.2-bob],[8.6,-25-bob]]); g.fill(); g.stroke(); polyF(g,[[10,-25.2-bob],[13.4,-29.6-bob],[13.4,-24.2-bob]]); g.fill(); g.stroke();
  g.fillStyle='#0d1424'; rr(g,7.6,-22.8-bob,7.4,3.6,1.8); g.fill(); g.fillStyle='rgba(46,242,255,'+(0.65+0.35*Math.sin(T*6))+')'; g.fillRect(9,-21.6-bob,4.8,1.3); g.fillStyle='#1a2436'; rr(g,13,-19.4-bob,3.8,3.2,1.4); g.fill(); g.fillStyle='#2ef2ff'; g.fillRect(14.6,-18.6-bob,1.3,0.9); break; }
 case 'owl': { shd(8.5); const oy=mv?-Math.abs(Math.sin(ph))*4.4:Math.sin(T*2)*0.3;
  line(g,-2.4,-3+oy,-2.4,0,1.4,'#e0902a'); line(g,2.8,-3+oy,2.8,0,1.4,'#e0902a');
  const fl=0.25+Math.sin(ph*2)*0.45*mv;
  [[-1,'#5e4128'],[1,'#6e4c2e']].forEach(a=>{ const sd=a[0]; g.save(); g.translate(sd*6.6,-11+oy); g.rotate(sd*(0.2+fl)); g.fillStyle=a[1]; g.beginPath(); g.ellipse(sd*1.2,2,2.8,6.2,0,0,7); g.fill(); g.strokeStyle='rgba(20,10,0,0.55)'; g.lineWidth=0.8; g.stroke(); g.restore(); });
  const bg=g.createLinearGradient(-8,-18,8,0); bg.addColorStop(0,'#b08458'); bg.addColorStop(1,'#5e4128'); g.fillStyle=bg; g.beginPath(); g.ellipse(0,-10+oy,7.8,9,0,0,7); g.fill(); g.strokeStyle='rgba(70,40,15,0.55)'; g.lineWidth=1; g.stroke();
  g.fillStyle='#ecd6a8'; g.beginPath(); g.ellipse(0.4,-7.4+oy,5,6,0,0,7); g.fill(); g.fillStyle='rgba(255,255,255,0.25)'; g.beginPath(); g.ellipse(-3.2,-15+oy,2.6,1.1,-0.4,0,7); g.fill(); g.strokeStyle='rgba(110,70,30,0.6)'; g.lineWidth=0.8; for(let i=0;i<3;i++){ g.beginPath(); g.moveTo(-2.6,-9+i*2.6+oy); g.quadraticCurveTo(-0.8,-7.6+i*2.6+oy,0.8,-9+i*2.6+oy); g.quadraticCurveTo(2.4,-7.6+i*2.6+oy,3.8,-9+i*2.6+oy); g.stroke(); }
  g.fillStyle='#5e4128'; polyF(g,[[-6,-17+oy],[-6.8,-22.6+oy],[-2,-18.4+oy]]); g.fill(); g.strokeStyle='rgba(70,40,15,0.55)'; g.stroke(); polyF(g,[[6,-17+oy],[6.8,-22.6+oy],[2,-18.4+oy]]); g.fill(); g.stroke();
  const blink=((T*0.7)%4.1)<0.12; [-2.8,3.6].forEach(ex=>{ g.fillStyle='#f8f0d8'; g.beginPath(); g.arc(ex,-14.4+oy,3.5,0,7); g.fill(); g.strokeStyle='rgba(60,35,10,0.6)'; g.lineWidth=0.9; g.stroke(); if(!blink){ g.fillStyle='#e8a820'; g.beginPath(); g.arc(ex+0.7,-14.4+oy,2.1,0,7); g.fill(); g.fillStyle='#000'; g.beginPath(); g.arc(ex+0.9,-14.4+oy,1.1,0,7); g.fill(); g.fillStyle='#fff'; g.beginPath(); g.arc(ex+1.4,-15.1+oy,0.45,0,7); g.fill(); } else { g.strokeStyle='#3a2410'; g.lineWidth=1; g.beginPath(); g.moveTo(ex-2,-14.4+oy); g.lineTo(ex+2,-14.4+oy); g.stroke(); } });
  g.fillStyle='#e8902a'; polyF(g,[[0.4,-12.6+oy],[2.4,-11.2+oy],[0.6,-9.6+oy]]); g.fill(); break; }
 }
 g.restore();
}
// følgesvenn som følger eieren jevnt etter
function petUpdate(c,dt,type){
 const fc=c.face||1;
 if(!c.petS) c.petS={x:c.x-34*fc,y:c.y+9,face:fc,phase:0,moving:false,lx:c.x-34*fc,ly:c.y+9};
 const p=c.petS, tx=c.x-fc*(type==='drone'?28:34), ty=c.y+(type==='drone'?4:9);
 const dx=tx-p.x, dy=ty-p.y, d=Math.hypot(dx,dy);
 if(d>480){ p.x=tx; p.y=ty; p.lx=tx; p.ly=ty; }
 else { const k=1-Math.exp(-(type==='drone'?3.2:4.6)*Math.min(dt,0.05)); p.x+=dx*k; p.y+=dy*k; }
 const sp=Math.hypot(p.x-p.lx,p.y-p.ly)/Math.max(dt,0.001); p.lx=p.x; p.ly=p.y;
 p.moving= sp>28 || (p.moving&&sp>14);
 if(p.moving){ p.phase+=dt*Math.min(18,6+sp*0.045); if(Math.abs(dx)>3) p.face=dx>0?1:-1; }
 else if(d<26){ p.face=fc; }
}
function hiDPI(cv){ if(cv.dataset.hd) return; const k=(window.devicePixelRatio||1)>=1.5?2:1.5; cv.width=Math.round(cv.width*k); cv.height=Math.round(cv.height*k); cv.dataset.hd='1'; }
function itemThumb(cv,item,look,eq){
 hiDPI(cv); const g=cv.getContext('2d'), W=cv.width, H=cv.height; g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,W,H);
 const e=Object.assign({outfit:'classic',hat:'none',acc:'none',pet:'none'},eq||{}); e[item.cat]=item.id;
 const isO=item.cat==='outfit', isP=item.cat==='pet', z=isO?W/62:(isP?W/36:W/34);
 g.save(); g.translate(W/2-(isP?2:0), isO?H*0.97:isP?H*0.88:H*1.38); g.scale(z,z);
 if(isP){ if(item.id!=='none') drawPet(g,item.id,0,0,{face:1,t:1.3,phase:0,moving:false}); else { g.fillStyle='rgba(255,255,255,0.3)'; g.font='700 16px sans-serif'; g.textAlign='center'; g.fillText('–',0,-8); } }
 else { drawFigure(g,0,0,look,{face:1,t:1.3,phase:0,still:true,outfit:isO?item.id:e.outfit,hat:e.hat,acc:e.acc}); }
 g.restore();
}
