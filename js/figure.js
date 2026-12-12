// Shadow Cities – detaljerte figurer: antrekk, hår, ansikt
'use strict';
const _hx=h=>{ h=h.replace('#',''); return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]; };
function mixHex(a,b,t){ const A=_hx(a),B=_hx(b); return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join(''); }
function hashId(s){ let h=7; for(let i=0;i<s.length;i++) h=(h*31+s.charCodeAt(i))|0; return Math.abs(h); }
function polyF(g,pts){ g.beginPath(); g.moveTo(pts[0][0],pts[0][1]); for(let i=1;i<pts.length;i++) g.lineTo(pts[i][0],pts[i][1]); g.closePath(); }
function line(g,x1,y1,x2,y2,w,c,cap){ g.strokeStyle=c; g.lineWidth=w; g.lineCap=cap||'round'; g.beginPath(); g.moveTo(x1,y1); g.lineTo(x2,y2); g.stroke(); }
const hexOr=(c,d)=>(typeof c==='string'&&c.charAt(0)==='#'&&c.length===7)?c:d;
// fargede, myke konturer i stedet for hard svart
let INK='rgba(34,20,30,0.55)';
function inkFor(c,a,t){ const h=mixHex(hexOr(c,'#3a3040'),'#120a16',t==null?0.7:t); const v=_hx(h); return 'rgba('+v[0]+','+v[1]+','+v[2]+','+(a==null?0.62:a)+')'; }
function skinInk(sk,a){ const v=_hx(mixHex(hexOr(sk,'#d8b8a0'),'#4a1c14',0.62)); return 'rgba('+v[0]+','+v[1]+','+v[2]+','+(a==null?0.7:a)+')'; }

