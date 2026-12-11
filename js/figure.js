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
 if(!back){ line(g,sx+(hx-sx)*0.12-0.9,sy+0.9+(hy+34)*0.04,hx-(hx-sx)*0.05-1,hy-5,1.2,'rgba(255,255,255,0.26)'); }
 const mx=sx+(hx-sx)*0.52, my=sy+(hy-sy)*0.52; g.strokeStyle='rgba(0,0,0,0.26)'; g.lineWidth=0.75; g.beginPath(); g.moveTo(mx-1.8,my-0.6); g.quadraticCurveTo(mx,my+1.1,mx+1.8,my-0.4); g.stroke();
 line(g,hx-(hx-sx)*0.15,hy-6.2,hx,hy-1.6,5.8,back?D.lo:D.cuff); line(g,hx-(hx-sx)*0.15-0.2,hy-6.4,hx-(hx-sx)*0.15+0.9,hy-5.4,1,'rgba(255,255,255,0.22)');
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
 g.bezierCurveTo(-14.6,-55,-5-k,-62.5-k,4,-60.5-k*0.4);
 g.bezierCurveTo(9.5,-59,12.6,-55.5,11.9,fr+1.5);
 g.quadraticCurveTo(9,fr+0.3,5,fr-0.5); g.quadraticCurveTo(-1,fr-3.2,-6,fr+1.5); g.quadraticCurveTo(-9.8,fr+4,-10.2,back); g.closePath();
}
function hairFill(g,L,drawShape){
 const hc=hexOr(L.hair,'#3a2a20'); drawShape(); const gr=g.createLinearGradient(-12,-63,10,-42); gr.addColorStop(0,shade(hc,0.32)); gr.addColorStop(0.45,hc); gr.addColorStop(1,shade(hc,-0.4)); g.fillStyle=gr; g.fill();
 g.save(); g.clip(); g.lineCap='round';
 for(let i=0;i<9;i++){ const x0=-12+i*3; g.strokeStyle=i%3===0?'rgba(255,255,255,0.13)':'rgba(0,0,0,0.2)'; g.lineWidth=i%3===0?0.6:0.75; g.beginPath(); g.moveTo(1+x0*0.25,-63); g.quadraticCurveTo(x0+1.5,-57,x0-0.5,-34); g.stroke(); }
 g.strokeStyle='rgba(255,255,255,0.16)'; g.lineWidth=3; g.beginPath(); g.arc(0.5,-48.5,10.6,3.8,4.85); g.stroke();
 g.strokeStyle='rgba(255,255,255,0.42)'; g.lineWidth=0.9; g.beginPath(); g.arc(0.5,-48.5,10.6,3.95,4.7); g.stroke();
 const sh=g.createLinearGradient(0,-50,0,-38); sh.addColorStop(0,'rgba(0,0,0,0)'); sh.addColorStop(1,'rgba(0,0,0,0.25)'); g.fillStyle=sh; g.fillRect(-16,-50,32,16);
 g.restore(); drawShape(); g.strokeStyle=inkFor(hc,0.7,0.55); g.lineWidth=0.9; g.stroke();
}
function hairShine(g,x1,y1,cx,cy,x2,y2,a){ g.strokeStyle='rgba(255,255,255,'+(a||0.28)+')'; g.lineWidth=1.4; g.lineCap='round'; g.beginPath(); g.moveTo(x1,y1); g.quadraticCurveTo(cx,cy,x2,y2); g.stroke(); }
function hairBack(g,L,T,sw,mv){
 const hc=L.hair, dk=shade(hc,-0.3);
 switch(L.style){
 case 'bob': g.fillStyle=dk; g.beginPath(); g.moveTo(-11,-52); g.bezierCurveTo(-16.5,-50,-16,-38,-12.5,-34.8); g.quadraticCurveTo(-4,-32.5,3,-36); g.lineTo(3,-46); g.closePath(); g.fill(); g.strokeStyle=INK; g.lineWidth=1; g.stroke(); break;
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
 case 'bob': hairFill(g,L,()=>hairCap(g,1.6,-52.5,-40)); hairFill(g,L,()=>{ g.beginPath(); g.moveTo(-11.5,-50); g.bezierCurveTo(-15.5,-46,-14.5,-38,-10.5,-36.3); g.quadraticCurveTo(-7,-35.2,-5.5,-38.5); g.lineTo(-6,-48); g.closePath(); }); hairShine(g,-9,-57.5,-1,-62,6,-58.5,0.3); hairShine(g,-13,-45,-13.8,-41,-12,-38,0.2); break;
 case 'curly': hairFill(g,L,()=>hairCap(g,0.2,-53.5,-43)); for(let i=0;i<9;i++){ const a=Math.PI*(1.0+i*0.115), bx=Math.cos(a)*11.4, by=-49+Math.sin(a)*11.6+Math.sin(T*3+i)*0.15; g.fillStyle=i%2?hc:shade(hc,0.08); g.beginPath(); g.arc(bx,by,4.3,0,7); g.fill(); g.strokeStyle=INK; g.lineWidth=0.9; g.stroke(); g.fillStyle='rgba(255,255,255,0.22)'; g.beginPath(); g.arc(bx-1,by-1.2,1.4,0,7); g.fill(); } break;
 case 'waves': hairFill(g,L,()=>hairCap(g,2,-53,-40)); hairFill(g,L,()=>{ g.beginPath(); g.moveTo(-11.5,-52); g.bezierCurveTo(-15,-46,-14,-40,-12,-36.8); g.quadraticCurveTo(-9,-39,-8.2,-43); g.lineTo(-9,-50); g.closePath(); }); g.strokeStyle='rgba(0,0,0,0.3)'; g.lineWidth=1; g.beginPath(); g.moveTo(2,-60.5); g.quadraticCurveTo(0,-56.5,-4,-52.5); g.stroke(); hairShine(g,-9,-57,-2,-62,6,-58.5,0.3); break;
 case 'side': hairFill(g,L,()=>hairCap(g,0.8,-54,-43.5)); g.strokeStyle='rgba(0,0,0,0.35)'; g.lineWidth=1; g.beginPath(); g.moveTo(3,-60.5); g.quadraticCurveTo(2,-57,-0.5,-54.2); g.stroke(); g.fillStyle=hd; g.fillRect(-10.4,-46,2.2,5); hairShine(g,-8,-57,0,-61,7,-58,0.28); break;
 case 'ponytail': hairFill(g,L,()=>hairCap(g,1.2,-53.5,-43)); g.fillStyle=L.coat; g.beginPath(); g.ellipse(-10.3,-54.6,1.9,3.2,-0.6,0,7); g.fill(); g.strokeStyle=INK; g.lineWidth=0.8; g.stroke(); hairShine(g,-7,-58,0,-62,7,-58.5,0.32); break;
 case 'slick': hairFill(g,L,()=>hairCap(g,1.0,-56,-43.5)); g.strokeStyle='rgba(255,255,255,0.3)'; g.lineWidth=1.1; for(let i=0;i<3;i++){ g.beginPath(); g.moveTo(8-i*0.4,-57+i*1.2); g.quadraticCurveTo(0,-62.5+i*1.8,-8,-52-i*1.6); g.stroke(); } g.fillStyle=hd; g.fillRect(-10.4,-46,2.2,4.5); break;
 case 'bun': hairFill(g,L,()=>hairCap(g,0.4,-54,-43.5)); g.fillStyle=L.coat; g.beginPath(); g.ellipse(-6,-59.4,5.8,1.7,-0.15,0,7); g.fill(); g.strokeStyle=INK; g.lineWidth=0.8; g.stroke(); hairShine(g,-4,-59,2,-62,7,-58.5,0.3); break;
 case 'fade': hairFill(g,L,()=>hairCap(g,-0.9,-54.8,-45)); g.fillStyle='rgba(20,12,10,0.4)'; g.beginPath(); g.moveTo(-10.4,-45.2); g.quadraticCurveTo(-10,-50,-6.5,-52.5); g.lineTo(-7,-45.2); g.closePath(); g.fill(); hairShine(g,-6,-58,0,-60.8,6,-58.4,0.18); break;
 case 'pixie': hairFill(g,L,()=>hairCap(g,2.4,-52.2,-40)); hairFill(g,L,()=>{ g.beginPath(); g.moveTo(-4,-58); g.quadraticCurveTo(6,-62,12.6,-51.5); g.quadraticCurveTo(7,-55,0.5,-52.8); g.closePath(); }); hairFill(g,L,()=>{ g.beginPath(); g.moveTo(-11.4,-50); g.quadraticCurveTo(-14,-44,-11,-39.4); g.quadraticCurveTo(-8,-41,-8.5,-47); g.closePath(); }); hairShine(g,-8,-58,-1,-63,6,-60,0.5); break;
 case 'bald': g.fillStyle=hc; g.strokeStyle=INK; g.lineWidth=1; g.beginPath(); g.moveTo(-10.8,-52); g.bezierCurveTo(-13.5,-49,-12.8,-42,-9,-40.5); g.lineTo(-8,-46); g.quadraticCurveTo(-9.6,-49,-9,-53.5); g.closePath(); g.fill(); g.stroke(); g.fillStyle='rgba(255,255,255,0.45)'; g.beginPath(); g.ellipse(-2.5,-57,3.2,1.4,-0.3,0,7); g.fill(); break;
 }
}

