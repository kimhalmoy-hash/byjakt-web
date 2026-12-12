// Shadow Cities – hodeplagg, tilbehør og hovedtegning av figurer
'use strict';
function drawHat(g,id,T,L,sw,mv){
 g.save();
 switch(id){
 case 'fedora': { g.fillStyle='#2a2724'; g.beginPath(); g.ellipse(1.5,-56,17.5,4.8,-0.06,0,7); g.fill(); g.strokeStyle=INK; g.lineWidth=1; g.stroke();
  const cg=g.createLinearGradient(-9,0,9,0); cg.addColorStop(0,'#4a4540'); cg.addColorStop(0.5,'#2e2a27'); cg.addColorStop(1,'#1a1816'); g.fillStyle=cg; g.beginPath(); g.moveTo(-9.6,-56); g.lineTo(-8.6,-66); g.quadraticCurveTo(-4,-69.5,0,-66.8); g.quadraticCurveTo(4,-69.5,8.6,-66); g.lineTo(9.8,-56); g.quadraticCurveTo(0,-53.5,-9.6,-56); g.fill(); g.stroke();
  g.fillStyle='#8a1a1a'; g.beginPath(); g.moveTo(-9.7,-57.2); g.quadraticCurveTo(0,-54.7,9.9,-57.2); g.lineTo(9.7,-60.4); g.quadraticCurveTo(0,-58,-9.3,-60.4); g.closePath(); g.fill(); g.fillStyle='rgba(255,255,255,0.14)'; g.beginPath(); g.ellipse(-4,-63,1.4,3.5,0.2,0,7); g.fill(); break; }
 case 'cap': { const cg=g.createLinearGradient(-10,-66,10,-54); cg.addColorStop(0,'#33497a'); cg.addColorStop(1,'#16203a'); g.fillStyle=cg; g.beginPath(); g.moveTo(-11.8,-54.5); g.bezierCurveTo(-12.5,-68,10,-69,11.8,-54.5); g.quadraticCurveTo(0,-52,-11.8,-54.5); g.fill(); g.strokeStyle=INK; g.lineWidth=1; g.stroke();
  g.strokeStyle='rgba(0,0,0,0.3)'; g.beginPath(); g.moveTo(0,-65.5); g.quadraticCurveTo(-3,-60,-4,-53.5); g.moveTo(0,-65.5); g.quadraticCurveTo(4,-60,5,-53.5); g.stroke();
  g.fillStyle='#16203a'; g.beginPath(); g.moveTo(8,-56.5); g.quadraticCurveTo(18.5,-57,19.5,-53.2); g.quadraticCurveTo(12,-52.2,7,-53.6); g.closePath(); g.fill(); g.strokeStyle=INK; g.stroke(); g.fillStyle='#e8b42a'; g.beginPath(); g.arc(5,-59.5,2,0,7); g.fill(); g.fillStyle='#16203a'; g.beginPath(); g.arc(0,-66,1.2,0,7); g.fill(); g.fillStyle='rgba(255,255,255,0.16)'; g.beginPath(); g.ellipse(-4,-62.5,1.6,3.8,0.5,0,7); g.fill(); break; }
 case 'beret': { g.fillStyle='#4a0c18'; g.beginPath(); g.ellipse(0,-55.8,10.8,2,0,0,7); g.fill(); g.save(); g.translate(-0.5,-60); g.rotate(0.18); const bg=g.createRadialGradient(-3,-3,2,0,0,15); bg.addColorStop(0,'#c03a4a'); bg.addColorStop(1,'#6e1624'); g.fillStyle=bg; g.beginPath(); g.ellipse(0,0,13.5,5.6,0,0,7); g.fill(); g.strokeStyle=INK; g.lineWidth=1; g.stroke(); g.fillStyle='#5a1020'; g.fillRect(-1,-7,2.2,3); g.strokeStyle='rgba(255,255,255,0.18)'; g.lineWidth=0.9; g.beginPath(); g.arc(0,0,8,3.6,5.4); g.stroke(); g.restore(); break; }
 case 'deer': { const cg=g.createLinearGradient(-10,-68,10,-54); cg.addColorStop(0,'#8a6a42'); cg.addColorStop(1,'#4a3622'); g.fillStyle=cg; g.beginPath(); g.moveTo(-12.4,-54.6); g.bezierCurveTo(-13,-70,11,-70,12.4,-54.6); g.quadraticCurveTo(0,-52,-12.4,-54.6); g.fill(); g.strokeStyle=INK; g.lineWidth=1; g.stroke();
  g.save(); g.clip(); g.strokeStyle='rgba(40,25,10,0.4)'; g.lineWidth=1; for(let i=-14;i<=14;i+=4){ g.beginPath(); g.moveTo(i,-72); g.lineTo(i,-50); g.stroke(); } for(let j=-70;j<=-52;j+=4){ g.beginPath(); g.moveTo(-14,j); g.lineTo(14,j); g.stroke(); } g.restore();
  g.fillStyle='#5a4228'; g.strokeStyle=INK; g.beginPath(); g.ellipse(12,-55.6,8,2.4,0.08,0,7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(-12.5,-55.2,6,2.2,-0.08,0,7); g.fill(); g.stroke();
  g.fillStyle='#3a2a18'; g.beginPath(); g.moveTo(-2,-67.5); g.quadraticCurveTo(0,-72,2,-67.5); g.quadraticCurveTo(0,-66,-2,-67.5); g.fill(); g.strokeStyle='#3a2a18'; g.lineWidth=1.3; g.beginPath(); g.moveTo(-6,-65); g.quadraticCurveTo(-1,-68.5,0,-67); g.stroke(); break; }
 case 'top': { const cg=g.createLinearGradient(-9,0,9,0); cg.addColorStop(0,'#38343f'); cg.addColorStop(0.45,'#1b1920'); cg.addColorStop(1,'#0d0c10'); g.fillStyle='#17151c'; g.beginPath(); g.ellipse(0,-56.5,14,3.8,0,0,7); g.fill(); g.strokeStyle=INK; g.lineWidth=1; g.stroke();
  g.fillStyle=cg; g.beginPath(); g.moveTo(-8.8,-56.8); g.lineTo(-8.2,-78); g.quadraticCurveTo(0,-76.2,8.2,-78); g.lineTo(8.8,-56.8); g.quadraticCurveTo(0,-54.4,-8.8,-56.8); g.fill(); g.stroke(); g.fillStyle='#2a2832'; g.beginPath(); g.ellipse(0,-78,8.2,2.2,0,0,7); g.fill(); g.stroke();
  g.fillStyle='#b02a3a'; g.beginPath(); g.moveTo(-8.8,-58); g.quadraticCurveTo(0,-55.6,8.8,-58); g.lineTo(8.6,-62.6); g.quadraticCurveTo(0,-60.2,-8.7,-62.6); g.fill(); g.fillStyle='#f0c850'; g.fillRect(2.6,-62,3.4,3.6); g.fillStyle='rgba(255,255,255,0.18)'; g.fillRect(-5.2,-76,1.8,17); break; }
 case 'visor': { g.lineCap='round'; g.strokeStyle='rgba(46,242,255,0.55)'; g.lineWidth=4.5; g.beginPath(); g.moveTo(-10.2,-52.5); g.quadraticCurveTo(0,-61,11.4,-53.2); g.stroke(); g.strokeStyle='#2ef2ff'; g.lineWidth=1.5; g.beginPath(); g.moveTo(-10.2,-52.5); g.quadraticCurveTo(0,-61,11.4,-53.2); g.stroke();
  g.fillStyle='rgba(46,242,255,0.3)'; g.strokeStyle='#2ef2ff'; g.lineWidth=1.2; g.beginPath(); g.moveTo(8,-54.6); g.lineTo(18,-52.6); g.lineTo(16.2,-49); g.lineTo(10.4,-50.4); g.closePath(); g.fill(); g.stroke(); g.fillStyle='rgba(255,255,255,0.6)'; g.beginPath(); g.moveTo(11,-53.5); g.lineTo(14.4,-52.8); g.lineTo(13.6,-51.8); g.closePath(); g.fill(); break; }
 case 'crown': { const gg=g.createLinearGradient(0,-70,0,-55); gg.addColorStop(0,'#fff0a0'); gg.addColorStop(0.5,'#f3c84a'); gg.addColorStop(1,'#b8821a'); g.fillStyle=gg; g.beginPath(); g.moveTo(-10.2,-56); g.lineTo(-11.4,-68); g.lineTo(-5.6,-62.4); g.lineTo(-2.6,-70.5); g.lineTo(0,-63.4); g.lineTo(2.6,-70.5); g.lineTo(5.6,-62.4); g.lineTo(11.4,-68); g.lineTo(10.2,-56); g.quadraticCurveTo(0,-53.4,-10.2,-56); g.closePath(); g.fill(); g.strokeStyle='rgba(90,50,0,0.8)'; g.lineWidth=1; g.stroke();
  g.fillStyle='#fff'; [[-11.4,-68],[-2.6,-70.5],[2.6,-70.5],[11.4,-68]].forEach(p=>{ g.beginPath(); g.arc(p[0],p[1],1.3,0,7); g.fill(); });
  g.fillStyle='#e03a4a'; g.beginPath(); g.arc(0,-58.6,1.9,0,7); g.fill(); g.fillStyle='#3a8aff'; g.beginPath(); g.arc(-5.6,-58,1.4,0,7); g.arc(5.6,-58,1.4,0,7); g.fill();
  const tw=(Math.sin(T*5)+1)/2; g.fillStyle='rgba(255,255,255,'+(0.4+tw*0.6)+')'; g.fillRect(6.1,-66.5-tw*1.5,0.8,3+tw*3); g.fillRect(5-tw*1.5,-65.1,3+tw*3,0.8); break; }
 }
 g.restore();
}
function drawAccFace(g,id,T,L,sw,mv){
 g.save();
 switch(id){
 case 'shades': g.fillStyle='#0a0a0e'; g.strokeStyle=INK; g.lineWidth=0.8; rr(g,1.2,-49.8,6.4,5.6,2); g.fill(); g.stroke(); rr(g,8.4,-50,6.1,5.6,2); g.fill(); g.stroke(); g.fillRect(7.4,-48.8,1.4,1.3); line(g,1.4,-48.5,-8.5,-47.2,1.4,'#0a0a0e'); g.fillStyle='rgba(255,255,255,0.5)'; g.beginPath(); g.moveTo(2.6,-49); g.lineTo(4.2,-49); g.lineTo(2.8,-46.2); g.lineTo(2,-46.2); g.fill(); g.fillRect(9.6,-49,1.4,2.2); break;
 case 'monocle': { g.strokeStyle='#e8c050'; g.lineWidth=1.5; g.beginPath(); g.arc(9.2,-47.2,4.6,0,7); g.stroke(); g.fillStyle='rgba(200,235,255,0.2)'; g.fill(); g.strokeStyle='rgba(255,255,255,0.7)'; g.lineWidth=0.8; g.beginPath(); g.arc(9.2,-47.2,3.2,3.6,4.6); g.stroke();
  g.strokeStyle='#e8c050'; g.lineWidth=0.9; g.setLineDash([1.4,1]); const sx=Math.sin(T*3+sw)*mv*2; g.beginPath(); g.moveTo(12.2,-43.8); g.quadraticCurveTo(13.5+sx,-37,9+sx,-31); g.stroke(); g.setLineDash([]); break; }
 case 'cyberg': { const sc=((T*1.3)%1); g.fillStyle='rgba(46,242,255,0.38)'; g.strokeStyle='#2ef2ff'; g.lineWidth=1.1; rr(g,1.4,-50.4,13.4,6.4,3); g.fill(); g.stroke(); g.save(); rr(g,1.4,-50.4,13.4,6.4,3); g.clip(); g.fillStyle='rgba(255,255,255,0.75)'; g.fillRect(1.4+sc*13,-50.4,1.6,6.4); g.restore(); g.strokeStyle='rgba(255,255,255,0.5)'; g.lineWidth=0.7; g.beginPath(); g.moveTo(3,-48.6); g.lineTo(6,-48.6); g.stroke(); line(g,1.6,-48,-8.5,-47,1.4,'#1a3a4a'); g.fillStyle='#2ef2ff'; g.beginPath(); g.arc(-8.2,-47,1,0,7); g.fill(); break; }
 }
 g.restore();
}
function drawAccPhones(g,T){
 g.save(); g.strokeStyle='#22222c'; g.lineWidth=2.6; g.lineCap='round'; g.beginPath(); g.moveTo(-8.5,-52); g.bezierCurveTo(-12,-68,12,-69,11.6,-54); g.stroke(); g.strokeStyle='rgba(255,255,255,0.18)'; g.lineWidth=0.9; g.beginPath(); g.moveTo(-8,-53); g.bezierCurveTo(-10,-65,2,-67,6,-65.5); g.stroke();
 g.fillStyle='#2a2a36'; rr(g,-11.8,-52,6.2,10.4,2.6); g.fill(); g.strokeStyle=INK; g.lineWidth=0.8; g.stroke(); const p=0.55+0.45*Math.sin(T*4); g.fillStyle='rgba(255,63,164,'+p+')'; rr(g,-10.8,-49.6,4.2,5.6,2); g.fill();
 g.restore();
}
function drawAccNeck(g,id,T,L,sw,mv){
 g.save();
 if(id==='scarf'){ const fl=Math.sin(T*6)*1.4*(0.4+mv)+mv*sw*1.6;
  g.fillStyle='#b8202e'; g.beginPath(); g.moveTo(-6,-36); g.quadraticCurveTo(-8-mv*3,-28,-10.5-mv*5+fl,-21); g.lineTo(-5.5-mv*5+fl,-20); g.quadraticCurveTo(-3.8-mv*3,-28,-1,-35.6); g.closePath(); g.fill(); g.strokeStyle=INK; g.lineWidth=0.9; g.stroke();
  g.fillStyle='#f0e0c0'; g.fillRect(-9.5-mv*4.4+fl,-23.6,4.6,0.9); g.fillRect(-9.8-mv*4.6+fl,-21.8,4.6,0.9);
  const sg=g.createLinearGradient(0,-40,0,-33); sg.addColorStop(0,'#e03a48'); sg.addColorStop(1,'#8a1420'); g.fillStyle=sg; g.beginPath(); g.ellipse(0,-37.6,10.6,3.6,0,0,7); g.fill(); g.stroke(); g.strokeStyle='rgba(255,255,255,0.22)'; g.lineWidth=0.9; g.beginPath(); g.ellipse(0,-38.4,9,2.4,0,3.5,5.9); g.stroke(); g.strokeStyle='rgba(60,0,10,0.4)'; g.lineWidth=0.8; g.beginPath(); g.moveTo(-6,-36.2); g.quadraticCurveTo(-5,-34.6,-3,-34.2); g.moveTo(3,-34.3); g.quadraticCurveTo(5,-34.8,7,-36); g.stroke(); }
 else if(id==='chain'){ const sw2=Math.sin(T*3+sw)*mv*0.8; g.strokeStyle='#f3c84a'; g.lineWidth=1.5; g.lineCap='round'; g.beginPath(); g.moveTo(-7.5,-38.6); g.quadraticCurveTo(-4,-29.5,1+sw2,-28.6); g.quadraticCurveTo(6,-29.5,8,-38.6); g.stroke(); g.strokeStyle='rgba(255,250,200,0.8)'; g.lineWidth=0.5; g.setLineDash([1,1.6]); g.beginPath(); g.moveTo(-7.5,-38.6); g.quadraticCurveTo(-4,-29.5,1+sw2,-28.6); g.quadraticCurveTo(6,-29.5,8,-38.6); g.stroke(); g.setLineDash([]);
  g.fillStyle='#bff3ff'; g.strokeStyle='#e8b84a'; g.lineWidth=0.9; polyF(g,[[1+sw2,-29.6],[3.2+sw2,-26.6],[1+sw2,-23.6],[-1.2+sw2,-26.6]]); g.fill(); g.stroke(); g.fillStyle='#fff'; g.beginPath(); g.arc(0.2+sw2,-27.6,0.7,0,7); g.fill(); }
 g.restore();
}

// ---------- HOVEDFIGUR ----------
function drawFigure(g,x,y,look,o){
 o=o||{}; const s=o.scale||1; let fs=o.face==null?1:o.face; if(Math.abs(fs)<0.2) fs=fs<0?-0.2:0.2;
 const T=o.t!=null?o.t:performance.now()/1000, seed=hashId(look.id)%97;
 const D=outfitDef(o.outfit||'classic',look);
 const mv=o.mvAmt!=null?o.mvAmt:(o.moving?1:0), ph=o.phase||0, sw=Math.sin(ph);
 const idle=(Math.sin(T*2.2+seed)*0.5+0.5);
 const bob= o.still?0 : Math.abs(Math.sin(ph))*2.4*mv + (1-mv)*idle*1.1;
 const L=look, A0=o.alpha==null?1:o.alpha, ghostA=o.ghost?0.5:1;
 const setA=()=>{ g.globalAlpha=A0*ghostA; };
 const prevInk=INK; INK=inkFor(L.coat,0.6);
 const BX=0.88, BY=1.14, HS=0.85;
 g.save(); g.translate(x,y);
 if(o.me&&!o.ghost){ const pu=0.8+0.2*Math.sin(T*3); g.save(); g.scale(1,0.4); const gg=g.createRadialGradient(0,0,2,0,0,34*s); gg.addColorStop(0,'rgba(255,226,150,'+(0.42*pu*A0)+')'); gg.addColorStop(0.55,'rgba(255,200,110,'+(0.16*pu*A0)+')'); gg.addColorStop(1,'rgba(255,200,110,0)'); g.fillStyle=gg; g.beginPath(); g.arc(0,0,34*s,0,7); g.fill(); g.restore(); }
 g.scale(s*fs,s); g.globalAlpha=A0;
 g.save(); g.scale(1,0.36); const sgr=g.createRadialGradient(2,2.8,1,2,2.8,19-bob*0.5); sgr.addColorStop(0,'rgba(0,0,0,0.46)'); sgr.addColorStop(0.55,'rgba(0,0,0,0.24)'); sgr.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=sgr; g.beginPath(); g.arc(2,2.8,19-bob*0.5,0,7); g.fill(); g.restore();
 if(mv>0.3&&!o.ghost&&!o.still){ for(let k=0;k<3;k++){ const f=((ph/Math.PI)+k/3)%1; g.fillStyle='rgba(225,215,195,'+(0.15*(1-f)*mv*A0)+')'; g.beginPath(); g.arc(-7-f*13-k*1.5,-1.5-f*4,1+f*3.4,0,7); g.fill(); } }
 setA();
 g.save(); g.scale(BX,BY);
 if(D.cape==='long'){ const fl=Math.sin(T*5)*1.6+mv*5+sw*mv*2; const cg=g.createLinearGradient(-26,-36,-6,-6); cg.addColorStop(0,'#d24a5a'); cg.addColorStop(1,D.capeC); g.fillStyle=cg; g.beginPath(); g.moveTo(-8,-38); g.quadraticCurveTo(-15,-30,-24-fl,-8); g.lineTo(-23-fl,-4); g.quadraticCurveTo(-14,-3,-7,-8); g.closePath(); g.fill(); g.strokeStyle='#f4cc58'; g.lineWidth=1.5; g.stroke(); g.strokeStyle='rgba(0,0,0,0.2)'; g.lineWidth=1; g.beginPath(); g.moveTo(-10,-30); g.quadraticCurveTo(-16,-20,-19-fl*0.8,-7); g.stroke(); }
 { const fl=Math.sin(T*3.2+seed)*0.7+mv*(2.4+Math.sin(ph*2)*1.1); g.fillStyle=D.lo; g.beginPath(); g.moveTo(-12.4,-25); g.quadraticCurveTo(-14-fl*0.6,D.hem-3,-D.hemW-1.5-fl,D.hem+1.2); g.quadraticCurveTo(-4,D.hem+3.4,4,D.hem+1.5); g.lineTo(4,-25); g.closePath(); g.fill(); g.strokeStyle=INK; g.lineWidth=1; g.stroke(); }
 const armS=sw*mv*5.4, idleA=(1-mv)*Math.sin(T*2.2+seed)*0.5;
 drawLeg(g,D,-3,-4.2+sw*mv*6.5,Math.max(0,Math.cos(ph))*3*mv,true);
 drawArm(g,D,true,-11.5,-14.2-armS-mv*0.6,-17-bob*0.3+idleA,L.skin);
 drawLeg(g,D,3.4,4.6-sw*mv*6.5,Math.max(0,-Math.cos(ph))*3*mv,false);
 g.translate(0,-bob);
 coatPath(g,D,sw,mv,T);
 let gr=g.createLinearGradient(-15,-40,14,-4); gr.addColorStop(0,D.hi); gr.addColorStop(0.42,D.base); gr.addColorStop(1,D.lo); g.fillStyle=gr; g.fill();
 g.save(); coatPath(g,D,sw,mv,T); g.clip();
 const hg=g.createLinearGradient(0,-24,0,D.hem+5); hg.addColorStop(0,'rgba(0,0,0,0)'); hg.addColorStop(1,'rgba(0,0,0,0.34)'); g.fillStyle=hg; g.fillRect(-20,-30,40,40);
 { const tl=g.createRadialGradient(-6,-35,1,-6,-35,15); tl.addColorStop(0,'rgba(255,248,230,0.2)'); tl.addColorStop(1,'rgba(255,248,230,0)'); g.fillStyle=tl; g.fillRect(-20,-45,30,30);
   const cs=g.createLinearGradient(3,0,15,0); cs.addColorStop(0,'rgba(0,0,0,0)'); cs.addColorStop(1,'rgba(0,0,0,0.24)'); g.fillStyle=cs; g.fillRect(3,-45,14,50);
   const sh=g.createLinearGradient(0,-40,0,-31); sh.addColorStop(0,'rgba(0,0,0,0.3)'); sh.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=sh; g.fillRect(-15,-42,30,11); }
 if(D.collar!=='fluff'){ g.fillStyle=D.shirt; polyF(g,[[-4.6,-38.5],[1.2,-26.4],[6,-38.5]]); g.fill(); g.fillStyle='rgba(0,0,0,0.12)'; polyF(g,[[1.2,-26.4],[6,-38.5],[3.4,-38.5]]); g.fill(); }
 if(D.pattern==='plaid'){ g.strokeStyle=D.plaid; g.globalAlpha=A0*ghostA*0.38; g.lineWidth=1; for(let i=-14;i<=14;i+=4.6){ g.beginPath(); g.moveTo(i,-40); g.lineTo(i,0); g.stroke(); } for(let j=-38;j<=0;j+=5.4){ g.beginPath(); g.moveTo(-18,j); g.lineTo(18,j); g.stroke(); } g.strokeStyle='rgba(0,0,0,0.5)'; g.lineWidth=2; g.globalAlpha=A0*ghostA*0.22; for(let i=-12;i<=14;i+=9.2){ g.beginPath(); g.moveTo(i,-40); g.lineTo(i,0); g.stroke(); } setA(); }
 if(D.pattern==='leather'){ g.fillStyle=D.stripe; g.fillRect(-14,-33,28,2.4); g.fillRect(-14,-29.4,28,1.2); g.fillStyle='rgba(255,255,255,0.09)'; g.beginPath(); g.ellipse(-6,-30,4,8,0.2,0,7); g.fill(); g.fillStyle='rgba(255,255,255,0.12)'; g.beginPath(); g.ellipse(-8,-15,2,6,0.15,0,7); g.fill(); }
 if(D.pattern==='plates'){ g.strokeStyle='rgba(180,200,230,0.35)'; g.lineWidth=0.9; rr(g,-9,-35,8,9,2); g.stroke(); rr(g,1,-35,8,9,2); g.stroke(); rr(g,-10,-24,20,8,2); g.stroke(); g.fillStyle='rgba(0,0,0,0.25)'; g.fillRect(-12,-15,24,1.5); }
 if(D.pattern==='neon'){ const pu=0.7+0.3*Math.sin(T*4); g.strokeStyle='rgba(46,242,255,'+(0.3*pu)+')'; g.lineWidth=4; g.beginPath(); g.moveTo(1.2,-37); g.lineTo(1.2,D.hem); g.moveTo(-11.5,-37.5); g.lineTo(-12.8,-24); g.lineTo(-15,D.hem); g.stroke(); g.strokeStyle=D.glow; g.lineWidth=1.2; g.beginPath(); g.moveTo(1.2,-26); g.lineTo(1.2,D.hem); g.stroke(); g.strokeStyle=D.glow2; g.beginPath(); g.moveTo(-11.5,-37.5); g.lineTo(-12.8,-24); g.lineTo(-15,D.hem); g.moveTo(11.5,-37.5); g.lineTo(12.8,-24); g.lineTo(15,D.hem); g.stroke(); g.beginPath(); g.moveTo(-14,D.hem-1); g.lineTo(14,D.hem-1); g.stroke(); g.strokeStyle=D.glow; g.beginPath(); g.moveTo(-8,-30); g.lineTo(-2,-34); g.lineTo(-2,-28); g.moveTo(5,-30); g.lineTo(10,-34); g.stroke(); }
 { const dr=sw*mv*1.6; g.lineCap='round'; [[-7.5,-0.6],[0.5,0.3],[7.5,0.8]].forEach(([fx,k])=>{ g.strokeStyle='rgba(0,0,0,0.2)'; g.lineWidth=1.5; g.beginPath(); g.moveTo(fx,-21); g.quadraticCurveTo(fx+k*2+dr*0.5,(-21+D.hem)/2,fx+k*3.5+dr,D.hem+1); g.stroke(); g.strokeStyle='rgba(255,255,255,0.1)'; g.lineWidth=0.9; g.beginPath(); g.moveTo(fx-1.3,-20); g.quadraticCurveTo(fx-1.3+k*2+dr*0.5,(-20+D.hem)/2,fx-1.3+k*3.5+dr,D.hem); g.stroke(); });
   g.setLineDash([1.1,1.5]); g.strokeStyle='rgba(255,255,255,0.2)'; g.lineWidth=0.5; g.beginPath(); g.moveTo(-11,-34); g.lineTo(-12.2,-24); g.lineTo(-D.hemW+1.4,D.hem-0.5); g.moveTo(-D.hemW+1,D.hem-1.4); g.quadraticCurveTo(0,D.hem+2.6,D.hemW-1,D.hem-1.4); g.stroke(); g.setLineDash([]);
   const rim=g.createLinearGradient(6,0,14,0); rim.addColorStop(0,'rgba(200,225,255,0)'); rim.addColorStop(1,'rgba(200,225,255,0.5)'); g.strokeStyle=rim; g.lineWidth=2.6; coatPath(g,D,sw,mv,T); g.stroke(); }
 g.restore();
 coatPath(g,D,sw,mv,T); g.strokeStyle=INK; g.lineWidth=1.3; g.stroke();
 g.strokeStyle='rgba(255,255,255,0.24)'; g.lineWidth=0.9; g.beginPath(); g.moveTo(-10.4,-36.6); g.lineTo(-11.7,-24); g.lineTo(-13.8-mv*2.4,D.hem-1); g.stroke();
 if(D.collar!=='fluff'){
  const lg=g.createLinearGradient(-12,-38,4,-24); lg.addColorStop(0,shade(hexOr(D.lapel.charAt?(D.lapel.charAt(0)==='#'?D.lapel:'#777777'):'#777777','#777777'),0.12)); lg.addColorStop(1,D.lapel); g.fillStyle=D.lapel; g.strokeStyle=INK; g.lineWidth=0.9;
  polyF(g,[[-10.5,-37.4],[1.2,-25.4],[-3.2,-24],[-11.8,-31]]); g.fill(); g.stroke(); polyF(g,[[11,-37.4],[1.4,-25.4],[5.6,-24.2],[12.4,-31]]); g.fill(); g.stroke();
  g.fillStyle='rgba(255,255,255,0.16)'; polyF(g,[[-10.2,-36.8],[0.4,-26],[-0.8,-25.8],[-10.9,-33.6]]); g.fill(); g.fillStyle='rgba(0,0,0,0.18)'; polyF(g,[[11,-37.2],[2.6,-26.4],[5.4,-24.6],[12.2,-31.2]]); g.fill();
  g.strokeStyle='rgba(0,0,0,0.3)'; g.lineWidth=0.6; g.beginPath(); g.moveTo(-8.6,-32.6); g.lineTo(-7,-31.8); g.stroke();
  if(D.collar==='tux'){ g.fillStyle='rgba(255,255,255,0.14)'; polyF(g,[[-9.8,-36.6],[0.8,-26],[-1.2,-26.4],[-10.6,-34]]); g.fill(); }
 }
 if(D.id==='tux'){ g.fillStyle=D.cumber; rr(g,-12.4,-22,24.8,4.2,1.5); g.fill(); g.strokeStyle=INK; g.lineWidth=0.8; g.stroke(); g.strokeStyle='rgba(0,0,0,0.25)'; g.beginPath(); g.moveTo(-12,-20.6); g.lineTo(12,-20.6); g.stroke(); g.fillStyle=D.tie; polyF(g,[[1.4,-37.2],[-4,-40],[-4,-35]]); g.fill(); polyF(g,[[1.4,-37.2],[6.8,-40],[6.8,-35]]); g.fill(); g.fillStyle=shade(hexOr(D.tie,'#aa2233'),-0.3); g.fillRect(0,-38.5,2.8,3); g.fillStyle=D.hanky; g.fillRect(6,-31.4,4,2.4); g.fillStyle='#fff'; g.fillRect(6.6,-30.8,2.8,1.2); }
 else if(D.collar!=='fluff'&&D.collar!=='stand'&&!o.acc){ const tc=shade(hexOr(L.coat,'#884444'),-0.45); g.fillStyle=tc; polyF(g,[[0.2,-37.4],[2.6,-37.4],[3.1,-29.5],[1.4,-27.2],[-0.3,-29.5]]); g.fill(); g.fillStyle='rgba(255,255,255,0.2)'; g.fillRect(0.6,-36.6,0.6,7); g.strokeStyle=INK; g.lineWidth=0.5; g.stroke(); }
 if(D.belt){ const bg=g.createLinearGradient(0,-24.4,0,-21); bg.addColorStop(0,shade(hexOr(D.belt,'#3a2616'),0.25)); bg.addColorStop(1,D.belt); g.fillStyle=bg; g.beginPath(); g.moveTo(-12.9,-24.4); g.lineTo(12.9,-24.4); g.lineTo(13.2,-21); g.lineTo(-13.2,-21); g.closePath(); g.fill(); g.strokeStyle=INK; g.lineWidth=0.8; g.stroke();
  const mg=g.createLinearGradient(1.6,-25,6.6,-20.4); mg.addColorStop(0,'#fffbe8'); mg.addColorStop(0.35,D.buckle); mg.addColorStop(1,shade(hexOr(D.buckle,'#e8c050'),-0.45)); g.fillStyle=mg; rr(g,1.6,-25,5,4.6,1); g.fill(); g.strokeStyle=INK; g.stroke(); g.fillStyle=D.belt; g.fillRect(2.8,-23.6,2.6,1.8); g.fillStyle='rgba(255,255,255,0.9)'; g.fillRect(2.1,-24.5,1,0.7);
  g.setLineDash([0.9,1.2]); g.strokeStyle='rgba(255,255,255,0.18)'; g.lineWidth=0.4; g.beginPath(); g.moveTo(-12.5,-23.8); g.lineTo(1.2,-23.8); g.moveTo(7,-23.8); g.lineTo(12.5,-23.8); g.moveTo(-12.6,-21.6); g.lineTo(1.2,-21.6); g.moveTo(7,-21.6); g.lineTo(12.7,-21.6); g.stroke(); g.setLineDash([]); }
 if(D.btn&&D.id!=='tux'&&D.pattern!=='leather'){ const bx=D.id==='gold'?0.8:3.6; g.lineWidth=0.5; [-33,-29].forEach(by=>{ [-bx+1.6,bx+1.6].forEach(px=>{ g.fillStyle=D.btn; g.strokeStyle=INK; g.beginPath(); g.arc(px,by,1.15,0,7); g.fill(); g.stroke(); g.fillStyle='rgba(255,255,255,0.6)'; g.beginPath(); g.arc(px-0.35,by-0.4,0.38,0,7); g.fill(); }); }); }
 if(D.pockets){ [[-10.4,-17.6],[3.6,-17.8]].forEach(p=>{ g.fillStyle='rgba(0,0,0,0.22)'; g.fillRect(p[0]+0.6,p[1]+3.4,6,1); g.fillStyle=shade(hexOr(D.base,'#888888'),-0.12); g.strokeStyle=INK; g.lineWidth=0.8; g.beginPath(); g.moveTo(p[0],p[1]); g.lineTo(p[0]+7,p[1]); g.lineTo(p[0]+6.6,p[1]+3.4); g.lineTo(p[0]+0.4,p[1]+3.4); g.closePath(); g.fill(); g.stroke(); g.setLineDash([0.8,1]); g.strokeStyle='rgba(255,255,255,0.22)'; g.lineWidth=0.4; g.beginPath(); g.moveTo(p[0]+0.9,p[1]+2.6); g.lineTo(p[0]+6.1,p[1]+2.6); g.stroke(); g.setLineDash([]); }); g.fillStyle=D.btn||'#999'; g.beginPath(); g.arc(-6.9,-15.4,0.8,0,7); g.arc(7,-15.6,0.8,0,7); g.fill(); }
 if(D.pattern==='leather'){ g.strokeStyle=D.buckle; g.lineWidth=1.1; g.beginPath(); g.moveTo(2.4,-37); g.lineTo(2.4,D.hem); g.stroke(); g.strokeStyle='rgba(255,255,255,0.5)'; g.lineWidth=0.4; g.beginPath(); g.moveTo(2.1,-37); g.lineTo(2.1,D.hem); g.stroke(); g.fillStyle=D.buckle; [[-8,-36.6],[-10.2,-33.6],[10.8,-33.6],[8.2,-36.6]].forEach(p=>{ g.beginPath(); g.arc(p[0],p[1],0.8,0,7); g.fill(); }); }
 if(D.pattern==='plates'){ const pu=0.6+0.4*Math.sin(T*3); g.fillStyle=D.glow; g.globalAlpha=A0*ghostA*0.35*pu; g.beginPath(); g.arc(1.6,-30,5,0,7); g.fill(); setA(); g.fillStyle=D.glow; g.beginPath(); g.arc(1.6,-30,2.4,0,7); g.fill(); g.strokeStyle='rgba(255,255,255,0.6)'; g.lineWidth=0.7; g.stroke(); g.fillStyle=D.glow; g.fillRect(-11,-21,3,1.4); g.fillRect(8,-21,3,1.4); }
 if(D.cape==='short'){ const cg2=g.createLinearGradient(-16,-42,16,-22); cg2.addColorStop(0,D.hi); cg2.addColorStop(0.5,D.base); cg2.addColorStop(1,D.lo); g.fillStyle=cg2; g.beginPath(); g.moveTo(-12.4,-39); g.quadraticCurveTo(0,-43.5,12.4,-39); g.lineTo(17.4,-26.5+mv*sw*0.6); g.quadraticCurveTo(1,-22,-17.4-mv*1.6,-26.5); g.closePath(); g.fill(); g.strokeStyle=INK; g.lineWidth=1.2; g.stroke(); g.save(); g.clip(); g.strokeStyle=D.plaid; g.globalAlpha=A0*ghostA*0.35; g.lineWidth=1; for(let i=-16;i<=16;i+=4.6){ g.beginPath(); g.moveTo(i,-44); g.lineTo(i,-20); g.stroke(); } for(let j=-42;j<=-22;j+=5){ g.beginPath(); g.moveTo(-18,j); g.lineTo(18,j); g.stroke(); } setA(); const cs2=g.createLinearGradient(0,-32,0,-23); cs2.addColorStop(0,'rgba(0,0,0,0)'); cs2.addColorStop(1,'rgba(0,0,0,0.25)'); g.fillStyle=cs2; g.fillRect(-18,-32,36,10); g.restore(); g.fillStyle='#7a4a22'; g.beginPath(); g.arc(1,-38.5,1.4,0,7); g.fill(); g.strokeStyle='rgba(255,255,255,0.25)'; g.lineWidth=0.9; g.beginPath(); g.moveTo(-11,-38.5); g.lineTo(-16,-27.5); g.stroke(); }
 drawArm(g,D,false,11.5,14.4+armS+mv*0.6,-17-bob*0.3-idleA,L.skin);
 if(D.pauldron){ [[-17,-41],[8,-41]].forEach(p=>{ const pg=g.createLinearGradient(p[0],p[1],p[0],p[1]+8); pg.addColorStop(0,D.hi); pg.addColorStop(1,D.base); g.fillStyle=pg; rr(g,p[0],p[1],9,7.5,3); g.fill(); g.strokeStyle=INK; g.lineWidth=1; g.stroke(); g.fillStyle='rgba(255,255,255,0.3)'; g.fillRect(p[0]+1.5,p[1]+1.2,5,0.8); g.fillStyle=D.glow; g.fillRect(p[0]+1.5,p[1]+5,6,1); }); }
 if(D.collar==='fluff'){ for(let i=0;i<8;i++){ const fx=-10.2+i*2.92, fy=-38.2+Math.sin(i*1.9)*0.8+(i%2?1.2:0); const fg=g.createRadialGradient(fx-1,fy-1.2,0.3,fx,fy,3.6); fg.addColorStop(0,'#ffffff'); fg.addColorStop(1,'#e8dcc8'); g.fillStyle=fg; g.strokeStyle='rgba(120,90,60,0.4)'; g.lineWidth=0.7; g.beginPath(); g.arc(fx,fy,3.4,0,7); g.fill(); g.stroke(); } g.fillStyle='rgba(40,30,20,0.6)'; for(let i=1;i<8;i+=2){ g.beginPath(); g.arc(-10.2+i*2.92,-36.6,0.8,0,7); g.fill(); } }
 if(o.acc==='scarf'||o.acc==='chain') drawAccNeck(g,o.acc,T,L,sw,mv);
 g.restore();
 const hb=Math.sin(ph*2)*0.4*mv; g.save(); g.translate(0,(-bob+hb)*BY-38*BY); g.scale(HS,HS); g.translate(0,38); g.rotate(sw*0.025*mv);
 { const ng=g.createLinearGradient(0,-40,0,-35); ng.addColorStop(0,shade(L.skin,-0.42)); ng.addColorStop(1,shade(L.skin,-0.15)); g.fillStyle=ng; g.fillRect(-3.6,-40,7.4,5); }
 drawHead(g,L,T,sw,mv,{seed});
 if(D.collar==='up'){ g.fillStyle=D.collarC; g.strokeStyle=INK; g.lineWidth=0.9; g.lineWidth=0.7; g.beginPath(); g.moveTo(-10.6,-37); g.quadraticCurveTo(-10,-40.2,-8.2,-40.6); g.quadraticCurveTo(-6,-39.4,-4.4,-37.3); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(11,-37.2); g.quadraticCurveTo(10.2,-39.9,8.4,-40.1); g.quadraticCurveTo(6.4,-39.1,4.8,-37.2); g.closePath(); g.fill(); g.stroke(); g.strokeStyle='rgba(255,255,255,0.14)'; g.lineWidth=0.5; g.beginPath(); g.moveTo(-9.7,-37.6); g.quadraticCurveTo(-9.2,-39.6,-8.2,-40); g.stroke(); }
 if(D.collar==='stand'){ g.fillStyle=D.collarC; rr(g,-7.2,-38.8,14.4,3.8,1.8); g.fill(); g.strokeStyle=INK; g.lineWidth=0.9; g.stroke(); if(D.glow){ g.strokeStyle=D.glow; g.lineWidth=1; g.beginPath(); g.moveTo(-6,-38.2); g.lineTo(6,-38.2); g.stroke(); } }
 if(D.collar==='flat'||D.collar==='tux'){ g.fillStyle=D.collar==='tux'?'#fbfaf6':D.collarC; g.strokeStyle=INK; g.lineWidth=0.8; polyF(g,[[-5.4,-38.6],[-1,-35.4],[-6.6,-36.4]]); g.fill(); g.stroke(); polyF(g,[[6.4,-38.6],[3,-35.6],[8.4,-36.6]]); g.fill(); g.stroke(); }
 if(o.acc==='phones') drawAccPhones(g,T);
 if(o.acc==='shades'||o.acc==='monocle'||o.acc==='cyberg') drawAccFace(g,o.acc,T,L,sw,mv);
 if(o.hat&&o.hat!=='none') drawHat(g,o.hat,T,L,sw,mv);
 if(o.acc==='halo'){ const hy=-70+Math.sin(T*3)*1.2; g.strokeStyle='rgba(255,226,122,0.35)'; g.lineWidth=5; g.beginPath(); g.ellipse(0,hy,11,3.5,0,0,7); g.stroke(); g.strokeStyle='#ffe27a'; g.lineWidth=2.2; g.beginPath(); g.ellipse(0,hy,11,3.5,0,0,7); g.stroke(); g.strokeStyle='#fff'; g.lineWidth=0.8; g.beginPath(); g.ellipse(0,hy-0.6,10,2.6,0,3.6,5.6); g.stroke(); }
 g.restore();
 g.restore(); INK=prevInk;
}