// ---------- ANTREKK ----------
function outfitDef(id,look){
 const c=look.coat;
 const D={id,base:c,hi:shade(c,0.38),lo:shade(c,-0.5),lapel:shade(c,0.16),collarC:shade(c,-0.12),belt:'#3a2616',buckle:'#e8c050',btn:'#d9b45a',pockets:true,collar:'up',shirt:'#efe9df',hem:-8,hemW:15,pants:'#2c2a36',boots:'#1d1a22',sole:'#0b090e',cuff:shade(c,0.2),glove:null,pattern:null,cape:null,glow:null,tie:null,pauldron:false};
 switch(id){
 case 'detective': { const b=mixHex(c,'#6a5238',0.62); Object.assign(D,{base:b,hi:shade(b,0.3),lo:shade(b,-0.5),lapel:shade(b,0.1),collarC:shade(b,-0.2),belt:null,btn:'#7a4a22',pattern:'plaid',plaid:shade(c,0.3),cape:'short',collar:'flat',pants:'#3a3226',boots:'#3b2514',sole:'#1c120a',hem:-9,cuff:shade(b,-0.2)}); break; }
 case 'neon': Object.assign(D,{base:'#151838',hi:'#2c3270',lo:'#070818',lapel:'#1e2252',collarC:'#0d0f26',belt:null,btn:null,pockets:false,collar:'stand',pattern:'neon',glow:'#2ef2ff',glow2:shade(c,0.45),pants:'#0f1126',boots:'#12142c',sole:'#2ef2ff',cuff:'#2ef2ff',hem:-8}); break;
 case 'tux': Object.assign(D,{base:'#17171f',hi:'#3a3a52',lo:'#07070c',lapel:'#2e2e40',collarC:'#2a2a3a',belt:null,btn:'#0a0a10',pockets:false,collar:'tux',tie:c,cumber:c,pants:'#101016',boots:'#0a0a10',sole:'#000',cuff:'#f4f1ea',hem:-13,hemW:13.5,hanky:c}); break;
 case 'leather': Object.assign(D,{base:'#2a2322',hi:'#5a4a46',lo:'#0e0a0a',lapel:'#3a302d',collarC:'#1c1615',belt:'#161212',buckle:'#c8d0d8',btn:'#c0c8d0',pockets:true,collar:'flat',pattern:'leather',stripe:c,hem:-13,hemW:14,pants:'#1e1e28',boots:'#2d1c11',sole:'#0e0804',cuff:'#161212',shirt:'#22222c',glove:'#16100f'}); break;
 case 'gold': Object.assign(D,{base:'#e0ae34',hi:'#fff0a0',lo:'#8a5a10',lapel:'#f4cc58',collarC:'#fff',belt:'#7a4a10',buckle:'#fff2b0',btn:'#fff',pockets:false,collar:'fluff',cape:'long',capeC:'#b02a3e',pants:'#5a3a10',boots:'#7a4a14',sole:'#3a2208',cuff:'#fff2b0',shirt:'#fff8e0'}); break;
 case 'cyber': Object.assign(D,{base:'#2b3446',hi:'#6a7a98',lo:'#0a0e16',lapel:'#3a465e',collarC:'#1a2030',belt:'#161c28',buckle:shade(c,0.5),btn:null,pockets:false,collar:'stand',pattern:'plates',glow:shade(c,0.5),pants:'#1c2230',boots:'#2e384c',sole:shade(c,0.5),cuff:'#4a566e',hem:-12,hemW:14,pauldron:true,glove:'#3a465e',shirt:'#10151f'}); break;
 }
 return D;
}
function coatPath(g,D,sw,mv,T){
 const hy=D.hem, hw=D.hemW, s1=sw*1.6*mv, back=mv*2.4;
 g.beginPath(); g.moveTo(-11.5,-37.5); g.quadraticCurveTo(0,-41.5,11.5,-37.5); g.lineTo(12.8,-24); g.lineTo(hw+s1*0.4,hy);
 g.quadraticCurveTo(0,hy+4.5+Math.sin(T*2)*0.3,-hw-back-s1*0.4,hy-0.5); g.lineTo(-12.8,-24); g.closePath();
}
function drawArm(g,D,back,sx,hx,hy,skin){
 g.save(); const sl=back?D.lo:D.base, sy=-35.5;
 line(g,sx,sy,hx,hy-1.5,6.7,INK); line(g,sx,sy,hx,hy-1.5,5.2,sl);
 line(g,sx+1.1,sy+0.8,hx+1.0,hy-2.6,1.7,'rgba(0,0,0,0.2)');
 if(!back){ line(g,sx+(hx-sx)*0.12-0.9,sy+0.9+(hy+34)*0.04,hx-(hx-sx)*0.3-0.9,hy-8,2,'rgba(255,255,255,0.07)'); }
 const mx=sx+(hx-sx)*0.52, my=sy+(hy-sy)*0.52; g.strokeStyle='rgba(0,0,0,0.26)'; g.lineWidth=0.75; g.beginPath(); g.moveTo(mx-1.8,my-0.6); g.quadraticCurveTo(mx,my+1.1,mx+1.8,my-0.4); g.stroke();
 line(g,hx-(hx-sx)*0.15,hy-6.2,hx,hy-1.6,5.8,back?D.lo:D.cuff); line(g,hx-(hx-sx)*0.15-0.2,hy-6.4,hx-(hx-sx)*0.15+0.9,hy-5.4,1,'rgba(255,255,255,0.1)');
 const sk=D.glove||(back?shade(skin,-0.14):skin), dir=hx>=sx?1:-1;
 const hg=g.createRadialGradient(hx-0.8,hy-0.4,0.3,hx,hy+0.8,3.6); hg.addColorStop(0,D.glove?shade(hexOr(D.glove,'#333333'),0.3):shade(skin,0.22)); hg.addColorStop(1,sk); g.fillStyle=hg;
 g.beginPath(); g.ellipse(hx,hy+0.9,2.7,3.2,0,0,7); g.fill(); g.strokeStyle=D.glove?INK:skinInk(skin,0.55); g.lineWidth=0.75; g.stroke();
 g.fillStyle=sk; g.beginPath(); g.ellipse(hx+dir*2.1,hy-0.2,1.1,1.6,dir*0.5,0,7); g.fill(); g.stroke();
 g.restore();
}
function drawLeg(g,D,hipx,lx,lift,back){
 const hipY=-15.5, ay=-5.5-lift, pc=back?shade(hexOr(D.pants,'#2c2a36'),-0.25):D.pants;
 line(g,hipx,hipY,lx,ay,6.7,INK); line(g,hipx,hipY,lx,ay,5.2,pc);
 line(g,hipx-1.3,hipY+1.2,lx-1.2,ay-0.8,0.9,'rgba(255,255,255,'+(back?0.06:0.14)+')');
 if(D.id==='tux') line(g,hipx+2.2,hipY+1,lx+2,ay,0.9,'rgba(255,255,255,0.25)');
 g.save(); g.translate(lx,-lift); const bc=back?shade(hexOr(D.boots,'#1d1a22'),-0.2):D.boots;
 const bg=g.createLinearGradient(-4,-7,7,0); bg.addColorStop(0,shade(hexOr(D.boots,'#1d1a22'),back?0.05:0.3)); bg.addColorStop(0.5,bc); bg.addColorStop(1,shade(hexOr(D.boots,'#1d1a22'),-0.4)); g.fillStyle=bg;
 g.beginPath(); g.moveTo(-4.4,-7.2); g.lineTo(3.8,-7.2); g.lineTo(4.4,-3.8); g.quadraticCurveTo(9.2,-3.2,8.6,-0.8); g.lineTo(-4.6,-0.8); g.closePath(); g.fill(); g.strokeStyle=INK; g.lineWidth=0.9; g.stroke();
 g.strokeStyle='rgba(0,0,0,0.3)'; g.lineWidth=0.7; g.beginPath(); g.moveTo(-4.2,-4.6); g.lineTo(4.2,-4.4); g.stroke();
 g.fillStyle=D.sole; g.fillRect(-4.8,-1.7,13.4,1.9); g.fillStyle='rgba(255,255,255,0.18)'; g.fillRect(-4.6,-1.8,13,0.5);
 if(!back){ g.fillStyle='rgba(255,255,255,0.34)'; g.beginPath(); g.ellipse(5.6,-2.9,1.9,0.8,-0.15,0,7); g.fill(); g.fillStyle='rgba(255,255,255,0.2)'; g.fillRect(-3,-6.4,4.6,1.1); }
 g.restore();
}
// ---------- HÅR ----------
function hairCap(g,k,fr,back){
 g.beginPath(); g.moveTo(-11.2,back);
 g.bezierCurveTo(-13.8,-55,-5-k,-62.5-k,2,-61-k*0.4);
 g.bezierCurveTo(8.5,-60,12.4,-56,11.6,fr+1.2);
 g.quadraticCurveTo(8.6,fr-0.4,4.6,fr-0.1); g.quadraticCurveTo(0.6,fr+0.4,-1.3,fr+3.2);
 g.quadraticCurveTo(-2.7,-49,-2.5,-45.2); g.quadraticCurveTo(-4.2,-49.6,-7.4,-48.4); g.quadraticCurveTo(-9.4,-47,-10.6,back); g.closePath();
}
function hairFill(g,L,drawShape){
 const hc=hexOr(L.hair,'#3a2a20'); drawShape(); const gr=g.createLinearGradient(-12,-63,10,-42); gr.addColorStop(0,shade(hc,0.2)); gr.addColorStop(0.45,hc); gr.addColorStop(1,shade(hc,-0.4)); g.fillStyle=gr; g.fill();
 g.save(); g.clip(); g.lineCap='round';
 for(let i=0;i<9;i++){ const x0=-12+i*3; g.strokeStyle=i%3===0?'rgba(255,255,255,0.07)':'rgba(0,0,0,0.14)'; g.lineWidth=i%3===0?0.6:0.75; g.beginPath(); g.moveTo(1+x0*0.25,-63); g.quadraticCurveTo(x0+1.5,-57,x0-0.5,-34); g.stroke(); }
 { const hl=g.createRadialGradient(-3.5,-57.5,0.3,-3.5,-57.5,7.5); hl.addColorStop(0,'rgba(255,255,255,0.17)'); hl.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=hl; g.fillRect(-14,-66,22,18); }
 g.strokeStyle='rgba(255,255,255,0.1)'; g.lineWidth=0.6; g.beginPath(); g.arc(0.5,-48.5,10.6,4.0,4.6); g.stroke();
 const sh=g.createLinearGradient(0,-50,0,-38); sh.addColorStop(0,'rgba(0,0,0,0)'); sh.addColorStop(1,'rgba(0,0,0,0.25)'); g.fillStyle=sh; g.fillRect(-16,-50,32,16);
 g.restore(); drawShape(); g.strokeStyle=inkFor(hc,0.7,0.55); g.lineWidth=0.9; g.stroke();
}
function hairShine(g,x1,y1,cx,cy,x2,y2,a){ g.strokeStyle='rgba(255,255,255,'+((a||0.28)*0.35)+')'; g.lineWidth=1.1; g.lineCap='round'; g.beginPath(); g.moveTo(x1,y1); g.quadraticCurveTo(cx,cy,x2,y2); g.stroke(); }
function hairBack(g,L,T,sw,mv){
 const hc=L.hair, dk=shade(hc,-0.3);
 switch(L.style){
 case 'bob': g.fillStyle=dk; g.beginPath(); g.moveTo(-11,-52); g.bezierCurveTo(-14.2,-50,-14,-40,-12,-36.6); g.quadraticCurveTo(-6,-34.8,-1,-37.2); g.lineTo(-1,-46); g.closePath(); g.fill(); g.strokeStyle=INK; g.lineWidth=1; g.stroke(); break;
 case 'curly': g.fillStyle=dk; for(let i=0;i<5;i++){ g.beginPath(); g.arc(-10.5-Math.sin(i)*1.2,-52+i*3.3,4.6,0,7); g.fill(); } break;
 case 'waves': { const sx=Math.sin(T*3)*1.2+sw*mv*2.2; g.fillStyle=dk; g.beginPath(); g.moveTo(-11,-52); g.bezierCurveTo(-18,-47,-14.5,-38,-16.5+sx,-30.5); g.quadraticCurveTo(-13+sx,-27,-10.5+sx,-30.5); g.quadraticCurveTo(-7.5+sx,-34,-4.5+sx*0.6,-31.5); g.lineTo(0,-40); g.lineTo(0,-50); g.closePath(); g.fill(); g.strokeStyle=INK; g.lineWidth=1; g.stroke(); break; }
 case 'ponytail': { const sx=Math.sin(T*4)*1.2+sw*mv*3.4, ty=mv*3; g.fillStyle=dk; g.beginPath(); g.moveTo(-9.5,-56.5); g.bezierCurveTo(-18,-62,-24.5-mv*2,-52,-21+sx-mv*3,-37+ty); g.quadraticCurveTo(-18+sx-mv*3,-32+ty,-15.5+sx*0.6,-39+ty*0.5); g.bezierCurveTo(-15,-47,-13,-51,-9,-53); g.closePath(); g.fill(); g.strokeStyle=INK; g.lineWidth=1; g.stroke(); hairShine(g,-12,-57,-19,-56,-19+sx*0.5,-42,0.22); break; }
 case 'bun': { g.fillStyle=hc; g.beginPath(); g.arc(-6.2,-64,5.6,0,7); g.fill(); g.strokeStyle=INK; g.lineWidth=1; g.stroke(); g.strokeStyle='rgba(0,0,0,0.25)'; g.beginPath(); g.arc(-6.2,-64,3.2,0.3,4.2); g.stroke(); hairShine(g,-9,-67,-6,-69,-3,-66,0.3); break; }
 case 'pixie': g.fillStyle=dk; g.beginPath(); g.arc(-8.5,-44,4.6,0,7); g.fill(); break;
 }
}
function hairFront(g,L,T,sw,mv){
 const hc=L.hair, hd=shade(hc,-0.3);
 switch(L.style){
 case 'bob': hairFill(g,L,()=>{ g.beginPath(); g.moveTo(-1.6,-52.5); g.bezierCurveTo(-3.6,-48,-3.4,-42,-1.8,-38.4); g.quadraticCurveTo(-6.5,-36.4,-11.6,-38.6); g.bezierCurveTo(-13.4,-44,-12.8,-50,-10,-54); g.closePath(); }); hairFill(g,L,()=>hairCap(g,1.6,-52.5,-40)); hairShine(g,-9,-57.5,-1,-62,6,-58.5,0.3); hairShine(g,-13,-45,-13.8,-41,-12,-38,0.2); break;
 case 'curly': hairFill(g,L,()=>hairCap(g,0.2,-53.5,-43)); for(let i=0;i<9;i++){ const a=Math.PI*(1.0+i*0.115), bx=Math.cos(a)*11.4, by=-49+Math.sin(a)*11.6+Math.sin(T*3+i)*0.15; g.fillStyle=i%2?hc:shade(hc,0.08); g.beginPath(); g.arc(bx,by,4.3,0,7); g.fill(); g.strokeStyle=INK; g.lineWidth=0.9; g.stroke(); g.fillStyle='rgba(255,255,255,0.22)'; g.beginPath(); g.arc(bx-1,by-1.2,1.4,0,7); g.fill(); } break;
 case 'waves': hairFill(g,L,()=>{ g.beginPath(); g.moveTo(-1.4,-52.8); g.bezierCurveTo(-3.8,-48,-3.6,-41,-2.4,-36.6); g.quadraticCurveTo(-7,-34.8,-11.8,-37.6); g.bezierCurveTo(-13.6,-44,-12.8,-50,-10,-54); g.closePath(); }); hairFill(g,L,()=>hairCap(g,2,-53,-40)); g.strokeStyle='rgba(0,0,0,0.14)'; g.lineWidth=0.7; g.beginPath(); g.moveTo(2,-60.5); g.quadraticCurveTo(0,-56.5,-4,-52.5); g.stroke(); hairShine(g,-9,-57,-2,-62,6,-58.5,0.3); break;
 case 'side': hairFill(g,L,()=>hairCap(g,0.8,-54,-43.5)); g.strokeStyle='rgba(0,0,0,0.16)'; g.lineWidth=0.7; g.beginPath(); g.moveTo(3,-60.5); g.quadraticCurveTo(2,-57,-0.5,-54.2); g.stroke(); g.fillStyle=hd; rr(g,-3.3,-47.5,1.4,3.6,0.7); g.fill(); hairShine(g,-8,-57,0,-61,7,-58,0.28); break;
 case 'ponytail': hairFill(g,L,()=>hairCap(g,1.2,-53.5,-43)); g.fillStyle=L.coat; g.beginPath(); g.ellipse(-10.3,-54.6,1.9,3.2,-0.6,0,7); g.fill(); g.strokeStyle=INK; g.lineWidth=0.8; g.stroke(); hairShine(g,-7,-58,0,-62,7,-58.5,0.32); break;
 case 'slick': hairFill(g,L,()=>hairCap(g,1.0,-56,-43.5)); g.strokeStyle='rgba(255,255,255,0.1)'; g.lineWidth=0.8; for(let i=0;i<3;i++){ g.beginPath(); g.moveTo(8-i*0.4,-57+i*1.2); g.quadraticCurveTo(0,-62.5+i*1.8,-8,-52-i*1.6); g.stroke(); } g.fillStyle=hd; rr(g,-3.3,-47.5,1.4,3.4,0.7); g.fill(); break;
 case 'bun': hairFill(g,L,()=>hairCap(g,0.4,-54,-43.5)); g.fillStyle=L.coat; g.beginPath(); g.ellipse(-6,-59.4,5.8,1.7,-0.15,0,7); g.fill(); g.strokeStyle=INK; g.lineWidth=0.8; g.stroke(); hairShine(g,-4,-59,2,-62,7,-58.5,0.3); break;
 case 'fade': hairFill(g,L,()=>hairCap(g,-0.9,-54.8,-45)); g.fillStyle='rgba(20,12,10,0.3)'; g.beginPath(); g.moveTo(-10.2,-44); g.quadraticCurveTo(-10,-49,-6.5,-50); g.lineTo(-2.6,-47); g.lineTo(-2.8,-44.5); g.closePath(); g.fill(); hairShine(g,-6,-58,0,-60.8,6,-58.4,0.18); break;
 case 'pixie': hairFill(g,L,()=>hairCap(g,2.4,-52.2,-40)); hairFill(g,L,()=>{ g.beginPath(); g.moveTo(-4,-58); g.quadraticCurveTo(6,-62,12.6,-51.5); g.quadraticCurveTo(7,-55,0.5,-52.8); g.closePath(); }); hairFill(g,L,()=>{ g.beginPath(); g.moveTo(-2,-51); g.quadraticCurveTo(-3.8,-46,-2.4,-42.6); g.quadraticCurveTo(-4.4,-43.4,-5.2,-47); g.closePath(); }); hairShine(g,-8,-58,-1,-63,6,-60,0.5); break;
 case 'bald': { g.fillStyle=hc; g.strokeStyle=inkFor(hc,0.5,0.5); g.lineWidth=0.7; g.beginPath(); g.moveTo(-9.8,-52); g.bezierCurveTo(-11.2,-48,-10.8,-43,-8.4,-41.4); g.quadraticCurveTo(-5.6,-41.6,-3.2,-43.6); g.lineTo(-3.0,-47.6); g.quadraticCurveTo(-5.5,-51.4,-9.8,-52); g.closePath(); g.fill(); g.stroke(); const sg=g.createRadialGradient(-2.5,-56.5,0.2,-2.5,-56.5,4); sg.addColorStop(0,'rgba(255,255,255,0.28)'); sg.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=sg; g.beginPath(); g.ellipse(-2.5,-56.5,4,2,-0.3,0,7); g.fill(); g.fillStyle=shade(hexOr(L.skin,'#e0b8a0'),-0.05); g.beginPath(); g.ellipse(-5.3,-45.8,1.8,2.5,-0.12,0,7); g.fill(); g.strokeStyle=skinInk(L.skin,0.45); g.lineWidth=0.6; g.stroke(); break; }
 }
}

