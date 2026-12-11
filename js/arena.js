// Shadow Cities – arenamoduser: Battle Royale og Lagkamp 4v4 (solo mot KI og online)
'use strict';
const ARENA=(()=>{
 const HPMAX=100, ATK_R=105, ATK_CD=0.85, DMG=22, PICK_R=38, SPD=245, TEAM_TARGET=100, TEAM_TIME=150, RESPAWN=4;
 const MODES={br:{name:'Battle Royale'},team:{name:'Lagkamp 4v4'}};
 const CITY={
  tokyo:{name:'Neon-arenaen',pick:{speed:3,med:2,shield:2,power:2},wait:18,shrink:11},
  paris:{name:'Museumsarenaen',pick:{med:4,shield:2,speed:1,power:2},wait:24,shrink:14},
  newyork:{name:'Skyskraperarenaen',pick:{power:4,med:2,shield:2,speed:1},wait:20,shrink:12},
  london:{name:'Tåkearenaen',pick:{shield:4,med:2,speed:2,power:1},wait:26,shrink:15}};
 const PK={med:{name:'Medkit',col:'#3ad070'},shield:{name:'Skjold',col:'#4ab8ff'},speed:{name:'Fartsboost',col:'#ffd23f'},power:{name:'Kraftpuls',col:'#ff5ad8'}};
 const TEAMC={blue:'#3a8dff',red:'#ff4a4a'}, TEAMN={blue:'Lag Blå',red:'Lag Rød'};
 const $=s=>document.querySelector(s); const r1=v=>Math.round(v*10)/10;
 let hudT=0, mmBase=null, inAcc=0;
 const net=()=>S&&S.net, isClient=()=>!!(S&&S.net&&!S.net.host);
 function ev(e){ if(S.net&&S.net.host) S.netEv.push(e); }
 function mkC(id,h){ return {id,d:CH[id],isP:!!(h&&h.me),hum:!!h,remote:!!(h&&!h.me),pid:h?h.pid:null,nm:h?h.name:null,cfg:h?h.cfg:botCfg(),
  x:0,y:0,face:1,fs:1,dir:{x:1,y:0},moving:false,phase:0,mvA:0,petS:null,alive:true,ghost:false,disg:null,disgUntil:0,protUntil:0,stepAcc:0,
  hp:HPMAX,shield:0,speedUntil:0,powerUntil:0,atkCd:0,kills:0,place:0,team:null,respawnAt:0,spawnProt:0,room:null,path:[],think:Math.random()*0.3,goalT:0,chase:null,zt:0,flash:0,posSeq:0,caps:0}; }
 function okPos(M,x,y,r){ return walkable(M,x,y,16)?{x,y}:{x:r.cx,y:r.cy}; }
 function spawnAt(c){ const r=S.sp[c.team]; const p=okPos(S.M,r.cx+rnd(-r.w*0.3,r.w*0.3),r.cy+rnd(-r.h*0.25,r.h*0.25),r); c.x=p.x; c.y=p.y; c.room=r.id; c.path=[]; c.chase=null; }
 // ---------- OPPSETT ----------
 function start(o){
  const M=buildMap(o.city), cc=CITY[o.city], I=o.init||null;
  let chars;
  if(I){ chars=I.chars.map(x=>{ const c=mkC(x.id,x.pid?{pid:x.pid,name:x.nm,cfg:x.cfg,me:x.id===I.me}:null); if(!x.pid){ c.cfg=x.cfg; c.nm=null; } c.hum=!!x.pid; c.remote=false; c.x=x.x; c.y=x.y; c.tx=x.x; c.ty=x.y; c.team=x.team||null; return c; }); }
  else {
   const used=new Set(), H=o.humans.map(h=>{ let id=h.charId; if(!CH[id]||used.has(id)) id=CHARS.map(c=>c.id).find(x=>!used.has(x)); used.add(id); return Object.assign({},h,{id}); });
   const bots=shuffle(CHARS.map(c=>c.id).filter(id=>!used.has(id))).slice(0,Math.max(0,8-H.length));
   chars=[...H.map(h=>mkC(h.id,h)),...bots.map(id=>mkC(id,null))];
  }
  const st={mode:o.gm,M,mapCv:prerenderMap(M),city:o.city,C:M.C,cc,chars,P:chars.find(c=>c.isP),t:0,phase:'play',net:o.net||null,cam:{x:0,y:0},floaters:[],fx2:[],remains:[],feed:[],
   weather:initWeather(M.C.weather),shake:0,ui:{},pickups:[],stats:{kills:0,caps:0},zone:null,zones:null,score:null,endAt:0,sp:null,netEv:[],tickT:0,spec:null,warned:{}};
  S=st;
  const rs=[...M.rooms].sort((a,b)=>a.cx-b.cx);
  if(o.gm==='team'){
   st.sp={blue:rs[0],red:rs[rs.length-1]};
   if(I){ st.zones=I.zones.map(z=>Object.assign({own:null,prog:0},z)); }
   else { const mid=rs.slice(1,-1); const zr=[]; [0.12,0.5,0.88].forEach(f=>{ let k=Math.round(f*(mid.length-1)); while(zr.includes(mid[k])&&k<mid.length-1) k++; zr.push(mid[k]); });
    st.zones=zr.map((r,i)=>({k:'ABC'[i],x:r.cx,y:r.cy,r:clamp(Math.min(r.w,r.h)*0.36,70,135),own:null,prog:0,room:r.id})); }
   st.score={blue:0,red:0}; st.endAt=I?I.endAt:TEAM_TIME;
   if(!I){ const F=o.forceTeams||{}; let nb=0,nr=0; const hum=chars.filter(c=>c.hum); hum.forEach((c,i)=>{ c.team=F[c.pid]||(i%2===0?'blue':'red'); }); hum.forEach(c=>c.team==='blue'?nb++:nr++);
    chars.filter(c=>!c.hum).forEach(c=>{ if(nb<=nr){ c.team='blue'; nb++; } else { c.team='red'; nr++; } }); chars.forEach(spawnAt); chars.forEach(c=>c.spawnProt=2); }
  } else {
   if(I){ st.zone=Object.assign({},I.zone); }
   else { const rooms=shuffle([...M.rooms]); chars.forEach((c,i)=>{ const r=rooms[i%rooms.length]; const p=okPos(M,r.cx+rnd(-r.w*0.25,r.w*0.25),r.cy+rnd(-r.h*0.2,r.h*0.2),r); c.x=p.x; c.y=p.y; c.room=r.id; c.spawnProt=2; });
    const mc={x:M.W/2,y:M.H/2}; const zr=pick([...M.rooms].sort((a,b)=>Math.hypot(a.cx-mc.x,a.cy-mc.y)-Math.hypot(b.cx-mc.x,b.cy-mc.y)).slice(0,3));
    const R0=Math.max(...[[0,0],[M.W,0],[0,M.H],[M.W,M.H]].map(([x,y])=>Math.hypot(x-zr.cx,y-zr.cy)))*1.02;
    st.zone={cx:zr.cx,cy:zr.cy,R0,radii:[1,0.62,0.38,0.2,0.07].map(k=>Math.round(k*R0)),phase:0,r:R0,from:R0,to:R0,state:'wait',until:cc.wait,dur:1,dmg:5}; }
   st.zone.tr=st.zone.r;
  }
  if(I) st.pickups=I.pickups.map(p=>Object.assign({on:true,back:0},p));
  else { let id=0; const banned=st.sp?[st.sp.blue.id,st.sp.red.id]:[]; const rooms=M.rooms.filter(r=>!banned.includes(r.id));
   Object.entries(cc.pick).forEach(([type,n])=>{ for(let i=0;i<n;i++){ const r=pick(rooms); const p=okPos(M,r.cx+rnd(-r.w*0.32,r.w*0.32),r.cy+rnd(-r.h*0.28,r.h*0.28),r); st.pickups.push({id:id++,type,x:Math.round(p.x),y:Math.round(p.y),on:true,back:0}); } }); }
  st.cam={x:st.P.x,y:st.P.y};
  onStart();
  return st;
 }
 function initMsg(c){ const s=S; return {k:'astart',mode:s.mode,city:s.city,me:c.id,endAt:s.endAt,chars:s.chars.map(o=>({id:o.id,nm:o.nm,cfg:o.cfg,pid:o.pid||null,x:r1(o.x),y:r1(o.y),team:o.team})),
  zone:s.zone?{cx:s.zone.cx,cy:s.zone.cy,R0:s.zone.R0,radii:s.zone.radii,phase:0,r:s.zone.r,from:s.zone.r,to:s.zone.r,state:'wait',until:s.zone.until,dur:1,dmg:5}:null,
  zones:s.zones?s.zones.map(z=>({k:z.k,x:z.x,y:z.y,r:z.r,room:z.room})):null,pickups:s.pickups.map(p=>({id:p.id,type:p.type,x:p.x,y:p.y}))}; }
 function sendStarts(){ for(const c of S.chars) if(c.remote) NET.toChar(c,initMsg(c)); }
 function onStart(){
  const P=S.P, hud=$('#hud'); hud.classList.add('arena'); $('#arenaHud').hidden=false; $('#btnAtk').hidden=false; $('#ghostTag').hidden=true; $('#sabBanner').hidden=true; $('#sabMenu').hidden=true;
  $('#hudPortrait').src='assets/char-'+P.id+'.jpg'; $('#hudRole').textContent=NM(P.id)+' · '+MODES[S.mode].name+(P.team?' · '+TEAMN[P.team].toUpperCase():''); $('#hudRole').className=P.team==='red'?'sabtxt':'';
  $('#hudRole').style.color=P.team?TEAMC[P.team]:''; $('#arenaHud').className='arenahud '+S.mode;
  buildMinimap(); hudT=0;
  const cn=S.C.name+' – '+S.cc.name;
  UI.intro(cn, S.mode==='br'?'Alle mot alle · hold deg innenfor sonen · bli sist igjen':'Du er på <b style="color:'+TEAMC[P.team]+'">'+TEAMN[P.team].toUpperCase()+'</b> · ta kontrollsonene A, B og C');
  SFX.ambient(S.city);
 }
 // ---------- OPPDATERING (vert/solo) ----------
 function loop(dt){ const n=window.__speed||1; for(let i=0;i<n;i++) if(S.phase==='play') (isClient()?clientUpdate(dt):update(dt)); render(dt); frame(dt); }
 function playerMove(P,dt){ if(UI.modalOpen()){ P.moving=false; return; } const v=inputVec(); P.moving=v.l>0.08;
  if(P.moving){ const sp=SPD*(P.speedUntil>S.t?1.5:1)*dt; const nx=P.x+v.x*sp, ny=P.y+v.y*sp; if(walkable(S.M,nx,P.y,14)) P.x=nx; if(walkable(S.M,P.x,ny,14)) P.y=ny;
   if(Math.abs(v.x)>0.1) P.face=v.x<0?-1:1; P.dir={x:v.x/(v.l||1),y:v.y/(v.l||1)}; P.phase+=dt*11; P.stepAcc+=dt; if(P.stepAcc>0.3){ P.stepAcc=0; SFX.step(); } } }
 function update(dt){
  S.t+=dt; const P=S.P;
  if(P.alive) playerMove(P,dt);
  for(const c of S.chars){ c.atkCd=Math.max(0,c.atkCd-dt); if(c.flash>0) c.flash-=dt;
   if(!c.alive){ if(S.mode==='team'&&c.respawnAt&&S.t>=c.respawnAt) respawn(c); continue; }
   if(c.remote) NET.remoteUpdate(c,dt); else if(!c.hum) bot(c,dt);
   const r=roomAt(S.M,c.x,c.y); if(r) c.room=r.id;
   for(const p of S.pickups) if(p.on&&Math.abs(p.x-c.x)<PICK_R&&Math.abs(p.y-c.y)<PICK_R) take(c,p);
  }
  for(const p of S.pickups) if(!p.on&&S.t>=p.back) p.on=true;
  if(S.mode==='br') zoneUpdate(dt); else teamUpdate(dt);
  fxUpdate(dt); checkEnd();
 }
 function fxUpdate(dt){ for(const f of S.floaters) f.t+=dt; S.floaters=S.floaters.filter(f=>f.t<1.6); for(const f of S.fx2) f.t+=dt; S.fx2=S.fx2.filter(f=>f.t<0.4); S.remains=S.remains.filter(b=>S.t-b.t<7); if(S.shake>0) S.shake-=dt; }
 const near=(x,y)=>Math.hypot(x-S.cam.x,y-S.cam.y)<700;
 function take(c,p){ p.on=false; p.back=S.t+(S.mode==='team'?18:26);
  if(p.type==='med') c.hp=Math.min(HPMAX,c.hp+50); else if(p.type==='shield') c.shield=50; else if(p.type==='speed') c.speedUntil=S.t+7; else c.powerUntil=S.t+10;
  ev({t:'g',id:c.id,ty:p.type}); pickFx(c,p.type); }
 function pickFx(c,ty){ if(near(c.x,c.y)) floater(c.x,c.y-80,PK[ty].name+'!',PK[ty].col); if(c===S.P){ SFX.coin(); UI.hint('<b style="color:'+PK[ty].col+'">'+PK[ty].name+'</b> '+({med:'+50 HP',shield:'skjold 50',speed:'raskere i 7 s',power:'dobbel puls i 10 s'})[ty],'good'); } }
 function attack(c){ if(!c.alive||c.atkCd>0||S.phase!=='play') return false; const pw=c.powerUntil>S.t; c.atkCd=ATK_CD; const R=ATK_R+(pw?25:0), dmg=Math.round(DMG*(pw?1.8:1));
  const col=pw?'#ff5ad8':(c.team?TEAMC[c.team]:'#ffe066'); S.fx2.push({x:c.x,y:c.y-22,r:R,t:0,col}); ev({t:'p',id:c.id,x:r1(c.x),y:r1(c.y-22),r:R,c:col});
  if(near(c.x,c.y)) SFX.whoosh();
  for(const o of S.chars){ if(o===c||!o.alive||(S.mode==='team'&&o.team===c.team)) continue; if(dist(o,c)<=R&&los(S.M,c,o)) hit(o,dmg,c); }
  return true; }
 function hit(o,dmg,by){ if(o.spawnProt>S.t||!o.alive) return; if(o.shield>0&&by){ const a=Math.min(o.shield,dmg); o.shield-=a; dmg-=a; } o.hp-=dmg; o.flash=0.2;
  if(dmg>0&&near(o.x,o.y)) floater(o.x+rnd(-10,10),o.y-70,'-'+Math.round(dmg),'#ff7a7a'); if(o===S.P&&dmg>2) S.shake=0.15;
  if(o.hp<=0) die(o,by); }
 function aliveN(){ return S.chars.filter(c=>c.alive).length; }
 function die(o,by){ o.hp=0; o.alive=false; o.moving=false; o.path=[]; o.chase=null;
  if(by){ by.kills++; if(by===S.P) S.stats.kills++; if(S.mode==='team') S.score[by.team]+=4; }
  S.remains.push({look:o.id,x:o.x,y:o.y,cfg:o.cfg,t:S.t});
  const txt=by?NM(by.id)+' slo ut '+NM(o.id):NM(o.id)+' ble tatt av sonen'; S.feed.push({txt,t:S.t,col:by&&by.team?TEAMC[by.team]:'#ffcf6b'}); ev({t:'k',a:by?by.id:null,v:o.id});
  if(near(o.x,o.y)) SFX.takedown();
  if(S.mode==='br'){ o.place=aliveN()+1; } else { o.respawnAt=S.t+RESPAWN; }
  if(o===S.P) downedMsg(by);
  if(by===S.P){ floater(S.P.x,S.P.y-90,'ELIMINERT!','#ffe066'); }
 }
 function downedMsg(by){ S.spec=by?by.id:null; UI.flash('#ff0000'); if(S.mode==='br') UI.hint('Slått ut'+(by?' av '+NM(by.id):' av sonen')+' – du ble nr '+S.P.place,'warn'); else UI.hint('Slått ut! Tilbake om '+RESPAWN+' sekunder','warn'); }
 function respawn(c){ c.alive=true; c.hp=HPMAX; c.shield=0; c.respawnAt=0; spawnAt(c); c.spawnProt=S.t+2; if(c.remote&&S.net) NET.sendPos(c); if(c===S.P){ S.cam.x=c.x; S.cam.y=c.y; UI.hint('Tilbake i kampen!','good'); S.spec=null; } }
 function zoneUpdate(dt){ const z=S.zone; z.until-=dt; const last=z.radii.length-1;
  if(z.state==='wait'){ if(z.phase<last&&z.until<=10&&!S.warned[z.phase]){ S.warned[z.phase]=1; UI.hint('Sonen krymper om <b>10 sekunder</b>!','warn'); }
   if(z.until<=0&&z.phase>=last&&!z.sd){ z.sd=1; z.state='shrink'; z.from=z.r; z.to=0; z.dur=20; z.until=20; z.dmg+=6; UI.hint('<b>Siste sone!</b> Ringen lukker seg helt – vinn duellen','warn'); SFX.siren(); }
    else if(z.until<=0&&z.phase<last){ z.state='shrink'; z.from=z.r; z.to=z.radii[z.phase+1]; z.dur=S.cc.shrink; z.until=z.dur; UI.hint('<b>Sonen krymper!</b> Kom deg innenfor ringen','warn'); SFX.siren(); } }
  else { const k=1-Math.max(0,z.until)/z.dur; z.r=z.from+(z.to-z.from)*k; if(z.until<=0&&z.sd){ z.r=0; z.state='wait'; z.until=9999; }
    else if(z.until<=0){ z.r=z.to; z.phase++; z.state='wait'; z.until=z.phase>=last?25:Math.round(S.cc.wait*0.8); z.dmg=5+z.phase*4; } }
  z.tr=z.r;
  for(const c of S.chars){ if(!c.alive) continue; if(Math.hypot(c.x-z.cx,c.y-z.cy)>z.r){ c.zt+=dt; if(c.zt>=0.5){ c.zt=0; hit(c,z.dmg*0.5,null); } } else c.zt=0; }
 }
 function teamUpdate(dt){ S.endAt-=dt;
  for(const z of S.zones){ let nb=0,nr=0; for(const c of S.chars) if(c.alive&&Math.hypot(c.x-z.x,c.y-z.y)<z.r){ c.team==='blue'?nb++:nr++; }
   const d=nb-nr; if(d!==0) z.prog=clamp(z.prog+Math.sign(d)*Math.min(3,Math.abs(d))*dt*0.42,-1,1);
   const prev=z.own; if(z.prog>=1) z.own='blue'; else if(z.prog<=-1) z.own='red'; else if((z.own==='blue'&&z.prog<=0)||(z.own==='red'&&z.prog>=0)) z.own=null;
   if(z.own!==prev&&z.own){ S.feed.push({txt:TEAMN[z.own]+' tok sone '+z.k,t:S.t,col:TEAMC[z.own]}); for(const c of S.chars) if(c.alive&&c.team===z.own&&Math.hypot(c.x-z.x,c.y-z.y)<z.r){ c.caps++; if(c===S.P) S.stats.caps++; }
    if(S.P.team===z.own){ SFX.chime(); UI.hint('Laget ditt tok <b>sone '+z.k+'</b>!','good'); } else UI.hint(TEAMN[z.own]+' tok sone '+z.k+'!','warn'); } }
  S.tickT+=dt; if(S.tickT>=1.5){ S.tickT=0; for(const z of S.zones) if(z.own) S.score[z.own]++; }
 }
 function checkEnd(){ if(S.phase!=='play') return;
  if(S.mode==='br'){ const al=S.chars.filter(c=>c.alive); if(al.length<=1){ if(al[0]) al[0].place=1; return finish(); } if(!S.net&&!S.P.alive) return finish(); }
  else if(S.score.blue>=TEAM_TARGET||S.score.red>=TEAM_TARGET||S.endAt<=0) finish(); }
 function finish(){ S.phase='end'; SFX.stopAmbient(); let res;
  if(S.mode==='br'){ const al=S.chars.filter(c=>c.alive).sort((a,b)=>(b.hp+b.shield)-(a.hp+a.shield)); al.forEach((c,i)=>{ if(!c.place||al.length>1) c.place=i+1; }); res={mode:'br',places:S.chars.map(c=>[c.id,c.place||8,c.kills])}; }
  else { const s=S.score; res={mode:'team',winner:s.blue>s.red?'blue':s.red>s.blue?'red':'draw',score:[s.blue,s.red],places:S.chars.map(c=>[c.id,0,c.kills,c.caps])}; }
  if(S.net&&S.net.host){ NET.g({k:'aend',res}); NET.matchOver(); }
  setTimeout(()=>showEnd(res),700); }
 // ---------- KI ----------
 const botSp=c=>BOT_SPEED*1.06*(c.speedUntil>S.t?1.45:1);
 function steer(c,tx,ty,dt){ const dx=tx-c.x, dy=ty-c.y, d=Math.hypot(dx,dy); if(d<3){ c.moving=false; return; } const s=Math.min(d,botSp(c)*dt); const nx=c.x+dx/d*s, ny=c.y+dy/d*s;
  if(walkable(S.M,nx,c.y,14)) c.x=nx; if(walkable(S.M,c.x,ny,14)) c.y=ny; if(Math.abs(dx)>2) c.face=dx<0?-1:1; c.dir={x:dx/d,y:dy/d}; c.moving=true; c.phase+=dt*10.5; c.path=[]; }
 function goPoint(c,x,y,hold){ c.goalT=S.t+(hold||3); let r1=roomAt(S.M,x,y); if(!r1){ r1=S.M.R[c.room]||S.M.rooms[0]; x=r1.cx; y=r1.cy; } const r0=roomAt(S.M,c.x,c.y)||S.M.R[c.room];
  if(r0&&r0.id!==r1.id){ const p=findPath(S.M,r0.id,r1.id); if(p){ c.path=[...p.map(q=>({x:q[0],y:q[1]})),{x,y}]; return; } } c.path=[{x,y}]; }
 function nearestPickup(c,types,maxd){ let b=null,bd=maxd; for(const p of S.pickups){ if(!p.on||(types&&!types.includes(p.type))) continue; const d=Math.hypot(p.x-c.x,p.y-c.y); if(d<bd){bd=d;b=p;} } return b; }
 function think(c){
  let best=null,bd=1e9; for(const o of S.chars){ if(o===c||!o.alive||(S.mode==='team'&&o.team===c.team)||o.spawnProt>S.t) continue; const d=dist(c,o); if(d<bd&&d<430&&los(S.M,c,o)){bd=d;best=o;} }
  if(S.mode==='br'){ const z=S.zone, lim=(z.state==='shrink'?z.to:z.r)*0.85; if(Math.hypot(c.x-z.cx,c.y-z.cy)>lim&&!(best&&bd<130)){ c.chase=null; if(!c.path.length||c.goalT<S.t) goPoint(c,z.cx+rnd(-40,40),z.cy+rnd(-40,40),2.5); return; } }
  if(c.hp<45){ const p=nearestPickup(c,['med','shield'],650); if(p&&!(best&&bd<90)){ c.chase=null; goPoint(c,p.x,p.y,2); return; } }
  if(best&&(c.hp>28||bd<120)){ c.chase=best; return; }
  c.chase=null; if(c.path.length&&c.goalT>S.t) return;
  const p=nearestPickup(c,null,520); if(p&&Math.random()<0.55) return goPoint(c,p.x,p.y,4);
  if(S.mode==='team'){ const zs=[...S.zones].sort((a,b)=>((a.own===c.team?1:0)-(b.own===c.team?1:0))||(Math.hypot(a.x-c.x,a.y-c.y)-Math.hypot(b.x-c.x,b.y-c.y))); const z=Math.random()<0.75?zs[0]:pick(zs); return goPoint(c,z.x+rnd(-z.r*0.5,z.r*0.5),z.y+rnd(-z.r*0.5,z.r*0.5),5); }
  const z=S.zone, rs=S.M.rooms.filter(r=>Math.hypot(r.cx-z.cx,r.cy-z.cy)<z.r*0.8); const r=pick(rs.length?rs:S.M.rooms); goPoint(c,r.cx+rnd(-r.w*0.3,r.w*0.3),r.cy+rnd(-r.h*0.3,r.h*0.3),5);
 }
 function bot(c,dt){
  c.think-=dt; if(c.think<=0){ c.think=0.22+Math.random()*0.12; think(c); }
  const e=c.chase; if(e&&e.alive&&dist(c,e)<470&&los(S.M,c,e)){ const d=dist(c,e); if(d>66) steer(c,e.x,e.y,dt); else { c.moving=false; c.face=e.x<c.x?-1:1; } if(d<ATK_R*0.85&&c.atkCd<=0&&Math.random()<dt*5) attack(c); return; }
  if(c.path.length){ const t=c.path[0], sp=botSp(c)*dt, dx=t.x-c.x, dy=t.y-c.y, d=Math.hypot(dx,dy); if(d<=sp){ c.x=t.x; c.y=t.y; c.path.shift(); } else { c.x+=dx/d*sp; c.y+=dy/d*sp; if(Math.abs(dx)>2) c.face=dx<0?-1:1; c.dir={x:dx/d,y:dy/d}; } c.moving=true; c.phase+=dt*10.5; }
  else c.moving=false;
 }
 // ---------- NETT ----------
 function snap(){ const d={k:'as',tm:r1(S.t),c:S.chars.map(c=>[c.id,r1(c.x),r1(c.y),c.face<0?-1:1,c.moving?1:0,Math.max(0,Math.round(c.hp)),c.alive?1:0,Math.round(c.shield),c.speedUntil>S.t?1:0,c.powerUntil>S.t?1:0,c.kills,c.place||0,c.spawnProt>S.t?1:0,c.respawnAt?r1(Math.max(0,c.respawnAt-S.t)):0]),
  p:S.pickups.filter(p=>p.on).map(p=>p.id),ev:S.netEv.splice(0)};
  if(S.zone){ const z=S.zone; d.z=[r1(z.r),z.state==='shrink'?1:0,r1(Math.min(z.until,9999)),z.phase,r1(z.to)]; }
  if(S.zones) d.tz={s:[S.score.blue,S.score.red],e:r1(S.endAt),z:S.zones.map(z=>[z.own==='blue'?1:z.own==='red'?2:0,Math.round(z.prog*100)/100])};
  return d; }
 function hostAction(c,d){ if(d.a==='atk') attack(c); }
 function clientStart(d){ UI.startOnline(()=>start({gm:d.mode,city:d.city,init:d,net:{host:false}})); }
 function onMsg(d){ if(!S||!S.mode) return; if(d.k==='as') applySnap(d); else if(d.k==='aend'){ if(S.phase==='end') return; S.phase='end'; SFX.stopAmbient(); NET.matchOver(); setTimeout(()=>showEnd(d.res),500); } }
 function applySnap(d){ const P=S.P; S.t=d.tm;
  for(const row of d.c){ const c=S.chars.find(x=>x.id===row[0]); if(!c) continue; const [,x,y,f,mv,hp,al,sh,spd,pw,k,pl,prot,rsp]=row;
   if(c!==P){ c.tx=x; c.ty=y; NET.pushBuf(c,x,y); c.face=f; c.tmv=!!mv; }
   if(hp<c.hp&&c.alive&&near(c.x,c.y)) { floater(c.x+rnd(-10,10),c.y-70,'-'+(c.hp-hp),'#ff7a7a'); c.flash=0.2; if(c===P) S.shake=0.15; }
   if(c===P&&P.alive&&!al){ P.place=pl; P.alive=false; downedMsg(null); }
   c.hp=hp; c.alive=!!al; c.shield=sh; c.speedUntil=spd?S.t+0.4:0; c.powerUntil=pw?S.t+0.4:0; c.kills=k; c.place=pl; c.spawnProt=prot?S.t+0.3:0; c.respawnLeft=rsp; }
  const on=new Set(d.p); for(const p of S.pickups) p.on=on.has(p.id);
  for(const e of d.ev||[]){ if(e.t==='p'){ if(e.id!==P.id){ S.fx2.push({x:e.x,y:e.y,r:e.r,t:0,col:e.c}); if(near(e.x,e.y)) SFX.whoosh(); } }
   else if(e.t==='g'){ const c=S.chars.find(x=>x.id===e.id); if(c) pickFx(c,e.ty); }
   else if(e.t==='k'){ const v=S.chars.find(x=>x.id===e.v), a=e.a?S.chars.find(x=>x.id===e.a):null; if(v){ S.remains.push({look:v.id,x:v.x,y:v.y,cfg:v.cfg,t:S.t}); if(near(v.x,v.y)) SFX.takedown(); }
    S.feed.push({txt:a?NM(a.id)+' slo ut '+NM(e.v):NM(e.v)+' ble tatt av sonen',t:S.t,col:a&&a.team?TEAMC[a.team]:'#ffcf6b'}); if(a===P){ S.stats.kills++; floater(P.x,P.y-90,'ELIMINERT!','#ffe066'); } if(v===P) S.spec=e.a; } }
  if(d.z&&S.zone){ const z=S.zone; z.tr=d.z[0]; z.state=d.z[1]?'shrink':'wait'; z.until=d.z[2]; z.phase=d.z[3]; z.to=d.z[4];
   if(z.state==='wait'&&z.phase<z.radii.length-1&&z.until<=10&&!S.warned[z.phase]){ S.warned[z.phase]=1; UI.hint('Sonen krymper om <b>10 sekunder</b>!','warn'); }
   if(z.state==='shrink'&&!S.warned['s'+z.phase]){ S.warned['s'+z.phase]=1; UI.hint('<b>Sonen krymper!</b> Kom deg innenfor ringen','warn'); SFX.siren(); } }
  if(d.tz&&S.zones){ const prevOwn=S.zones.map(z=>z.own); S.score.blue=d.tz.s[0]; S.score.red=d.tz.s[1]; S.endAt=d.tz.e;
   d.tz.z.forEach((v,i)=>{ const z=S.zones[i]; z.own=v[0]===1?'blue':v[0]===2?'red':null; z.prog=v[1]; if(z.own&&z.own!==prevOwn[i]){ S.feed.push({txt:TEAMN[z.own]+' tok sone '+z.k,t:S.t,col:TEAMC[z.own]}); if(z.own===P.team){ SFX.chime(); UI.hint('Laget ditt tok <b>sone '+z.k+'</b>!','good'); } } }); }
 }
 function clientUpdate(dt){ const P=S.P; S.t+=dt; if(P.alive) playerMove(P,dt); P.atkCd=Math.max(0,P.atkCd-dt);
  for(const c of S.chars){ if(c.flash>0) c.flash-=dt; if(c===P||c.tx==null) continue; const ox=c.x, oy=c.y; NET.interp(c); const dx=c.x-ox, dy=c.y-oy, d=Math.hypot(dx,dy); c.moving=!!c.tmv&&c.alive; if(c.moving){ c.phase+=dt*10.5; if(d>0.3) c.dir={x:dx/d,y:dy/d}; } }
  if(S.zone){ const z=S.zone; z.r+=(z.tr-z.r)*Math.min(1,dt*6); if(z.state==='shrink') z.until-=dt; else z.until-=dt; }
  if(S.zones) S.endAt-=dt;
  fxUpdate(dt);
  inAcc+=dt; if(inAcc>=1/15){ inAcc=0; NET.sendInput(); }
 }
 function atk(){ if(!S||!S.mode||S.phase!=='play') return; SFX.init(); const P=S.P; if(!P.alive||P.atkCd>0) return;
  if(isClient()){ P.atkCd=ATK_CD; const pw=P.powerUntil>S.t; S.fx2.push({x:P.x,y:P.y-22,r:ATK_R+(pw?25:0),t:0,col:pw?'#ff5ad8':(P.team?TEAMC[P.team]:'#ffe066')}); SFX.whoosh(); NET.act('atk'); }
  else attack(P); }
 // ---------- TEGNING ----------
 function drawPickup(g,p,t){ const b=Math.sin(t*3+p.id)*4, col=PK[p.type].col; g.save(); g.translate(p.x,p.y-14+b);
  g.fillStyle='rgba(0,0,0,0.35)'; g.beginPath(); g.ellipse(0,18-b,16,6,0,0,7); g.fill(); glow(g,col,16); g.fillStyle='rgba(15,15,25,0.85)'; g.beginPath(); g.arc(0,0,17,0,7); g.fill(); g.lineWidth=3; g.strokeStyle=col; g.stroke(); noGlow(g); g.fillStyle=col;
  if(p.type==='med'){ g.fillStyle='#fff'; g.fillRect(-3.5,-10,7,20); g.fillRect(-10,-3.5,20,7); }
  else if(p.type==='shield'){ g.beginPath(); g.moveTo(0,-11); g.lineTo(10,-6); g.quadraticCurveTo(9,7,0,12); g.quadraticCurveTo(-9,7,-10,-6); g.closePath(); g.fill(); }
  else if(p.type==='speed'){ g.beginPath(); g.moveTo(3,-12); g.lineTo(-7,2); g.lineTo(0,2); g.lineTo(-3,12); g.lineTo(8,-3); g.lineTo(1,-3); g.closePath(); g.fill(); }
  else { g.beginPath(); for(let i=0;i<16;i++){ const a=i/16*6.283, r=i%2?5:12; g.lineTo(Math.cos(a)*r,Math.sin(a)*r); } g.closePath(); g.fill(); }
  g.restore(); }
 function render(dt){
  const g=ctx, M=S.M, C=S.C, pal=C.pal, t=S.t, P=S.P; g.setTransform(DPR,0,0,DPR,0,0);
  let foc=P; if(!P.alive){ const sp=S.spec&&S.chars.find(c=>c.id===S.spec&&c.alive); foc= S.mode==='team'?P:(sp||S.chars.find(c=>c.alive)||P); }
  S.cam.x+=(foc.x-S.cam.x)*Math.min(1,dt*8); S.cam.y+=(foc.y-S.cam.y)*Math.min(1,dt*8);
  let sx=0,sy=0; if(S.shake>0){ sx=rnd(-5,5); sy=rnd(-5,5); }
  const bi=IMG[C.img]; g.fillStyle=pal.bg; g.fillRect(0,0,VW,VH);
  if(bi&&bi.width){ const sc=Math.max(VW/bi.width,VH/bi.height)*1.25; const w=bi.width*sc,h=bi.height*sc; g.globalAlpha=0.5; g.drawImage(bi,-(S.cam.x/M.W)*(w-VW),-(S.cam.y/M.H)*(h-VH),w,h); g.globalAlpha=1; g.fillStyle='rgba(0,0,0,0.5)'; g.fillRect(0,0,VW,VH); }
  g.save(); g.translate(VW/2+sx,VH/2+sy); g.scale(ZOOM,ZOOM); g.translate(-S.cam.x,-S.cam.y);
  const vx0=S.cam.x-VW/2/ZOOM-20, vy0=S.cam.y-VH/2/ZOOM-80, vw=VW/ZOOM+40, vh=VH/ZOOM+160;
  const cx0=Math.max(0,vx0), cy0=Math.max(0,vy0), cw=Math.min(M.W-cx0,vw), ch=Math.min(M.H-cy0,vh); if(cw>0&&ch>0) g.drawImage(S.mapCv,cx0,cy0,cw,ch,cx0,cy0,cw,ch);
  g.save(); g.globalCompositeOperation='lighter'; M.lamps.forEach(l=>{ if(Math.abs(l.x-S.cam.x)>vw||Math.abs(l.y-S.cam.y)>vh) return; const gr=g.createRadialGradient(l.x,l.y,10,l.x,l.y,l.r); gr.addColorStop(0,rgba(l.col,l.dim?0.06:0.11)); gr.addColorStop(1,rgba(l.col,0)); g.fillStyle=gr; g.fillRect(l.x-l.r,l.y-l.r,l.r*2,l.r*2); }); g.restore();
  if(S.sp){ ['blue','red'].forEach(k=>{ const r=S.sp[k]; g.fillStyle=rgba(TEAMC[k],0.12); g.fillRect(r.x,r.y,r.w,r.h); g.strokeStyle=rgba(TEAMC[k],0.6); g.lineWidth=4; g.setLineDash([18,12]); g.strokeRect(r.x+6,r.y+6,r.w-12,r.h-12); g.setLineDash([]); g.font='900 26px "Trebuchet MS",sans-serif'; g.textAlign='center'; g.fillStyle=rgba(TEAMC[k],0.75); g.fillText(k==='blue'?'BLÅ BASE':'RØD BASE',r.cx,r.y+40); }); }
  if(S.zones) S.zones.forEach(z=>{ const col=z.own?TEAMC[z.own]:'#e8e8f0'; g.save(); g.translate(z.x,z.y); g.fillStyle=rgba(z.own?TEAMC[z.own]:'#ffffff',z.own?0.16:0.07); g.beginPath(); g.arc(0,0,z.r,0,7); g.fill();
   g.lineWidth=4; g.strokeStyle=rgba('#ffffff',0.25); g.beginPath(); g.arc(0,0,z.r,0,7); g.stroke(); if(z.prog!==0){ g.strokeStyle=z.prog>0?TEAMC.blue:TEAMC.red; g.lineWidth=7; g.beginPath(); g.arc(0,0,z.r,-Math.PI/2,-Math.PI/2+Math.abs(z.prog)*6.283*(z.prog>0?1:-1),z.prog<0); g.stroke(); }
   glow(g,col,12); g.fillStyle=col; g.font='900 40px "Trebuchet MS",sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.globalAlpha=0.85; g.fillText(z.k,0,0); noGlow(g); g.globalAlpha=1; g.textBaseline='alphabetic'; g.restore(); });
  S.pickups.forEach(p=>{ if(p.on&&Math.abs(p.x-S.cam.x)<vw&&Math.abs(p.y-S.cam.y)<vh) drawPickup(g,p,t); });
  S.remains.forEach(b=>{ g.globalAlpha=Math.max(0,1-(S.t-b.t)/7); drawDowned(g,b,t); g.globalAlpha=1; });
  S.chars.forEach(c=>{ c.fs+=((c.face||1)-c.fs)*Math.min(1,dt*16); c.mvA+=((c.moving?1:0)-c.mvA)*Math.min(1,dt*10); const pt=petOf(c); if(pt) petUpdate(c,dt,pt); });
  const items=[]; S.chars.forEach(c=>{ if(!c.alive) return; items.push({y:c.y,c}); const pt=petOf(c); if(pt&&c.petS) items.push({y:c.petS.y,c,pet:pt}); }); items.sort((a,b)=>a.y-b.y);
  items.forEach(it=>{ const c=it.c; if(it.pet){ drawPet(g,it.pet,c.petS.x,c.petS.y,{face:c.petS.face,phase:c.petS.phase,moving:c.petS.moving}); return; }
   const tc=c.team?TEAMC[c.team]:(c.isP?'#ffe066':CH[c.id].coat);
   g.save(); g.strokeStyle=tc; g.lineWidth=c.isP?4:3; g.globalAlpha=0.9; g.beginPath(); g.ellipse(c.x,c.y+2,26,9,0,0,7); g.stroke(); g.restore();
   if(c.powerUntil>t){ g.save(); g.strokeStyle='rgba(255,90,216,'+(0.45+0.3*Math.sin(t*10))+')'; g.lineWidth=3; g.beginPath(); g.arc(c.x,c.y-28,40,0,7); g.stroke(); g.restore(); }
   if(c.speedUntil>t&&c.moving){ g.save(); g.strokeStyle='rgba(255,210,63,0.7)'; g.lineWidth=2.5; for(let k=0;k<3;k++){ const yy=c.y-14-k*14; g.beginPath(); g.moveTo(c.x-c.fs*22,yy); g.lineTo(c.x-c.fs*44,yy); g.stroke(); } g.restore(); }
   drawFigure(g,c.x,c.y,CH[c.id],{me:c===S.P,face:c.fs,phase:c.phase,moving:c.moving,mvAmt:c.mvA,alpha:c.spawnProt>t?0.6:1,outfit:c.cfg.outfit,hat:c.cfg.hat,acc:c.cfg.acc});
   if(c.flash>0){ g.save(); g.globalAlpha=c.flash*3; g.fillStyle='rgba(255,40,40,0.45)'; g.beginPath(); g.ellipse(c.x,c.y-32,24,40,0,0,7); g.fill(); g.restore(); }
   if(c.shield>0||c.spawnProt>t){ g.save(); g.strokeStyle='rgba(74,184,255,0.85)'; g.fillStyle='rgba(74,184,255,0.12)'; g.lineWidth=2.5; g.beginPath(); g.arc(c.x,c.y-28,38,0,7); g.fill(); g.stroke(); g.restore(); }
   const nm=NM(c.id); g.font='700 13px "Trebuchet MS",sans-serif'; g.textAlign='center'; const tw=Math.max(40,g.measureText(nm).width+12);
   g.fillStyle='rgba(0,0,0,0.55)'; rr(g,c.x-tw/2,c.y+6,tw,18,8); g.fill(); g.fillStyle=c.team?(c.isP?'#ffe066':shade(tc,0.45)):(c.isP?'#ffe066':'#fff'); g.fillText(nm,c.x,c.y+19);
   const bw=40, hy=c.y-80; g.fillStyle='rgba(0,0,0,0.6)'; g.fillRect(c.x-bw/2-1,hy-1,bw+2,6); g.fillStyle=c.hp>50?'#4ade80':c.hp>25?'#ffd23f':'#ff5050'; g.fillRect(c.x-bw/2,hy,bw*Math.min(1,Math.max(0,c.hp)/HPMAX),4);
   if(c.shield>0){ g.fillStyle='#4ab8ff'; g.fillRect(c.x-bw/2,hy-4,bw*c.shield/50,2.5); }
  });
  S.fx2.forEach(f=>{ const k=f.t/0.4; g.save(); g.globalAlpha=1-k; g.strokeStyle=f.col; g.lineWidth=8*(1-k)+2; glow(g,f.col,18); g.beginPath(); g.arc(f.x,f.y,f.r*(0.3+0.7*k),0,7); g.stroke(); g.globalAlpha=(1-k)*0.18; g.fillStyle=f.col; g.fill(); noGlow(g); g.restore(); });
  if(S.zone){ const z=S.zone; g.save(); g.beginPath(); g.rect(-3000,-3000,M.W+6000,M.H+6000); g.arc(z.cx,z.cy,Math.max(1,z.r),0,7); g.fillStyle='rgba(120,20,110,'+(0.30+0.05*Math.sin(t*3))+')'; g.fill('evenodd');
   glow(g,'#ff3cbe',22); g.strokeStyle='rgba(255,70,200,0.95)'; g.lineWidth=7; g.beginPath(); g.arc(z.cx,z.cy,Math.max(1,z.r),0,7); g.stroke(); noGlow(g);
   if(z.state==='wait'&&z.phase<z.radii.length-1){ g.setLineDash([20,16]); g.strokeStyle='rgba(255,255,255,0.55)'; g.lineWidth=3; g.beginPath(); g.arc(z.cx,z.cy,z.radii[z.phase+1],0,7); g.stroke(); g.setLineDash([]); }
   else if(z.state==='shrink'){ g.setLineDash([20,16]); g.strokeStyle='rgba(255,255,255,0.55)'; g.lineWidth=3; g.beginPath(); g.arc(z.cx,z.cy,z.to,0,7); g.stroke(); g.setLineDash([]); } g.restore(); }
  S.floaters.forEach(f=>{ g.globalAlpha=Math.max(0,1-f.t/1.6); g.font='800 20px "Trebuchet MS",sans-serif'; g.textAlign='center'; g.lineWidth=4; g.strokeStyle='rgba(0,0,0,0.7)'; g.strokeText(f.text,f.x,f.y-f.t*40); g.fillStyle=f.col; g.fillText(f.text,f.x,f.y-f.t*40); g.globalAlpha=1; });
  g.restore();
  const vg=g.createRadialGradient(VW/2,VH/2,Math.min(VW,VH)*0.35,VW/2,VH/2,Math.max(VW,VH)*0.75); vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(0,0,0,0.5)'); g.fillStyle=vg; g.fillRect(0,0,VW,VH);
  drawWeather(g,dt);
  if(S.zone&&P.alive&&Math.hypot(P.x-S.zone.cx,P.y-S.zone.cy)>S.zone.r){ g.fillStyle='rgba(200,30,160,'+(0.12+0.08*Math.sin(t*6))+')'; g.fillRect(0,0,VW,VH);
   const ang=Math.atan2(S.zone.cy-P.y,S.zone.cx-P.x), ex=VW/2+Math.cos(ang)*Math.min(VW,VH)*0.32, ey=VH/2+Math.sin(ang)*Math.min(VW,VH)*0.32; g.save(); g.translate(ex,ey); g.rotate(ang); g.fillStyle='#ff5ad8'; glow(g,'#ff5ad8',14); g.beginPath(); g.moveTo(24,0); g.lineTo(-12,-16); g.lineTo(-4,0); g.lineTo(-12,16); g.closePath(); g.fill(); g.restore(); }
  if(P.flash>0){ g.fillStyle='rgba(255,0,0,'+(P.flash*0.9)+')'; g.fillRect(0,0,VW,VH); }
 }
 // ---------- HUD ----------
 const mmss=s=>{ s=Math.max(0,Math.ceil(s)); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); };
 function frame(dt){ if(!S||S.phase!=='play') return; hudT-=dt; if(hudT>0) return; hudT=0.1; const P=S.P;
  $('#ahHpFill').style.width=Math.max(0,P.hp)+'%'; $('#ahShFill').style.width=(P.shield/50*100)+'%'; $('#ahHpTxt').textContent=Math.ceil(Math.max(0,P.hp))+' HP'+(P.shield>0?' · skjold '+Math.ceil(P.shield):'');
  const fx=[]; if(P.speedUntil>S.t) fx.push('<i style="background:#ffd23f">FART</i>'); if(P.powerUntil>S.t) fx.push('<i style="background:#ff5ad8">KRAFT</i>'); if(P.spawnProt>S.t) fx.push('<i style="background:#4ab8ff">BESKYTTET</i>'); $('#ahFx').innerHTML=fx.join('');
  let top='';
  if(S.mode==='br'){ const z=S.zone, al=S.chars.filter(c=>c.alive).length; const zt=z.sd||z.r<1?'Ringen lukkes!':z.phase>=z.radii.length-1?'Siste sone · lukkes om '+mmss(Math.min(z.until,99)):z.state==='wait'?'Sonen krymper om '+mmss(z.until):'Sonen krymper!'; top='<b>'+al+'</b> igjen <span class="sep">·</span> ⚔ <b>'+P.kills+'</b> <span class="sep">·</span> <span class="'+(z.state==='shrink'||z.until<=10?'warn':'')+'">'+zt+'</span>'; }
  else { const s=S.score; top='<span class="tb">BLÅ <b>'+s.blue+'</b></span><span class="tt">'+mmss(S.endAt)+'</span><span class="tr"><b>'+s.red+'</b> RØD</span><span class="zch">'+S.zones.map(z=>'<i style="background:'+(z.own?TEAMC[z.own]:'rgba(255,255,255,.25)')+'">'+z.k+'</i>').join('')+'</span>'; }
  $('#ahTop').innerHTML=top;
  const room=roomAt(S.M,P.x,P.y); $('#hudObj').textContent=!P.alive?(S.mode==='team'?'Slått ut – tilbake om '+Math.ceil(P.respawnLeft!=null&&isClient()?P.respawnLeft:Math.max(0,P.respawnAt-S.t))+' s':'Ute (nr '+P.place+') – ser på kampen'):(room?room.name:'Korridor')+(S.mode==='team'?' · mål '+TEAM_TARGET+' poeng':'');
  const a=$('#btnAtk'); a.classList.toggle('ready',P.alive&&P.atkCd<=0); a.querySelector('.cd').textContent=P.atkCd>0.05?P.atkCd.toFixed(1):'';
  $('#ahFeed').innerHTML=S.feed.filter(f=>S.t-f.t<5).slice(-3).map(f=>'<div style="border-color:'+f.col+'">'+escH(f.txt)+'</div>').join('');
  drawMinimap();
 }
 function buildMinimap(){ const M=S.M, c=document.createElement('canvas'); c.width=M.W/12; c.height=M.H/12; const g=c.getContext('2d'); g.scale(1/12,1/12); g.fillStyle='rgba(180,220,255,0.35)'; M.links.forEach(l=>l.rects.forEach(r=>g.fillRect(r.x,r.y,r.w,r.h))); g.fillStyle='rgba(200,230,255,0.55)'; M.rooms.forEach(r=>g.fillRect(r.x,r.y,r.w,r.h)); mmBase=c; const mm=$('#minimap'); mm.width=c.width; mm.height=c.height; }
 function drawMinimap(){ const mm=$('#minimap'), g=mm.getContext('2d'), P=S.P; g.clearRect(0,0,mm.width,mm.height); if(!mmBase) return; g.drawImage(mmBase,0,0);
  const dot=(x,y,c,r)=>{ g.fillStyle=c; g.beginPath(); g.arc(x/12,y/12,r,0,7); g.fill(); };
  S.pickups.forEach(p=>{ if(p.on) dot(p.x,p.y,PK[p.type].col,1.8); });
  if(S.zones) S.zones.forEach(z=>{ g.strokeStyle=z.own?TEAMC[z.own]:'#fff'; g.lineWidth=1.5; g.beginPath(); g.arc(z.x/12,z.y/12,z.r/12,0,7); g.stroke(); g.fillStyle='#fff'; g.font='700 8px sans-serif'; g.textAlign='center'; g.fillText(z.k,z.x/12,z.y/12+3); });
  if(S.zone){ const z=S.zone; g.save(); g.beginPath(); g.rect(0,0,mm.width,mm.height); g.arc(z.cx/12,z.cy/12,z.r/12,0,7); g.fillStyle='rgba(160,30,140,0.35)'; g.fill('evenodd'); g.strokeStyle='#ff5ad8'; g.lineWidth=1.5; g.beginPath(); g.arc(z.cx/12,z.cy/12,z.r/12,0,7); g.stroke(); g.restore(); }
  if(S.mode==='team') S.chars.forEach(c=>{ if(c.alive&&c.team===P.team&&c!==P) dot(c.x,c.y,TEAMC[c.team],2.4); });
  if(P.alive){ dot(P.x,P.y,'#fff',3.6); dot(P.x,P.y,P.team?TEAMC[P.team]:P.d.coat,2.4); } }
 // ---------- SLUTT ----------
 function showEnd(res){
  const P=S.P, p=Profile.p, L0=Profile.level(); p.games++; const T=p.tot; const me=res.places.find(x=>x[0]===P.id)||[P.id,8,0,0];
  const lines=[]; let xp=0,coins=0; const add=(x,c,why)=>{ xp+=x; coins+=c; lines.push('<div class="rw"><span>'+why+'</span><b>+'+x+' XP'+(c?' · +'+c+' mynter':'')+'</b></div>'); };
  let won,title,reason,reveal; const kills=me[2]||0;
  if(res.mode==='br'){ const place=me[1]||8; won=place===1; title=won?'#1 SEIER!':'NR '+place+' AV 8'; reason=won?'Du er siste agent igjen – Battle Royale vunnet!':'Du ble slått ut og endte på plass '+place+'.';
   const top=[...res.places].sort((a,b)=>a[1]-b[1]).slice(0,3); reveal='Topp 3: '+top.map((x,i)=>['🥇','🥈','🥉'][i]+' <b>'+escH(NM(x[0]))+'</b> ('+x[2]+' ⚔)').join(' · ');
   add(40+(8-place)*12,10+(8-place)*5,'Plassering #'+place); if(kills) add(kills*20,kills*6,'Eliminasjoner ('+kills+')'); if(won) add(100,40,'Seier'); }
  else { const myT=P.team; won=res.winner===myT; title=won?'SEIER!':res.winner==='draw'?'UAVGJORT':'TAP'; reason=TEAMN.blue+' '+res.score[0]+' – '+res.score[1]+' '+TEAMN.red;
   const mvp=[...res.places].sort((a,b)=>(b[2]*2+(b[3]||0))-(a[2]*2+(a[3]||0)))[0]; reveal='Du var på <b style="color:'+TEAMC[myT]+'">'+TEAMN[myT]+'</b> · Kampens spiller: <b>'+escH(NM(mvp[0]))+'</b>';
   add(won?120:50,won?40:15,won?'Lagseier':'Innsats'); if(kills) add(kills*20,kills*6,'Eliminasjoner ('+kills+')'); const caps=me[3]||0; if(caps) add(caps*10,caps*4,'Soner tatt ('+caps+')'); }
  if(Profile.dailyCity()===S.city&&!p.daily[Profile.today()]){ p.daily[Profile.today()]=1; T.dailies++; add(100,40,'Dagens oppdrag ('+S.C.name+')'); }
  if(won){ p.wins++; T.wins++; } p.xp+=xp; p.coins+=coins; const L1=Profile.level(); const un=Profile.checkUnlocks(); Profile.save();
  const e=$('#end'); e.hidden=false; e.className='screen end '+(won?'won':'lost'); e.querySelector('.etitle').textContent=title; e.querySelector('.ereason').textContent=reason; e.querySelector('.ereveal').innerHTML=reveal;
  e.querySelector('.erewards').innerHTML=lines.join('')+(L1>L0?'<div class="lvlup">NIVÅ OPP! Du er nå nivå '+L1+' – '+Profile.rank(L1)+'</div>':'')+(un.titles.length?'<div class="unl">Ny tittel: «'+un.titles.map(t=>t.name).join('», «')+'»</div>':'')+(un.items.length?'<div class="unl">Nytt i garderoben: '+un.items.map(x=>x.it.name).join(', ')+'</div>':'');
  const x0=Profile.lvlXp(L1), x1=Profile.lvlXp(L1+1); e.querySelector('.exp i').style.width=Math.round((p.xp-x0)/(x1-x0)*100)+'%'; e.querySelector('.exptxt').textContent='Nivå '+L1+' · '+Profile.rank(L1)+' · '+p.coins+' mynter';
  e.querySelector('.enext').textContent=won?'Neste mål: vinn på et nytt bybrett!':'Prøv igjen – plukk opp skjold og hold deg i sonen!';
  const wb=$('#eWardrobe'); wb.textContent=un.items.length?'ÅPNE GARDEROBE':'GARDEROBE'; wb.classList.toggle('glow',un.items.length>0);
  $('#hud').hidden=true; $('#eLobby').hidden=true; ['#eAgain','#eNext'].forEach(q=>$(q).hidden=false); if(S.net) NET.onEndShown();
  if(won) SFX.win(); else SFX.fail();
 }
 function startSolo(sel){ return start({gm:sel.gm,city:sel.city,humans:[{pid:'me',name:playerName(sel.charId),charId:sel.charId,cfg:Profile.equipCfg(),me:true}],net:null}); }
 window.addEventListener('load',()=>{ const b=$('#btnAtk'); if(!b) return; b.querySelector('.ic').innerHTML='<svg viewBox="0 0 24 24" width="30" height="30"><circle cx="12" cy="12" r="4" fill="currentColor"/><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="11" fill="none" stroke="currentColor" stroke-width="1.2" opacity=".6"/></svg>';
  b.addEventListener('pointerdown',e=>{ e.preventDefault(); e.stopPropagation(); atk(); }); });
 return {MODES,start,startSolo,sendStarts,loop,update,snap,hostAction,clientStart,onMsg,atk,attack,showEnd,TEAMC,get HPMAX(){return HPMAX;}};
})();