// ---------- ANSIKT ----------
function drawHead(g,L,T,sw,mv,o){
 const sk=L.skin, hc=L.hair, brw=shade(hc,L.style==='bald'?-0.05:-0.3);
 hairBack(g,L,T,sw,mv);
 const hg=g.createRadialGradient(-3,-51,2,0,-47,13); hg.addColorStop(0,shade(sk,0.32)); hg.addColorStop(0.5,sk); hg.addColorStop(1,shade(sk,-0.32)); g.fillStyle=hg;
 g.beginPath(); g.ellipse(0,-47.5,11,11.4,0,0,7); g.fill(); g.strokeStyle=skinInk(sk,0.7); g.lineWidth=1; g.stroke();
 g.save(); g.beginPath(); g.ellipse(0,-47.5,11,11.4,0,0,7); g.clip(); { const jg=g.createLinearGradient(-11,0,4,0); jg.addColorStop(0,'rgba(90,30,30,0.3)'); jg.addColorStop(1,'rgba(90,30,30,0)'); g.fillStyle=jg; g.fillRect(-12,-60,16,26); const rl=g.createLinearGradient(7,0,11.5,0); rl.addColorStop(0,'rgba(255,240,220,0)'); rl.addColorStop(1,'rgba(255,240,220,0.35)'); g.fillStyle=rl; g.fillRect(6,-58,6,20); g.fillStyle='rgba(90,30,30,0.18)'; g.beginPath(); g.ellipse(1.5,-52.2,10.5,2.6,0,0,7); g.fill(); } g.restore();
 g.fillStyle=shade(sk,-0.1); g.beginPath(); g.ellipse(-9.2,-46.5,2.2,3.2,0,0,7); g.fill(); g.strokeStyle='rgba(0,0,0,0.3)'; g.lineWidth=0.8; g.stroke(); g.fillStyle=shade(sk,-0.28); g.beginPath(); g.ellipse(-9.1,-46.3,0.9,1.7,0,0,7); g.fill();
 { const bl=g.createRadialGradient(5.6,-42.6,0.2,5.6,-42.6,3.6); bl.addColorStop(0,'rgba(235,100,110,0.34)'); bl.addColorStop(1,'rgba(235,100,110,0)'); g.fillStyle=bl; g.beginPath(); g.arc(5.6,-42.6,3.6,0,7); g.fill(); }
 if(L.freckles){ g.fillStyle='rgba(150,80,40,0.5)'; [[4,-43.6],[6.4,-42.6],[8.6,-43.8],[7.6,-41.6],[3.8,-41.8]].forEach(p=>{ g.beginPath(); g.arc(p[0],p[1],0.5,0,7); g.fill(); }); }
 if(L.beard){ const full=L.beard==='full'; g.save(); g.beginPath(); g.ellipse(0,-47.5,10.7,11.1,0,0,7); g.clip(); g.fillStyle=full?hc:'rgba('+_hx(hc).join(',')+',0.42)';
  g.beginPath(); g.moveTo(-10.8,-47); g.quadraticCurveTo(-9,-40,-4,-37); g.quadraticCurveTo(4,-33.5,10,-40.5); g.lineTo(11,-44); if(full){ g.quadraticCurveTo(9.4,-41.2,6,-40.8); g.quadraticCurveTo(2,-43,-2,-40.6); g.quadraticCurveTo(-6,-42,-8.6,-46.5); } else { g.quadraticCurveTo(7,-38,0,-38.4); g.quadraticCurveTo(-7,-39,-8,-46); } g.closePath(); g.fill();
  if(full){ g.fillStyle='rgba(255,255,255,0.12)'; g.beginPath(); g.ellipse(-3,-38.5,4,1.2,0.2,0,7); g.fill(); } g.restore(); }
 g.fillStyle=shade(sk,-0.06); g.beginPath(); g.moveTo(10.4,-47.6); g.quadraticCurveTo(13.2,-44.8,10.6,-43.4); g.quadraticCurveTo(9.6,-45,10.4,-47.6); g.fill(); g.strokeStyle=skinInk(sk,0.45); g.lineWidth=0.7; g.stroke();
 g.fillStyle='rgba(110,40,30,0.24)'; g.beginPath(); g.ellipse(9.6,-43.9,1.8,0.75,0,0,7); g.fill(); g.fillStyle='rgba(255,255,255,0.38)'; g.beginPath(); g.ellipse(11.2,-46.4,0.55,1.3,0.2,0,7); g.fill();
 g.strokeStyle=L.lip?L.lip:mixHex(hexOr(sk,'#d8b8a0'),'#7a2a2a',0.55); g.lineWidth=L.lip?1.5:1.1; g.lineCap='round'; g.beginPath(); g.moveTo(4.6,-40.2); g.quadraticCurveTo(7.6,-38.7,10,-41.6); g.stroke(); g.strokeStyle='rgba(255,255,255,0.3)'; g.lineWidth=0.5; g.beginPath(); g.moveTo(6.2,-38.9); g.quadraticCurveTo(7.4,-38.5,8.4,-39.2); g.stroke();
 if(L.stache){ const mc=L.style==='bald'?'#d6d6d6':hc; g.fillStyle=mc; g.beginPath(); g.moveTo(4.4,-42.6); g.quadraticCurveTo(8,-44.3,11.2,-43.4); g.quadraticCurveTo(10,-41.4,8,-41.8); g.quadraticCurveTo(6,-41.2,4.4,-42.6); g.fill(); g.strokeStyle='rgba(0,0,0,0.35)'; g.lineWidth=0.6; g.stroke(); }
 hairFront(g,L,T,sw,mv);
 const seed=o.seed||0, blink=((T*0.9+seed*0.37)%4.3)<0.13, sc=blink?0.12:1;
 [[4.1,-47],[9.1,-47.2]].forEach(e=>{ g.save(); g.translate(e[0],e[1]); g.scale(1,sc);
  g.fillStyle='#fdfbf6'; g.beginPath(); g.ellipse(0,0,2.45,3,0,0,7); g.fill(); g.strokeStyle=skinInk(sk,0.5); g.lineWidth=0.6; g.stroke();
  g.save(); g.beginPath(); g.ellipse(0,0,2.45,3,0,0,7); g.clip(); const ec=hexOr(L.eye,'#4a5a6a'); const ig=g.createRadialGradient(0.5,-0.5,0.2,0.55,0.1,2); ig.addColorStop(0,shade(ec,0.5)); ig.addColorStop(0.55,ec); ig.addColorStop(1,shade(ec,-0.55)); g.fillStyle=ig; g.beginPath(); g.arc(0.55,0.1,1.85,0,7); g.fill();
  g.fillStyle='#07060a'; g.beginPath(); g.arc(0.7,0.1,0.85,0,7); g.fill(); g.fillStyle='rgba(60,20,20,0.28)'; g.fillRect(-3,-3,6,1.4); g.restore();
  g.fillStyle='#fff'; g.beginPath(); g.arc(1.2,-0.85,0.62,0,7); g.fill(); g.fillStyle='rgba(255,255,255,0.7)'; g.beginPath(); g.arc(-0.1,0.95,0.3,0,7); g.fill();
  g.strokeStyle='rgba(28,12,14,0.9)'; g.lineWidth=1.15; g.lineCap='round'; g.beginPath(); g.arc(0,0,2.55,Math.PI*1.05,Math.PI*1.95); g.stroke(); g.lineWidth=0.7; g.beginPath(); g.moveTo(2.2,-1.3); g.lineTo(3.2,-2.3); g.stroke();
  g.strokeStyle=skinInk(sk,0.35); g.lineWidth=0.5; g.beginPath(); g.arc(0,0.4,2.6,Math.PI*0.2,Math.PI*0.8); g.stroke(); g.restore(); });
 const bt=(L.style==='bald')?2.2:1.4, bl=L.brow||0; g.strokeStyle=brw; g.lineWidth=bt; g.lineCap='round';
 g.beginPath(); g.moveTo(1.8,-51+(bl<0?-0.2:0)); g.quadraticCurveTo(4.2,-52.6-(bl>0?0.6:0),6.4,-51.6+(bl<0?0.9:0)); g.stroke();
 g.beginPath(); g.moveTo(7.4,-51.7+(bl<0?0.9:0)); g.quadraticCurveTo(9.4,-52.9-(bl>0?0.9:0),11.3,-51.2); g.stroke();
 if(L.specs){ g.strokeStyle='#2a2a30'; g.lineWidth=1.1; g.beginPath(); g.arc(4.1,-47,3.2,0,7); g.stroke(); g.beginPath(); g.arc(9.1,-47.2,3.2,0,7); g.stroke(); g.beginPath(); g.moveTo(7.7,-47.2); g.lineTo(5.5,-47.1); g.stroke(); g.beginPath(); g.moveTo(0.4,-47.2); g.lineTo(-8,-46.6); g.stroke(); g.fillStyle='rgba(200,230,255,0.15)'; g.beginPath(); g.arc(4.1,-47,3.5,0,7); g.arc(9.1,-47.2,3.5,0,7); g.fill(); }
}