// ---------- ANSIKT ----------
function headPath(g){ g.beginPath(); g.moveTo(-10.4,-49); g.bezierCurveTo(-10.4,-56.5,-5,-59.2,0.5,-59.2); g.bezierCurveTo(6.5,-59.2,10.8,-55.5,10.9,-49.5); g.bezierCurveTo(11.0,-45.5,10.6,-42.6,9.3,-40.4); g.bezierCurveTo(7.9,-38.1,5.0,-37.1,2.2,-37.2); g.bezierCurveTo(-3,-37.6,-7.4,-39.6,-9.2,-42.5); g.bezierCurveTo(-10.2,-44.5,-10.4,-46.5,-10.4,-49); g.closePath(); }
function drawHead(g,L,T,sw,mv,o){
 const sk=hexOr(L.skin,'#e8c4a8'), hc=hexOr(L.hair,'#3a2a20'), brw=L.style==='bald'?shade(hc,-0.25):mixHex(hc,'#1a1214',0.35);
 hairBack(g,L,T,sw,mv);
 const hg=g.createRadialGradient(-1,-53,1.5,1,-47,14); hg.addColorStop(0,shade(sk,0.14)); hg.addColorStop(0.55,sk); hg.addColorStop(1,shade(sk,-0.16)); g.fillStyle=hg;
 headPath(g); g.fill(); g.strokeStyle=skinInk(sk,0.5); g.lineWidth=0.8; g.stroke();
 g.save(); headPath(g); g.clip();
  { const jg=g.createLinearGradient(0,-44,0,-36.5); jg.addColorStop(0,'rgba(110,40,30,0)'); jg.addColorStop(1,'rgba(110,40,30,0.16)'); g.fillStyle=jg; g.fillRect(-12,-44,24,8); }
  { const bk=g.createLinearGradient(-10.5,0,-3,0); bk.addColorStop(0,'rgba(110,40,30,0.16)'); bk.addColorStop(1,'rgba(110,40,30,0)'); g.fillStyle=bk; g.fillRect(-12,-60,9,24); }
  { const rl=g.createLinearGradient(8.6,0,11.2,0); rl.addColorStop(0,'rgba(255,244,230,0)'); rl.addColorStop(1,'rgba(255,244,230,0.22)'); g.fillStyle=rl; g.fillRect(8,-57,4,16); }
  [[4.0,-43.8,2.5,0.17],[9.3,-44,1.6,0.14]].forEach(b=>{ const bl=g.createRadialGradient(b[0],b[1],0.1,b[0],b[1],b[2]); bl.addColorStop(0,'rgba(232,110,110,'+b[3]+')'); bl.addColorStop(1,'rgba(232,110,110,0)'); g.fillStyle=bl; g.beginPath(); g.arc(b[0],b[1],b[2],0,7); g.fill(); });
  if(L.freckles){ g.fillStyle='rgba(160,90,50,0.42)'; [[2.6,-44.4],[3.9,-43.6],[5.1,-44.5],[8.4,-44.4],[9.4,-43.7],[4.4,-44.9]].forEach(p=>{ g.beginPath(); g.arc(p[0],p[1],0.32,0,7); g.fill(); }); }
  if(L.beard){ const full=L.beard==='full'; const bc=hexOr(hc,'#222222');
   g.beginPath(); g.moveTo(-3.4,-48); g.quadraticCurveTo(-3.2,-44,-0.6,-42.6); g.quadraticCurveTo(2.6,-42.9,4.6,-42.4); g.quadraticCurveTo(7.6,-43.5,11.4,-43.4); g.lineTo(12,-35); g.lineTo(-11,-35); g.lineTo(-9.6,-43); g.quadraticCurveTo(-6,-46,-3.4,-48); g.closePath();
   if(full){ const bg=g.createLinearGradient(0,-44,0,-37); bg.addColorStop(0,shade(bc,0.12)); bg.addColorStop(1,shade(bc,-0.15)); g.fillStyle=bg; g.fill(); g.strokeStyle='rgba(255,255,255,0.1)'; g.lineWidth=0.5; for(let i=0;i<6;i++){ g.beginPath(); g.moveTo(-1+i*2,-41.5); g.quadraticCurveTo(-0.5+i*2,-39.5,-1.2+i*2,-38); g.stroke(); } }
   else { const v=_hx(bc); g.fillStyle='rgba('+v.join(',')+',0.28)'; g.fill(); } }
 g.restore();
 // øre
 if(L.style!=='bob'&&L.style!=='waves'){ g.fillStyle=shade(sk,-0.05); g.beginPath(); g.ellipse(-5.3,-45.8,1.8,2.5,-0.12,0,7); g.fill(); g.strokeStyle=skinInk(sk,0.45); g.lineWidth=0.6; g.stroke(); g.strokeStyle='rgba(120,50,40,0.3)'; g.lineWidth=0.5; g.beginPath(); g.arc(-5.1,-45.8,1,-1.2,1.4); g.stroke(); }
 // nese
 g.strokeStyle='rgba(120,55,45,0.42)'; g.lineWidth=0.6; g.lineCap='round'; g.beginPath(); g.moveTo(9.7,-46.3); g.quadraticCurveTo(10.9,-44.7,9.9,-44.0); g.stroke();
 g.fillStyle='rgba(120,55,45,0.14)'; g.beginPath(); g.ellipse(9.2,-43.7,1.2,0.45,0,0,7); g.fill();
 // munn
 const lipc=L.lip?mixHex(hexOr(L.lip,'#a04848'),hexOr(sk,'#e0b8a0'),0.38):mixHex(sk,'#6a2a28',0.5);
 g.strokeStyle=lipc; g.lineWidth=L.lip?0.85:0.65; g.lineCap='round'; g.beginPath(); g.moveTo(5.9,-41.4); g.quadraticCurveTo(7.4,-40.7,8.9,-41.5); g.stroke();
 if(L.lip){ g.fillStyle=mixHex(lipc,sk,0.35); g.beginPath(); g.moveTo(6.5,-41.0); g.quadraticCurveTo(7.4,-40.0,8.3,-41.0); g.closePath(); g.fill(); }
 if(L.stache){ const mc=L.style==='bald'?'#cfcfcf':hc; g.fillStyle=mc; g.beginPath(); g.moveTo(5.0,-42.3); g.quadraticCurveTo(7.4,-43.7,10.3,-42.9); g.quadraticCurveTo(9.8,-41.8,8.0,-42.0); g.quadraticCurveTo(6.4,-41.6,5.0,-42.3); g.fill(); g.strokeStyle='rgba(0,0,0,0.22)'; g.lineWidth=0.4; g.stroke(); }
 hairFront(g,L,T,sw,mv);
 // øyne
 const seed=o.seed||0, blink=((T*0.9+seed*0.37)%4.3)<0.13, sc=blink?0.1:1, ec=hexOr(L.eye,'#4a5a6a');
 [[3.3,-47,1.75],[8.2,-47.1,1.4]].forEach(e=>{ const w=e[2], h=1.3; g.save(); g.translate(e[0],e[1]); g.scale(1,sc);
  const al=()=>{ g.beginPath(); g.moveTo(-w,0.15); g.quadraticCurveTo(-0.1,-h*1.3,w,-0.15); g.quadraticCurveTo(0.1,h*0.95,-w,0.15); g.closePath(); };
  al(); g.fillStyle='#f6f1ea'; g.fill();
  g.save(); al(); g.clip(); const ig=g.createRadialGradient(0.35,-0.2,0.1,0.35,0.05,1.15); ig.addColorStop(0,shade(ec,0.25)); ig.addColorStop(1,shade(ec,-0.45)); g.fillStyle=ig; g.beginPath(); g.arc(0.35,0.05,1.12,0,7); g.fill(); g.fillStyle='#0a0709'; g.beginPath(); g.arc(0.42,0.05,0.5,0,7); g.fill(); g.fillStyle='rgba(60,25,25,0.25)'; g.fillRect(-w,-h,w*2,0.55); g.restore();
  g.fillStyle='rgba(255,255,255,0.95)'; g.beginPath(); g.arc(0.72,-0.32,0.3,0,7); g.fill();
  g.strokeStyle='rgba(32,16,18,0.92)'; g.lineWidth=0.62; g.lineCap='round'; g.beginPath(); g.moveTo(-w-0.1,0.2); g.quadraticCurveTo(-0.1,-h*1.32,w+0.1,-0.2); g.lineTo(w+0.55,-0.5); g.stroke();
  g.strokeStyle=skinInk(sk,0.28); g.lineWidth=0.35; g.beginPath(); g.moveTo(-w*0.7,0.55); g.quadraticCurveTo(0,h*0.95,w*0.8,0.3); g.stroke(); g.restore(); });
 const bl=L.brow||0, bt=L.style==='bald'?1.0:0.78; g.strokeStyle=brw; g.lineWidth=bt; g.lineCap='round';
 g.beginPath(); g.moveTo(1.4,-50.0+(bl<0?0.5:0)); g.quadraticCurveTo(3.3,-51.1-(bl>0?0.45:0),5.1,-50.5+(bl<0?0.35:0)); g.stroke();
 g.beginPath(); g.moveTo(6.9,-50.6+(bl<0?0.35:0)); g.quadraticCurveTo(8.4,-51.3-(bl>0?0.45:0),9.9,-50.4); g.stroke();
 if(L.specs){ g.strokeStyle='#2a2a32'; g.lineWidth=0.6; g.fillStyle='rgba(200,230,255,0.12)'; g.beginPath(); g.ellipse(3.3,-47,2.35,2.1,0,0,7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(8.2,-47.1,1.9,2.1,0,0,7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(5.65,-47.2); g.quadraticCurveTo(6,-47.7,6.3,-47.2); g.stroke(); g.beginPath(); g.moveTo(0.95,-47.2); g.lineTo(-4.4,-46.6); g.stroke(); g.strokeStyle='rgba(255,255,255,0.45)'; g.lineWidth=0.35; g.beginPath(); g.arc(3.3,-47,1.7,3.6,4.3); g.stroke(); }
}
