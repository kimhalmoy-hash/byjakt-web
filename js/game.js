// Shadow Cities – spillogikk, KI og tegnesløyfe
'use strict';
let lastLoopAt=0, S=null, cv, ctx, fogCv, fogCtx, DPR=1, VW=0, VH=0, ZOOM=1, mapImg=null, lastT=0;
const keys={}, joy={x:0,y:0};
const SPEED=245, BOT_SPEED=205, KILL_R=95, USE_R=85, REPORT_R=120;

function resize(){
 DPR=Math.min(2,window.devicePixelRatio||1); VW=window.innerWidth; VH=window.innerHeight;
 cv.width=Math.round(VW*DPR); cv.height=Math.round(VH*DPR); cv.style.width=VW+'px'; cv.style.height=VH+'px';
 fogCv.width=Math.ceil(VW/2); fogCv.height=Math.ceil(VH/2);
 ZOOM=clamp(Math.min(VW,VH)/520,0.66,1.5);
}
function initEngine(){
 cv=document.getElementById('game'); ctx=cv.getContext('2d'); fogCv=document.createElement('canvas'); fogCtx=fogCv.getContext('2d');
 resize(); window.addEventListener('resize',resize);
 window.addEventListener('keydown',e=>{ keys[e.code]=true; if(S&&S.phase==='play'&&!UI.modalOpen()) handleKey(e.code); if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)&&S&&S.phase==='play') e.preventDefault(); });
 window.addEventListener('keyup',e=>{ keys[e.code]=false; });
 requestAnimationFrame(loop);
 setInterval(()=>{ if(S&&S.net&&S.net.host&&S.phase==='play'&&performance.now()-lastLoopAt>250) (S.mode?ARENA.update:update)(0.05); },50);
}
function handleKey(code){
 if(S.mode){ if(['KeyE','Space','Enter','KeyF','KeyQ'].includes(code)) ARENA.atk(); return; }
 if(code==='KeyE'||code==='Space'||code==='Enter') playerUse();
 else if(code==='KeyR'){ if(S.ui.primary&&S.ui.primary.kind==='report') playerUse(); }
 else if(code==='KeyF') playerKill();
 else if(code==='KeyQ') playerAbility();
 else if(code==='KeyX') UI.toggleSabMenu();
}

// ---------- KAMPOPPSETT ----------
function botCfg(){ return {outfit:pick(['classic','classic','classic','classic','classic','detective','neon','tux','leather']),hat:pick(['none','none','none','none','fedora','cap','beret','deer','top']),acc:pick(['none','none','none','none','none','shades','monocle','phones','scarf','chain']),pet:Math.random()<0.22?pick(['cat','pigeon','owl','puppy','drone']):'none'}; }
function mkChar(M,id,isP,role,cfg){ return {id,d:CH[id],isP,hum:isP,nm:null,role,team:ROLES[role].team,x:0,y:0,face:1,dir:{x:1,y:0},moving:false,phase:0,alive:true,ghost:false,ejected:false,
  room:M.button.room,path:[],dest:null,work:0,workSt:null,wait:rnd(0,1.5),tasks:[],done:0,kcd:25,acd:6,disg:null,disgUntil:0,protUntil:0,
  hist:[],trail:[],log:[],sus:{},witnessed:[],reportIn:0,reportBody:null,assigned:null,assignWait:0,speed:BOT_SPEED*rnd(0.93,1.07),stepAcc:0,fs:1,mvA:0,petS:null,cfg:cfg||botCfg()}; }
function makeState(M,chars,pl,opts){
 chars.forEach((c,i)=>{ const a=i/chars.length*6.28; c.x=M.button.x+Math.cos(a)*115; c.y=M.button.y+Math.sin(a)*80+20; c.face=Math.cos(a)<0?-1:1; c.fs=c.face; if(!c.hum) c.kcd=rnd(32,42); else { c.kcd=opts.humans?15:12; c.acd=4; } });
 chars.forEach(c=>{ if(c.team==='agent'&&!c.tasks.length) c.tasks=shuffle(S_M_ST(M)).slice(0,5); });
 const total=chars.filter(c=>c.team==='agent').length*5;
 return {M,city:opts.city,C:M.C,opts,chars,P:pl,bodies:[],t:0,phase:'play',sab:null,sabCd:28,pScd:10,tasksTotal:total,tasksDone:0,buttonUses:1,net:opts.net||null,
  cam:{x:pl.x,y:pl.y},floaters:[],fx:{radarUntil:0,sporUntil:0},senseT:0,histT:0,trailT:0,ui:{},meetingCount:0,lastBodyT:-99,
  stats:{tasks:0,kills:0,correctVotes:0,abilities:0,fixes:0},weather:initWeather(M.C.weather),shake:0,started:performance.now(),tut:{step:0,firstTask:false},flashUntil:0};
}
const S_M_ST=M=>M.stations.map(s=>s.i);
function startMatch(opts){
 const M=buildMap(opts.city); mapImg=prerenderMap(M);
 let chars, pl;
 if(!opts.humans){
  const others=shuffle(CHARS.map(c=>c.id).filter(id=>id!==opts.charId)).slice(0,7);
  const pSab=ROLES[opts.role].team==='sab';
  const sabRoles = pSab ? [opts.role==='muldvarp'?'kameleont':'muldvarp'] : shuffle(['muldvarp','kameleont']);
  const agentRoles = shuffle(['detektiv','ingenior','hacker','livvakt','agent','agent','agent'].filter((r,i,a)=>!(r===opts.role&&a.indexOf(r)===i)));
  chars=[mkChar(M,opts.charId,true,opts.role,Profile.equipCfg())];
  others.forEach((id,i)=>{ const role = i<sabRoles.length ? sabRoles[i] : agentRoles.pop()||'agent'; chars.push(mkChar(M,id,false,role)); });
  pl=chars[0]; pl.nm=(typeof playerName==='function')?playerName(opts.charId):null;
 } else {
  // online (vert): ekte spillere + KI-fyll opp til 8
  const used=new Set(), H=opts.humans.map(h=>{ let id=h.charId; if(!CH[id]||used.has(id)) id=CHARS.map(c=>c.id).find(x=>!used.has(x)); used.add(id); return Object.assign({},h,{id}); });
  const bots=shuffle(CHARS.map(c=>c.id).filter(id=>!used.has(id))).slice(0,Math.max(0,8-H.length));
  const F=opts.forceRoles||{}; const forced=H.map(h=>F[h.pid]&&ROLES[F[h.pid]]?F[h.pid]:null);
  let sabNeed=2-forced.filter(r=>r&&ROLES[r].team==='sab').length;
  const sabPool=shuffle(['muldvarp','kameleont'].filter(r=>!forced.includes(r))), agPool=shuffle(['detektiv','ingenior','hacker','livvakt'].filter(r=>!forced.includes(r)));
  const n=H.length+bots.length, free=n-forced.filter(Boolean).length; const pool=[];
  for(let i=0;i<Math.max(0,sabNeed)&&pool.length<free;i++) pool.push(sabPool[i]||'muldvarp');
  while(pool.length<free) pool.push(agPool.length?agPool.pop():'agent');
  shuffle(pool);
  chars=[]; H.forEach((h,i)=>{ const c=mkChar(M,h.id,!!h.me,forced[i]||pool.pop(),h.cfg); c.hum=true; c.remote=!h.me; c.nm=h.name; c.pid=h.pid; c.posSeq=0; c.btn=1; chars.push(c); if(h.me) pl=c; });
  bots.forEach(id=>chars.push(mkChar(M,id,false,pool.pop()||'agent')));
 }
 S=makeState(M,chars,pl,opts);
 SFX.ambient(opts.city);
 UI.onMatchStart();
 return S;
}
function initWeather(kind){ const a=[]; const n={rain:170,fog:14,motes:60,steam:18}[kind]||0; for(let i=0;i<n;i++) a.push({x:Math.random(),y:Math.random(),s:rnd(0.5,1.5),p:Math.random()*6}); if(kind==='fog') for(let i=0;i<70;i++) a.push({x:Math.random(),y:Math.random(),s:rnd(0.5,1),p:0,drizzle:1}); return a; }
const look=c=> c.disg && S.t<c.disgUntil ? c.disg : c.id;
const petOf=c=>(c.alive&&c.cfg&&c.cfg.pet&&c.cfg.pet!=='none'&&!(c.disg&&S.t<c.disgUntil))?c.cfg.pet:null;
const alive=()=>S.chars.filter(c=>c.alive);
const isSab=c=>c.team==='sab';
const roomName=(x,y)=>{ const r=roomAt(S.M,x,y); return r?r.name:'korridoren'; };
const roomIdAt=(x,y)=>{ const r=roomAt(S.M,x,y); return r?r.id:null; };
const RN=id=>S.M.R[id]?S.M.R[id].name:'korridoren';

// ---------- OPPDATERING ----------
function loop(ts){
 const dt=Math.min(0.05,(ts-(lastT||ts))/1000); lastT=ts;
 if(S&&S.mode){ lastLoopAt=performance.now(); ARENA.loop(dt); UI.frame(dt); }
 else if(S){ lastLoopAt=performance.now(); const n=window.__speed||1; const cl=S.net&&!S.net.host; for(let i=0;i<n;i++) if(S.phase==='play') (cl?NET.clientUpdate(dt):update(dt)); render(dt); UI.frame(dt); }
 requestAnimationFrame(loop);
}
function update(dt){
 S.t+=dt; const P=S.P;
 updatePlayer(dt);
 for(const c of S.chars){ c.kcd=Math.max(0,c.kcd-dt); c.acd=Math.max(0,c.acd-dt); if(!c.hum) updateBot(c,dt); else if(c.remote) NET.remoteUpdate(c,dt); }
 S.pScd=Math.max(0,S.pScd-dt); S.sabCd=Math.max(0,S.sabCd-dt);
 S.senseT-=dt; if(S.senseT<=0){ S.senseT=0.25; sense(); }
 S.histT-=dt; if(S.histT<=0){ S.histT=0.5; for(const c of S.chars){ c.hist.push({t:S.t,room:roomIdAt(c.x,c.y),x:c.x,y:c.y,work:!!c.workSt}); if(c.hist.length>120) c.hist.shift(); } }
 S.trailT-=dt; if(S.trailT<=0){ S.trailT=0.3; for(const c of S.chars){ if(c.alive&&c.moving){ c.trail.push({x:c.x,y:c.y,t:S.t,col:CH[look(c)].coat}); } c.trail=c.trail.filter(p=>S.t-p.t<14); } }
 updateSab(dt);
 for(const f of S.floaters) f.t+=dt; S.floaters=S.floaters.filter(f=>f.t<1.6);
 computeUI();
 if(S.phase==='play') checkWin();
}
function inputVec(){ let x=0,y=0; if(keys.KeyA||keys.ArrowLeft) x-=1; if(keys.KeyD||keys.ArrowRight) x+=1; if(keys.KeyW||keys.ArrowUp) y-=1; if(keys.KeyS||keys.ArrowDown) y+=1;
 x+=joy.x; y+=joy.y; const l=Math.hypot(x,y); if(l>1){x/=l;y/=l;} return {x,y,l:Math.min(1,l)}; }
function updatePlayer(dt){
 const P=S.P; if(UI.modalOpen()&&!UI.taskAllowsMove()){ P.moving=false; return; }
 const v=inputVec(); P.moving=v.l>0.08;
 if(P.moving){ const sp=(P.ghost?300:SPEED)*dt; const nx=P.x+v.x*sp, ny=P.y+v.y*sp;
  if(P.ghost){ P.x=clamp(nx,20,S.M.W-20); P.y=clamp(ny,20,S.M.H-20); }
  else { if(walkable(S.M,nx,P.y,14)) P.x=nx; if(walkable(S.M,P.x,ny,14)) P.y=ny; }
  if(Math.abs(v.x)>0.1) P.face=v.x<0?-1:1; P.dir={x:v.x/(v.l||1),y:v.y/(v.l||1)}; P.phase+=dt*11;
  P.stepAcc+=dt; if(P.stepAcc>0.3&&!P.ghost){ P.stepAcc=0; SFX.step(); } }
}
function goTo(c,roomId,x,y,kind,extra){
 const r=roomAt(S.M,c.x,c.y); if(r) c.room=r.id;
 const p=findPath(S.M,c.room,roomId); if(!p){ c.wait=1.2; c.dest=null; return false; }
 c.path=[...p.map(q=>({x:q[0],y:q[1]})),{x,y}]; c.dest=Object.assign({room:roomId,kind,x,y},extra||{}); c.workSt=null; return true;
}
function moveAlong(c,dt){
 const t=c.path[0]; const dx=t.x-c.x, dy=t.y-c.y, d=Math.hypot(dx,dy), sp=c.speed*dt*(c.ghost?1.2:1);
 if(d<=sp){ c.x=t.x; c.y=t.y; c.path.shift(); if(!c.path.length) arrive(c); }
 else { c.x+=dx/d*sp; c.y+=dy/d*sp; if(Math.abs(dx)>2) c.face=dx<0?-1:1; c.dir={x:dx/d,y:dy/d}; }
 c.moving=true; c.phase+=dt*10.5;
}
function arrive(c){
 const d=c.dest; c.moving=false; if(!d) return; c.room=d.room;
 if(d.kind==='task'){ c.workSt={task:d.st}; c.work=rnd(6,9); }
 else if(d.kind==='fake'){ c.workSt={fake:1}; c.work=rnd(3,6); }
 else if(d.kind==='fix'){ if(S.sab&&c.assigned===d.key){ c.workSt={fix:d.key}; c.work=c.role==='ingenior'?1.6:3.2; } }
 else if(d.kind==='tunnel'){ useTunnel(c,d.tun,d.end); c.wait=0.6; }
 else if(d.kind==='button'){ if(S.buttonUses>0||true){ startMeeting(c,null); } }
 else c.wait=rnd(0.6,2.6);
 c.dest=null;
}
function updateBot(c,dt){
 if(!c.alive&&!c.ghost) return;
 if(c.reportIn>0&&c.alive){ c.reportIn-=dt; if(c.reportIn<=0){ if(c.reportBody&&!c.reportBody.reported) return startMeeting(c,c.reportBody); if(c.wantButton) { c.wantButton=false; return startMeeting(c,null);} } }
 if(c.assigned&&c.alive){ c.assignWait-=dt; if(c.assignWait<=0&&(!c.dest||c.dest.kind!=='fix')&&(!c.workSt||!c.workSt.fix)&&roomAt(S.M,c.x,c.y)){ const pt=fixPoint(c.assigned); if(pt) goTo(c,pt.room,pt.x,pt.y,'fix',{key:c.assigned}); } }
 if(c.alive&&isSab(c)) sabBrain(c,dt);
 if(c.path.length){ moveAlong(c,dt); return; }
 c.moving=false;
 if(c.wait>0){ c.wait-=dt; return; }
 if(c.workSt){ c.work-=dt; if(c.work<=0) finishWork(c); return; }
 decide(c);
}
function decide(c){
 const M=S.M;
 if(c.team==='agent'&&c.tasks.length&&Math.random()<0.6){ const st=M.stations[pick(c.tasks)]; goTo(c,st.room,st.x+rnd(-8,8),st.y+18,'task',{st:st.i}); return; }
 if(isSab(c)&&c.alive&&Math.random()<0.55){ const st=pick(M.stations); goTo(c,st.room,st.x,st.y+18,'fake'); return; }
 const r=pick(M.rooms); goTo(c,r.id,rnd(r.x+40,r.x+r.w-40),rnd(r.y+50,r.y+r.h-40),'wander');
}
function finishWork(c){
 const w=c.workSt; c.workSt=null;
 if(w.task!=null){ const k=c.tasks.indexOf(w.task); if(k>=0){ c.tasks.splice(k,1); c.done++; S.tasksDone++; } }
 if(w.fix){ applyFix(w.fix,c); }
 c.wait=rnd(0.3,1.5);
}
function sabBrain(c,dt){
 if(window.__bjCalmBots) return;
 c.think=(c.think||0)-dt; if(c.think>0) return; c.think=0.3;
 const partnerPlayer=isSab(S.P);
 // sabotasje
 if(!S.sab&&S.sabCd<=0&&Math.random()<(partnerPlayer?0.02:0.06)){ startSab(pick(['blackout','lockdown','alarm','jam']),c); }
 if(c.kcd>0||S.t-S.lastBodyT<28) return;
 const victims=S.chars.filter(o=>o.alive&&o.team==='agent');
 for(const v of victims){ const d=dist(c,v); if(d<KILL_R && los(S.M,c,v)){ if(witnessesOf(c,v).length===0){ doKill(c,v); return; } } }
 // jakt: finn en ensom agent i synsvidde
 if(c.dest&&c.dest.kind==='hunt') return;
 for(const v of shuffle(victims.slice())){ const d=dist(c,v); if(d<480&&los(S.M,c,v)&&witnessesOf(c,v).length===0&&Math.random()<0.3){ c.path=[{x:v.x,y:v.y}]; c.dest={kind:'hunt',room:roomIdAt(v.x,v.y)||c.room,x:v.x,y:v.y}; c.workSt=null; return; } }
}
function witnessesOf(k,v){ return S.chars.filter(o=>o.alive&&o!==k&&o!==v&&!isSab(o)&&dist(o,k)<340&&los(S.M,o,k)); }
function doKill(k,v){
 if(v.protUntil>S.t){ k.kcd=10; floater(v.x,v.y-60,'Blokkert av livvakten!','#7fd3ff'); SFX.fail(); if(v.protBy&&!v.protBy.hum){ v.protBy.sus[look(k)]=(v.protBy.sus[look(k)]||0)+90; v.protBy.wantButton=true; v.protBy.reportIn=1; } if(v.isP||k.isP) UI.hint('Livvakten blokkerte angrepet!','warn'); return false; }
 const app=look(k);
 v.alive=false; v.ghost=true; v.path=[]; v.workSt=null; v.assigned=null;
 const b={id:v.id,look:v.id,x:v.x,y:v.y,killer:k.id,app,t:S.t,room:roomIdAt(v.x,v.y),reported:false,cfg:v.cfg};
 S.bodies.push(b); S.lastBodyT=S.t;
 k.x=v.x+ (k.x<v.x?-18:18); k.y=v.y; k.kcd = k.hum ? 22 : rnd(45,56); k.path=[]; k.dest=null;
 if(k===S.P) S.stats.kills++; if(k.remote&&S.net) NET.sendPos(k);
 // vitner
 for(const o of S.chars){ if(o.hum||!o.alive||o===k||isSab(o)) continue; if(dist(o,k)<360&&los(S.M,o,k)){ o.sus[app]=150; o.witnessed.push({k:app,v:v.id,room:b.room}); o.reportBody=b; o.reportIn=rnd(0.7,1.6); } }
 SFX.takedown();
 const seen = canSee(k)||canSee(v)||v.isP;
 if(v.isP){ UI.playerDowned(CH[app]); } else if(v.remote&&S.net) NET.toChar(v,{k:'downed',app});
 else if(seen&&k!==S.P) UI.hint(NM(app)+' slo ut '+NM(v.id)+'! Rapporter!','warn');
 if(seen) S.shake=0.35;
 // flukt via tunnel
 if(!k.hum){ const r=roomIdAt(k.x,k.y); const t=S.M.tunnels.find(t=>t.a.room===r||t.b.room===r); if(t&&Math.random()<0.75){ const end=t.a.room===r?'a':'b'; const p=t[end]; c_goDirect(k,p,'tunnel',{tun:t,end}); } }
 checkWin(); return true;
}
function c_goDirect(c,p,kind,extra){ c.path=[{x:p.x,y:p.y}]; c.dest=Object.assign({room:p.room,kind,x:p.x,y:p.y},extra); c.workSt=null; }
function useTunnel(c,t,end){
 const from=t[end], to=t[end==='a'?'b':'a'];
 // vitner ved inngang og utgang
 for(const o of S.chars){ if(o.hum||!o.alive||o===c||isSab(o)) continue; if((dist(o,from)<340&&los(S.M,o,from))||(dist(o,to)<340&&los(S.M,o,to))){ o.sus[look(c)]=(o.sus[look(c)]||0)+110; o.log.push({id:look(c),room:from.room,t:S.t,tunnel:true}); if(Math.random()<0.6){ o.wantButton=true; o.reportIn=rnd(1.2,2.5);} } }
 c.x=to.x; c.y=to.y+6; c.room=to.room; c.path=[]; if(c.isP){ SFX.whoosh(); S.cam.x=c.x; S.cam.y=c.y; UI.fade(); } else if(c.remote&&S.net) NET.sendPos(c);
}
function sense(){
 for(const c of S.chars){ if(c.hum||!c.alive) continue;
  for(const o of S.chars){ if(o===c||!o.alive) continue; if(dist(c,o)<360&&los(S.M,c,o)){ c.log.push({id:look(o),room:roomIdAt(o.x,o.y),t:S.t}); } }
  if(c.log.length>200) c.log.splice(0,c.log.length-200);
  if(!isSab(c)&&c.reportIn<=0) for(const b of S.bodies){ if(!b.reported&&dist(c,b)<300&&los(S.M,c,b)){ c.reportBody=b; c.reportIn=rnd(0.5,1.1); break; } }
  if(isSab(c)&&c.reportIn<=0&&Math.random()<0.01) for(const b of S.bodies){ if(!b.reported&&dist(c,b)<200){ c.reportBody=b; c.reportIn=rnd(1.5,3); } }
 }
}

// ---------- SABOTASJE ----------
function fixPoint(key){ const s=S.M.sab; if(key==='power') return s.power; if(key==='comms') return s.comms; if(key==='alarm0') return s.alarm[0]; if(key==='alarm1') return s.alarm[1]; return null; }
function sabFixKeys(){ if(!S.sab) return []; const t=S.sab.type; if(t==='blackout') return ['power']; if(t==='jam') return ['comms']; if(t==='alarm') return S.sab.panels.map((p,i)=>p.done?null:'alarm'+i).filter(Boolean); return []; }
function startSab(type,by){
 if(S.sab||S.phase!=='play') return false;
 const s={type,t0:S.t,by:by.id};
 if(type==='blackout') s.until=S.t+45;
 else if(type==='jam') s.until=S.t+40;
 else if(type==='alarm'){ s.until=S.t+45; s.panels=[{done:false},{done:false}]; }
 else if(type==='lockdown'){ s.until=S.t+14; const cand=shuffle(S.M.links.filter(l=>!l.rects.some(r=>S.P.x>r.x-20&&S.P.x<r.x+r.w+20&&S.P.y>r.y-20&&S.P.y<r.y+r.h+20&&!roomAt(S.M,S.P.x,S.P.y)))); s.links=cand.slice(0,3); s.links.forEach(l=>l.blocked=true); }
 S.sab=s; S.sabCd=40; if(by===S.P){ S.pScd=32; S.stats.abilities++; }
 // tildel KI-fiksere
 const keysToFix = type==='alarm'?['alarm0','alarm1']:type==='lockdown'?[]:[type==='blackout'?'power':'comms'];
 const helpers=S.chars.filter(c=>!c.hum&&c.alive&&c.team==='agent');
 keysToFix.forEach((k,i)=>{ const pt=fixPoint(k); const cand=helpers.filter(h=>!h.assigned).sort((a,b)=>dist(a,pt)-dist(b,pt)); const h=cand.find(h=>h.role==='ingenior')&&type!=='alarm'?cand.find(h=>h.role==='ingenior'):cand[0]; if(h){ h.assigned=k; h.assignWait= isSab(S.P)? rnd(2,5) : rnd(4,9); } });
 SFX.siren(); UI.sabStarted(s);
 return true;
}
function applyFix(key,by){
 const s=S.sab; if(!s) return;
 if(s.type==='alarm'&&key.startsWith('alarm')){ s.panels[+key.slice(5)].done=true; if(by&&by===S.P) floater(by.x,by.y-60,'Panel sikret!','#7dff9a'); if(s.panels.every(p=>p.done)) endSab(true,by); else { UI.sabUpdate(); } }
 else if((s.type==='blackout'&&key==='power')||(s.type==='jam'&&key==='comms')) endSab(true,by);
}
function endSab(fixed,by){
 const s=S.sab; if(!s) return; if(s.links) s.links.forEach(l=>l.blocked=false);
 S.sab=null; S.chars.forEach(c=>{ c.assigned=null; });
 if(fixed&&by&&by===S.P){ S.stats.fixes++; Profile.addPending(10,'Sabotasje fikset'); floater(by.x,by.y-70,'+10 XP','#ffe066'); SFX.chime(); }
 UI.sabEnded(fixed,by);
}
function updateSab(dt){
 const s=S.sab; if(!s) return;
 if(S.t>=s.until){
  if(s.type==='alarm'){ return endGame('sab','Alarmen gikk – byen ble evakuert!'); }
  endSab(false,null);
 }
}

// ---------- SPILLERHANDLINGER ----------
function computeUI(){
 const P=S.P, M=S.M, ui={primary:null,killTarget:null}; S.ui=ui;
 if(P.alive){ let best=null,bd=1e9; for(const b of S.bodies){ if(b.reported) continue; const d=dist(P,b); if(d<REPORT_R&&d<bd&&los(M,P,b)){best=b;bd=d;} } if(best) ui.primary={kind:'report',label:'RAPPORTER',b:best}; }
 if(!ui.primary&&P.alive&&S.sab&&P.team==='agent'){ for(const k of sabFixKeys()){ const pt=fixPoint(k); if(dist(P,pt)<USE_R+10){ ui.primary={kind:'fix',label:'FIKS',key:k}; break; } } }
 if(!ui.primary&&P.team==='agent'){ for(const i of P.tasks){ const st=M.stations[i]; if(dist(P,st)<USE_R){ ui.primary={kind:'task',label:'BRUK',st}; break; } } }
 if(!ui.primary&&P.alive&&(isSab(P)||P.role==='ingenior')){ for(const t of M.tunnels){ if(!isSab(P)&&t.kind!=='shaft') continue; for(const end of ['a','b']){ if(dist(P,t[end])<70){ ui.primary={kind:'tunnel',label:'TUNNEL',t,end}; break; } } if(ui.primary) break; } }
 if(!ui.primary&&P.alive&&dist(P,M.button)<USE_R+10){ ui.primary={kind:'button',label:'KRISEMØTE',disabled:S.buttonUses<=0||(S.sab&&S.sab.type==='alarm')}; }
 if(isSab(P)&&P.alive){ let best=null,bd=1e9; for(const c of S.chars){ if(c===P||!c.alive||isSab(c)) continue; const d=dist(P,c); if(d<KILL_R&&d<bd&&los(M,P,c)){best=c;bd=d;} } ui.killTarget=best; }
 // pilmål
 ui.arrow=null;
 if(P.team==='agent'&&!(S.sab&&S.sab.type==='jam')||(P.team==='agent'&&S.sab&&S.sab.type==='jam'&&false)){ }
 if(P.team==='agent'&&(P.alive||P.ghost)){
  if(S.sab&&P.alive){ const ks=sabFixKeys(); let best=null,bd=1e9; ks.forEach(k=>{ const p=fixPoint(k); const d=dist(P,p); if(d<bd){bd=d;best=p;} }); if(best) ui.arrow={x:best.x,y:best.y,col:'#ff4a4a'}; }
  if(!ui.arrow&&!(S.sab&&S.sab.type==='jam')&&P.tasks.length){ let best=null,bd=1e9; P.tasks.forEach(i=>{ const st=M.stations[i]; const d=dist(P,st); if(d<bd){bd=d;best=st;} }); ui.arrow={x:best.x,y:best.y,col:'#ffd23f'}; }
 }
}
function playerUse(){
 if(S.net&&!S.net.host) return NET.clientUse();
 const P=S.P, p=S.ui.primary; if(!p||S.phase!=='play') return;
 SFX.init();
 if(p.kind==='report'){ startMeeting(P,p.b); }
 else if(p.kind==='task'){ UI.openTask(p.st, ok=>{ if(!ok) return; const k=P.tasks.indexOf(p.st.i); if(k>=0){ P.tasks.splice(k,1); P.done++; S.tasksDone++; S.stats.tasks++; const bonus = Math.random()<0.18; Profile.addPending(15+(bonus?20:0),'Oppdrag'); floater(P.x,P.y-70,bonus?'+35 XP  BONUS!':'+15 XP',bonus?'#ff9cf0':'#ffe066'); if(bonus) SFX.coin(); S.tut.firstTask=true; UI.taskDone(p.st, bonus); checkWin(); } }); }
 else if(p.kind==='fix'){ UI.openFix(p.key, ok=>{ if(ok) applyFix(p.key,P); }); }
 else if(p.kind==='tunnel'){ useTunnel(P,p.t,p.end); }
 else if(p.kind==='button'){ if(p.disabled){ UI.hint(S.buttonUses<=0?'Du har brukt krisemøteknappen.':'Kan ikke kalle møte under alarmen!','warn'); return; } S.buttonUses--; startMeeting(P,null); }
}
function playerKill(){ if(S.net&&!S.net.host) return NET.clientKill(); const P=S.P; if(!isSab(P)||!P.alive||P.kcd>0||!S.ui.killTarget) return; SFX.init(); const ok=doKill(P,S.ui.killTarget); if(ok){ Profile.addPending(40,'Takedown'); floater(P.x,P.y-70,'+40 XP','#ff7a7a'); } }
function playerAbility(){
 if(S.net&&!S.net.host) return NET.clientAbility();
 const P=S.P, R=ROLES[P.role]; if(!R.ab||P.acd>0||!P.alive) return; SFX.init();
 if(P.role==='muldvarp'){ UI.toggleSabMenu(); return; }
 if(P.role==='detektiv'){ S.fx.sporUntil=S.t+R.dur; P.acd=R.cd; SFX.chime(); const b=S.bodies.find(b=>dist(P,b)<260); UI.hint(b? 'Sporene ved '+NM(b.look)+' er '+CH[CH[b.killer]?b.killer:b.app].colorName.toUpperCase()+'! Fargen avslører gjerningspersonen.' : 'Fotspor synlige! Gå til en nedslått agent for et sterkt spor.','good'); if(b) S.clue={col:CH[b.killer].colorName,killer:b.killer}; }
 else if(P.role==='hacker'){ if(S.sab&&S.sab.type==='jam'){ UI.hint('Kameraene er jammet! Fiks dem først.','warn'); return; } S.fx.radarUntil=S.t+R.dur; P.acd=R.cd; SFX.chime(); UI.hint('CCTV-puls: alle figurer vises i 4 sekunder.','good'); }
 else if(P.role==='livvakt'){ let best=null,bd=170; for(const c of S.chars){ if(c===P||!c.alive) continue; const d=dist(P,c); if(d<bd){bd=d;best=c;} } if(!best){ UI.hint('Gå nærmere en medagent for å beskytte.','warn'); return; } best.protUntil=S.t+R.dur; best.protBy=P; P.acd=R.cd; SFX.chime(); UI.hint('Du beskytter '+NM(best.id)+' i 12 sekunder.','good'); }
 else if(P.role==='ingenior'){ if(!S.sab){ UI.hint('Ingen sabotasje å fikse akkurat nå.','info'); return; } P.acd=R.cd; const k=sabFixKeys()[0]; if(S.sab.type==='lockdown') endSab(true,P); else if(k) applyFix(k,P); SFX.chime(); }
 else if(P.role==='kameleont'){ const opts=S.chars.filter(c=>c!==P&&c.alive&&!isSab(c)); if(!opts.length) return; const t=pick(opts); P.disg=t.id; P.disgUntil=S.t+R.dur; P.acd=R.cd; SFX.whoosh(); UI.hint('Du ser ut som '+NM(t.id)+' i 12 sekunder. Vitner vil se '+NM(t.id)+'!','good'); }
 S.stats.abilities++;
}
function playerSab(type){ if(S.net&&!S.net.host) return NET.clientSab(type); const P=S.P; if(!isSab(P)||!P.alive||S.pScd>0||S.sab) return false; SFX.init(); return startSab(type,P); }
function floater(x,y,text,col){ S.floaters.push({x,y,text,col,t:0}); }

// ---------- KRISEMØTE ----------
function histAt(c,t){ let best=null; for(const h of c.hist){ if(h.t<=t+0.3) best=h; } return best||c.hist[0]||{room:c.room}; }
function startMeeting(caller,body){
 if(S.phase!=='play') return;
 S.phase='meeting'; S.meetingCount++; UI.closeModal(); if(S.sab) endSab(false,null);
 const ev = body || [...S.bodies].reverse().find(b=>!b.reported) || null;
 S.bodies.forEach(b=>b.reported=true);
 const m={caller,body,ev,lines:[],votes:{},accuse:{}};
 m.lines=buildDiscussion(m);
 S.meeting=m; SFX.gavel();
 UI.showMeeting(m);
 if(S.net&&S.net.host) NET.meetingStarted(m);
}
function sayPrefix(c){ return Math.random()<0.55? pick(VOICE[c.d.pers].pre)+' ' : ''; }
function buildDiscussion(m){
 const L=[], ev=m.ev, bots=shuffle(S.chars.filter(c=>c.alive&&!c.hum));
 if(m.caller&&!m.caller.hum) { bots.splice(bots.indexOf(m.caller),1); bots.unshift(m.caller); }
 const tk=ev?ev.t:S.t, kroom=ev?ev.room:null, claims={};
 const push=(c,text,target,w)=>L.push({who:c.id,text,target:target||null,w:w||0});
 if(m.caller){ const c=m.caller; if(c.hum) L.push({who:c.id,text: m.body? 'Jeg fant '+NM(m.body.look)+' slått ut i '+RN(m.body.room)+'!':'Jeg trykket på krisemøteknappen!',player:true});
  else if(m.body) push(c,sayPrefix(c)+'Jeg fant '+NM(m.body.look)+' slått ut i '+RN(m.body.room)+'!');
  else push(c,sayPrefix(c)+'Jeg innkalte til krisemøte. Noe er veldig galt her!'); }
 for(const c of bots){
  const honest=!isSab(c); let n=0;
  // vitne
  if(honest&&ev){ const w=c.witnessed.find(w=>w.v===ev.id); if(w&&S.chars.find(x=>x.id===w.k&&x.alive)){ push(c,sayPrefix(c)+'Jeg SÅ '+NM(w.k)+' slå ut '+NM(w.v)+' i '+RN(w.room)+'! Ingen tvil!',w.k,60); n++; } }
  // tunnelbruk sett
  if(honest&&n===0){ const tl=c.log.filter(l=>l.tunnel&&S.t-l.t<120).pop(); if(tl&&S.chars.find(x=>x.id===tl.id&&x.alive)){ push(c,'Jeg så '+NM(tl.id)+' krype ut av en hemmelig tunnel i '+RN(tl.room)+'! Bare muldvarper gjør det.',tl.id,50); n++; } }
  // hvor var jeg
  const h=histAt(c,tk); let claim=h.room;
  if(!honest){ if(claim===kroom||!claim||Math.random()<0.4){ const opts=S.M.rooms.filter(r=>r.id!==kroom); claim=pick(opts).id; } }
  claims[c.id]=claim;
  if(ev) push(c,(n?'':sayPrefix(c))+'Jeg var i '+RN(claim)+(honest&&h.work?' og jobbet med et oppdrag.':'.'));
  // observasjon
  if(ev){
   if(honest){ const seen=c.log.filter(l=>Math.abs(l.t-tk)<9&&l.id!==c.id&&S.chars.find(x=>x.id===l.id&&x.alive)); const nearKill=seen.filter(l=>l.room===kroom); const s=(nearKill.length?pick(nearKill):seen.length?pick(seen):null);
    nearKill.forEach(l=>{ c.sus[l.id]=(c.sus[l.id]||0)+30; });
    if(s&&Math.random()<0.85) push(c,'Jeg så '+NM(s.id)+(s.room===kroom?' rett ved '+RN(s.room)+' – like før det skjedde!':' i '+RN(s.room)+'.'),s.room===kroom?s.id:null,s.room===kroom?18:0); }
   else if(Math.random()<0.6){ const tg=pick(S.chars.filter(x=>x.alive&&!isSab(x)&&x!==c)); if(tg) push(c,'Jeg så '+NM(tg.id)+' snike rundt nær '+RN(kroom)+'. Mistenkelig…',tg.id,15); }
  }
  // rollebaserte spor
  if(honest&&ev&&c.role==='detektiv'&&m.body&&Math.random()<0.75){ const k=CH[ev.killer]; push(c,'Detektiv-rapport: fotsporene ved '+NM(ev.look)+' var '+k.colorName.toUpperCase()+'.',null,0); c.sus[ev.killer]=(c.sus[ev.killer]||0)+40; L[L.length-1].clueColor=k.colorName; L[L.length-1].clueKiller=ev.killer; S.chars.forEach(o=>{ if(!o.hum&&o.alive&&!isSab(o)&&o!==c&&o.id!==ev.killer) o.sus[ev.killer]=(o.sus[ev.killer]||0)+38; }); }
  if(honest&&ev&&c.role==='hacker'&&Math.random()<0.7){ const tg=pick(S.chars.filter(x=>x!==c&&x.alive)); if(tg){ const hh=histAt(tg,tk); push(c,'Hacker-logg: kameraene fanget '+NM(tg.id)+' i '+RN(hh.room)+' akkurat da.'); claims['_cam_'+tg.id]=hh.room; } }
  // anklage
  const top=Object.entries(c.sus).filter(([id])=>id!==c.id&&S.chars.find(x=>x.id===id&&x.alive)).sort((a,b)=>b[1]-a[1])[0];
  if(honest&&top&&top[1]>=45) push(c,pick(['Jeg stemmer på '+NM(top[0])+'.','Det er '+NM(top[0])+', jeg kjenner det på meg.','Alle pekere går mot '+NM(top[0])+'.']),top[0],25);
 }
 // motsigelser
 for(const a of bots){ if(isSab(a)) continue; for(const b of bots){ if(a===b||!claims[b.id]) continue; const sl=a.log.find(l=>l.id===b.id&&Math.abs(l.t-tk)<5&&l.room&&l.room!==claims[b.id]); if(sl&&Math.random()<0.8){ push(a,'Stopp! '+NM(b.id)+' sier '+RN(claims[b.id])+', men jeg så '+NM(b.id)+' i '+RN(sl.room)+'!',b.id,45); a.sus[b.id]=(a.sus[b.id]||0)+50; break; } } }
 // forsvar
 const accused={}; L.forEach(l=>{ if(l.target) accused[l.target]=(accused[l.target]||0)+l.w; });
 Object.entries(accused).filter(([id,w])=>w>=25).forEach(([id])=>{ const c=S.chars.find(x=>x.id===id); if(c&&c.alive&&!c.hum) push(c, isSab(c)? pick(['Hva?! Jeg var i '+RN(claims[id]||c.room)+' hele tiden!','Dette er et komplott!','Dere tar feil person, folkens.']) : pick(['Det var ikke meg, jeg sverger!','Sjekk oppdragene mine – jeg er agent!','Jeg er uskyldig!'])); });
 if(!ev&&!L.some(l=>l.target)){ bots.slice(0,3).forEach(c=>push(c,sayPrefix(c)+pick(['Ingen har sett noe ennå.','Hold øynene åpne, folkens.','Hvem trykket på knappen? Hva så du?']))); }
 // lytt: påvirkning
 L.forEach(l=>{ if(!l.target) return; S.chars.forEach(o=>{ if(o.hum||!o.alive||o.id===l.who||isSab(o)) return; if(o.id===l.target){ o.sus[l.who]=(o.sus[l.who]||0)+30; return; } o.sus[l.target]=(o.sus[l.target]||0)+l.w*0.8; }); });
 return L.slice(0,16);
}
function playerAccuse(id){ const m=S.meeting; if(!m||m.accused) return; m.accused=id; const P=S.P;
 S.chars.forEach(o=>{ if(o.hum||!o.alive||isSab(o)||o.id===id) return; o.sus[id]=(o.sus[id]||0)+28; });
 return {who:P.id,text:'Jeg mistenker '+NM(id)+'!',player:true,target:id}; }
function botVotes(m){
 const V={}; const al=S.chars.filter(c=>c.alive);
 for(const c of al){ if(c.hum) continue;
  if(isSab(c)){ const agents=al.filter(x=>!isSab(x)); let best=null,bs=-1; agents.forEach(a=>{ const s=al.reduce((sum,o)=>sum+(o.hum||isSab(o)?0:(o.sus[a.id]||0)),0)+rnd(0,25); if(s>bs){bs=s;best=a;} }); V[c.id]= (bs>30||Math.random()<0.6)&&best? best.id : 'skip'; continue; }
  const th={nervos:60,arrogant:30,kald:42,rolig:50}[c.d.pers]||45;
  const ent=Object.entries(c.sus).filter(([id])=>id!==c.id&&al.find(x=>x.id===id)).map(([id,s])=>[id,s+rnd(-8,8)]).sort((a,b)=>b[1]-a[1])[0];
  V[c.id]= ent&&ent[1]>=th ? ent[0] : 'skip';
 }
 return V;
}
function tallyVotes(m){
 const V=Object.assign({},m.votes,botVotes(m)); m.votes=V; const cnt={};
 Object.values(V).forEach(t=>{ cnt[t]=(cnt[t]||0)+1; });
 let best=null,bc=0,tie=false; Object.entries(cnt).forEach(([t,n])=>{ if(n>bc){bc=n;best=t;tie=false;} else if(n===bc) tie=true; });
 const ej = (!best||tie||best==='skip')? null : S.chars.find(c=>c.id===best);
 m.result={cnt,ejected:ej,wasSab:ej?isSab(ej):false,tie};
 if(ej&&S.P.alive){ const pv=m.votes[S.P.id]; if(pv===ej.id&&isSab(ej)!==isSab(S.P)) S.stats.correctVotes++; }
 return m.result;
}
function finishMeeting(){
 if(S.net&&!S.net.host) return NET.clientFinishMeeting();
 const m=S.meeting, r=m.result, M=S.M;
 if(r&&r.ejected){ const e=r.ejected; e.alive=false; e.ejected=true; e.ghost=false; if(e.hum){ if(e.isP&&isSab(e)&&!S.net) return endGame('agent','Du ble arrestert – muldvarp-laget er avslørt!'); e.ghost=true; } }
 S.bodies=[]; S.meeting=null;
 const al=S.chars.filter(c=>c.alive);
 al.forEach((c,i)=>{ const a=i/al.length*6.28; c.x=M.button.x+Math.cos(a)*115; c.y=M.button.y+Math.sin(a)*80+20; c.room=M.button.room; c.path=[]; c.dest=null; c.workSt=null; c.wait=rnd(0.3,1.5); c.witnessed=[]; c.reportIn=0; c.reportBody=null; c.assigned=null; c.wantButton=false; c.kcd=Math.max(c.kcd, c.hum?12:rnd(26,36)); for(const k in c.sus) c.sus[k]*=0.55; });
 if(S.P.ghost&&!S.P.alive){ } 
 if(S.net) NET.afterMeeting();
 S.phase='play'; S.sabCd=Math.max(S.sabCd,18); S.pScd=Math.max(S.pScd,10);
 if(!checkWin()) UI.onResume();
}
function checkWin(){
 if(S.phase==='end') return true;
 const al=S.chars.filter(c=>c.alive), sabs=al.filter(isSab).length, ag=al.length-sabs;
 if(sabs===0){ endGame('agent','Alle muldvarper er avslørt!'); return true; }
 if(sabs>=ag){ endGame('sab','Muldvarpene har tatt over byen!'); return true; }
 if(S.tasksDone>=S.tasksTotal){ endGame('agent','Alle oppdrag er fullført – byen er reddet!'); return true; }
 return false;
}
function endGame(winner,reason){
 if(S.phase==='end') return; S.phase='end'; if(S.sab){ if(S.sab.links) S.sab.links.forEach(l=>l.blocked=false); S.sab=null; }
 SFX.stopAmbient(); const won = (winner==='sab')===isSab(S.P); if(S.net&&S.net.host) NET.gameEnded(winner,reason);
 setTimeout(()=>UI.showEnd({winner,reason,won}), 400);
}

// ---------- SYN ----------
function visionR(){ const P=S.P; if(P.ghost) return 2000; let r=isSab(P)?300:260; if(S.sab&&S.sab.type==='blackout'&&!isSab(P)) r=105; return r; }
function canSee(o){
 const P=S.P; if(P.ghost||o===P) return true; if(S.fx.radarUntil>S.t) return true;
 const d=dist(P,o), R=visionR(); if(d<R*0.95) return los(S.M,P,o);
 const ang=Math.atan2(o.y-P.y,o.x-P.x)-Math.atan2(P.dir.y,P.dir.x); const da=Math.abs(Math.atan2(Math.sin(ang),Math.cos(ang)));
 return da<0.5&&d<R*1.9&&los(S.M,P,o);
}

// ---------- TEGNING ----------
function render(dt){
 const g=ctx, P=S.P, M=S.M, C=S.C, pal=C.pal; g.setTransform(DPR,0,0,DPR,0,0);
 S.cam.x+=(P.x-S.cam.x)*Math.min(1,dt*8); S.cam.y+=(P.y-S.cam.y)*Math.min(1,dt*8);
 let sx=0,sy=0; if(S.shake>0){ S.shake-=dt; sx=rnd(-6,6); sy=rnd(-6,6); }
 // bakteppe
 const bi=IMG[C.img]; g.fillStyle=pal.bg; g.fillRect(0,0,VW,VH);
 if(bi&&bi.width){ const sc=Math.max(VW/bi.width,VH/bi.height)*1.25; const w=bi.width*sc,h=bi.height*sc; const ox=-(S.cam.x/M.W)*(w-VW), oy=-(S.cam.y/M.H)*(h-VH); g.globalAlpha=0.55; g.drawImage(bi,ox,oy,w,h); g.globalAlpha=1; g.fillStyle='rgba(0,0,0,0.45)'; g.fillRect(0,0,VW,VH); }
 g.save(); g.translate(VW/2+sx,VH/2+sy); g.scale(ZOOM,ZOOM); g.translate(-S.cam.x,-S.cam.y);
 const vx0=S.cam.x-VW/2/ZOOM-20, vy0=S.cam.y-VH/2/ZOOM-80, vw=VW/ZOOM+40, vh=VH/ZOOM+160;
 const cx0=Math.max(0,vx0), cy0=Math.max(0,vy0), cw=Math.min(M.W-cx0,vw), ch=Math.min(M.H-cy0,vh);
 if(cw>0&&ch>0) g.drawImage(mapImg,cx0,cy0,cw,ch,cx0,cy0,cw,ch);
 const t=S.t;
 // sperringer
 if(S.sab&&S.sab.links) S.sab.links.forEach(l=>l.rects.forEach(r=>{ g.fillStyle='rgba(255,40,40,0.25)'; g.fillRect(r.x,r.y,r.w,r.h); g.strokeStyle='#ff4040'; g.lineWidth=5; g.setLineDash([16,12]); g.strokeRect(r.x+4,r.y+4,r.w-8,r.h-8); g.setLineDash([]); g.save(); g.beginPath(); g.rect(r.x,r.y,r.w,r.h); g.clip(); g.strokeStyle='rgba(255,210,0,0.8)'; g.lineWidth=10; for(let k=-r.h;k<r.w;k+=34){ g.beginPath(); g.moveTo(r.x+k,r.y+r.h); g.lineTo(r.x+k+r.h,r.y); g.stroke(); } g.restore(); }));
 // tunneler
 M.tunnels.forEach(tn=>['a','b'].forEach(e=>{ const p=tn[e]; const usable=P.alive&&(isSab(P)||(P.role==='ingenior'&&tn.kind==='shaft')); g.save(); g.translate(p.x,p.y);
  g.fillStyle='rgba(0,0,0,0.6)'; g.beginPath(); g.ellipse(0,0,24,15,0,0,7); g.fill(); g.strokeStyle=tn.kind==='shaft'?'#d6b22a':'#6a6f78'; g.lineWidth=3; g.beginPath(); g.ellipse(0,0,24,15,0,0,7); g.stroke();
  g.lineWidth=2; for(let k=-16;k<=16;k+=8){ g.beginPath(); g.moveTo(k,-12+Math.abs(k)*0.3); g.lineTo(k,12-Math.abs(k)*0.3); g.stroke(); }
  if(usable){ g.strokeStyle='rgba(255,80,200,'+(0.4+0.3*Math.sin(t*4))+')'; g.lineWidth=2.5; g.beginPath(); g.ellipse(0,0,32,21,0,0,7); g.stroke(); }
  g.restore(); }));
 // stasjoner
 M.stations.forEach(st=>{ const mine=P.team==='agent'&&P.tasks.includes(st.i); g.save(); g.translate(st.x,st.y);
  g.fillStyle='rgba(0,0,0,0.4)'; g.fillRect(-15,-4,34,14); g.fillStyle='#262b36'; rr(g,-17,-24,34,26,4); g.fill(); g.fillStyle=mine?'#ffd23f':'#3a6a8a'; if(mine){ glow(g,'#ffd23f',14+6*Math.sin(t*5)); } g.fillRect(-13,-20,26,14); noGlow(g);
  if(mine){ const b=Math.sin(t*5)*4; g.fillStyle='#ffd23f'; g.beginPath(); g.moveTo(-8,-44+b); g.lineTo(8,-44+b); g.lineTo(0,-32+b); g.closePath(); g.fill(); }
  g.restore(); });
 // sabotasjepunkter
 if(S.sab) sabFixKeys().forEach(k=>{ const p=fixPoint(k); const pu=0.5+0.5*Math.sin(t*8); g.save(); g.translate(p.x,p.y); glow(g,'#ff3030',20); g.fillStyle='#3a1010'; rr(g,-18,-26,36,30,5); g.fill(); g.fillStyle='rgba(255,'+Math.round(40+pu*60)+',40,1)'; g.fillRect(-13,-21,26,18); noGlow(g); g.strokeStyle='rgba(255,60,60,'+(0.3+pu*0.6)+')'; g.lineWidth=3; g.beginPath(); g.arc(0,-10,34+pu*10,0,7); g.stroke(); g.restore(); });
 // krisemøteknapp
 { const b=M.button; g.save(); g.translate(b.x,b.y); g.fillStyle='rgba(0,0,0,0.4)'; g.beginPath(); g.ellipse(4,8,48,22,0,0,7); g.fill(); g.fillStyle='#3a3f4a'; g.beginPath(); g.ellipse(0,0,46,24,0,0,7); g.fill(); g.fillStyle='#596070'; g.beginPath(); g.ellipse(0,-4,40,19,0,0,7); g.fill();
  glow(g,'#ff3030',S.buttonUses>0?18:0); const bg=g.createRadialGradient(-5,-16,2,0,-10,16); bg.addColorStop(0,'#ff8a8a'); bg.addColorStop(1,'#b01818'); g.fillStyle=bg; g.beginPath(); g.ellipse(0,-10,16,11,0,0,7); g.fill(); noGlow(g); g.restore(); }
 // fotspor
 if(S.fx.sporUntil>t){ const near=S.bodies.find(b=>dist(P,b)<300); S.chars.forEach(c=>{ c.trail.forEach((p,i)=>{ if(dist(p,P)>520) return; const age=t-p.t; const hot=near&&c.id===near.killer; g.save(); g.translate(p.x,p.y); g.globalAlpha=Math.max(0,1-age/14)*(hot?1:0.55); g.fillStyle=hot?p.col:'#d8e6ff'; if(hot) glow(g,p.col,10); g.beginPath(); g.ellipse(i%2?-5:5,0,4,7,0,0,7); g.fill(); g.restore(); }); }); }
 // lys
 g.save(); g.globalCompositeOperation='lighter';
 const off = S.sab&&S.sab.type==='blackout'&&!isSab(P)&&!P.ghost;
 M.lamps.forEach((l,i)=>{ if(off) return; if(Math.abs(l.x-S.cam.x)>vw||Math.abs(l.y-S.cam.y)>vh) return; let a=l.dim?0.07:0.13; if(S.city==='tokyo') a*=0.8+0.2*Math.sin(t*7+i*3)*(Math.sin(t*1.3+i)>0.8?1:0.2); const gr=g.createRadialGradient(l.x,l.y,10,l.x,l.y,l.r); gr.addColorStop(0,rgba(l.col,a)); gr.addColorStop(1,rgba(l.col,0)); g.fillStyle=gr; g.fillRect(l.x-l.r,l.y-l.r,l.r*2,l.r*2); });
 g.restore();
 // likene og figurene
 S.bodies.forEach(b=>{ if(canSee(b)||dist(P,b)<visionR()) drawDowned(g,b,t); });
 S.chars.forEach(c=>{ c.fs+=((c.face||1)-c.fs)*Math.min(1,dt*16); c.mvA+=((c.moving?1:0)-c.mvA)*Math.min(1,dt*10); const pt=petOf(c); if(pt) petUpdate(c,dt,pt); });
 const vis=S.chars.filter(c=>(c.alive&&canSee(c))||(c.ghost&&P.ghost)||c===P);
 const items=[]; vis.forEach(c=>{ items.push({y:c.y,c}); const pt=petOf(c); if(pt&&c.petS) items.push({y:c.petS.y,c,pet:pt}); }); items.sort((a,b)=>a.y-b.y);
 items.forEach(it=>{ const c=it.c; const lk=CH[look(c)]; const radarOnly=!c.isP&&!P.ghost&&S.fx.radarUntil>t&&dist(P,c)>visionR();
  if(it.pet){ drawPet(g,it.pet,c.petS.x,c.petS.y,{face:c.petS.face,phase:c.petS.phase,moving:c.petS.moving,alpha:radarOnly?0.55:1}); return; }
  const dg=c.disg&&t<c.disgUntil; const radarOnly2=!c.isP&&!P.ghost&&S.fx.radarUntil>t&&dist(P,c)>visionR();
  if(c.protUntil>t){ g.save(); g.strokeStyle='rgba(120,210,255,0.8)'; g.fillStyle='rgba(120,210,255,0.12)'; g.lineWidth=2.5; g.beginPath(); g.arc(c.x,c.y-26,36,0,7); g.fill(); g.stroke(); g.restore(); }
  drawFigure(g,c.x,c.y,lk,{me:c===S.P,face:c.fs,phase:c.phase,moving:c.moving,mvAmt:c.mvA,ghost:!c.alive,alpha:radarOnly?0.55:1,outfit:dg?'classic':c.cfg.outfit,hat:dg?'none':c.cfg.hat,acc:dg?'none':c.cfg.acc});
  if(c.workSt&&c.alive&&!c.isP){ g.fillStyle='rgba(255,255,255,0.8)'; g.font='700 13px sans-serif'; g.textAlign='center'; g.fillText('⋯',c.x,c.y-68); }
  g.font='700 13px "Trebuchet MS",sans-serif'; g.textAlign='center'; const partner=isSab(P)&&isSab(c)&&!c.isP;
  g.fillStyle='rgba(0,0,0,0.55)'; const nm=NM(look(c)); const tw=g.measureText(nm).width+12; rr(g,c.x-tw/2,c.y+6,tw,18,8); g.fill();
  g.fillStyle=partner?'#ff6b6b':c.isP?'#ffe066':'#ffffff'; g.fillText(nm,c.x,c.y+19);
 });
 // flytetekster
 S.floaters.forEach(f=>{ g.globalAlpha=Math.max(0,1-f.t/1.6); g.font='800 20px "Trebuchet MS",sans-serif'; g.textAlign='center'; g.lineWidth=4; g.strokeStyle='rgba(0,0,0,0.7)'; g.strokeText(f.text,f.x,f.y-f.t*40); g.fillStyle=f.col; g.fillText(f.text,f.x,f.y-f.t*40); g.globalAlpha=1; });
 g.restore();
 // tåke av krig
 if(!P.ghost){ const f=fogCtx, fw=fogCv.width, fh=fogCv.height, k=0.5; f.globalCompositeOperation='source-over'; f.clearRect(0,0,fw,fh);
  const [br,bg2,bb]=hexRgb(pal.bg); f.fillStyle='rgba('+br+','+bg2+','+bb+','+Math.min(0.86,pal.dark+0.16)+')'; f.fillRect(0,0,fw,fh);
  f.globalCompositeOperation='destination-out';
  const px=(P.x-S.cam.x)*ZOOM*k+fw/2, py=(P.y-30-S.cam.y)*ZOOM*k+fh/2, R=visionR()*ZOOM*k;
  if(!off) M.lamps.forEach(l=>{ const lx=(l.x-S.cam.x)*ZOOM*k+fw/2, ly=(l.y-S.cam.y)*ZOOM*k+fh/2, lr=l.r*ZOOM*k*0.9; if(lx<-lr||ly<-lr||lx>fw+lr||ly>fh+lr) return; const gr=f.createRadialGradient(lx,ly,0,lx,ly,lr); gr.addColorStop(0,'rgba(0,0,0,'+(l.dim?0.15:0.32)+')'); gr.addColorStop(1,'rgba(0,0,0,0)'); f.fillStyle=gr; f.fillRect(lx-lr,ly-lr,lr*2,lr*2); });
  let gr=f.createRadialGradient(px,py,R*0.35,px,py,R); gr.addColorStop(0,'rgba(0,0,0,1)'); gr.addColorStop(1,'rgba(0,0,0,0)'); f.fillStyle=gr; f.beginPath(); f.arc(px,py,R,0,7); f.fill();
  const a=Math.atan2(P.dir.y,P.dir.x), CR=R*1.9; gr=f.createRadialGradient(px,py,R*0.5,px,py,CR); gr.addColorStop(0,'rgba(0,0,0,0.85)'); gr.addColorStop(1,'rgba(0,0,0,0)'); f.fillStyle=gr; f.beginPath(); f.moveTo(px,py); f.arc(px,py,CR,a-0.5,a+0.5); f.closePath(); f.fill();
  g.drawImage(fogCv,0,0,VW,VH);
 } else { g.fillStyle='rgba(40,60,120,0.18)'; g.fillRect(0,0,VW,VH); }
 drawWeather(g,dt);
 if(S.sab&&(S.sab.type==='alarm')){ g.fillStyle='rgba(255,0,0,'+(0.08+0.08*Math.sin(t*6))+')'; g.fillRect(0,0,VW,VH); }
 // pil
 const ar=S.ui.arrow; if(ar&&S.phase==='play'){ const sxp=(ar.x-S.cam.x)*ZOOM+VW/2, syp=(ar.y-S.cam.y)*ZOOM+VH/2; const m=60;
  if(sxp<m||sxp>VW-m||syp<m+70||syp>VH-m-90){ const ang=Math.atan2(syp-VH/2,sxp-VW/2); const ex=clamp(VW/2+Math.cos(ang)*VW,m,VW-m), ey=clamp(VH/2+Math.sin(ang)*VH,m+70,VH-m-110); g.save(); g.translate(ex,ey); g.rotate(ang); g.fillStyle=ar.col; glow(g,ar.col,14); g.beginPath(); g.moveTo(22,0); g.lineTo(-12,-15); g.lineTo(-5,0); g.lineTo(-12,15); g.closePath(); g.fill(); g.restore(); }
 }
}
function drawWeather(g,dt){
 const w=S.C.weather, t=S.t;
 S.weather.forEach(p=>{
  if(w==='rain'){ p.y+=dt*1.6*p.s; p.x+=dt*0.25*p.s; if(p.y>1){p.y=0;p.x=Math.random();} if(p.x>1)p.x-=1; g.strokeStyle='rgba(170,220,255,0.35)'; g.lineWidth=1.2; g.beginPath(); g.moveTo(p.x*VW,p.y*VH); g.lineTo(p.x*VW-5*p.s,p.y*VH-18*p.s); g.stroke(); }
  else if(w==='fog'){ if(p.drizzle){ p.y+=dt*0.9*p.s; if(p.y>1){p.y=0;p.x=Math.random();} g.strokeStyle='rgba(200,210,220,0.22)'; g.lineWidth=1; g.beginPath(); g.moveTo(p.x*VW,p.y*VH); g.lineTo(p.x*VW-2,p.y*VH-10); g.stroke(); }
   else { p.x+=dt*0.012*p.s; if(p.x>1.3)p.x=-0.3; const r=Math.max(VW,VH)*0.28*p.s; const gr=g.createRadialGradient(p.x*VW,p.y*VH,0,p.x*VW,p.y*VH,r); gr.addColorStop(0,'rgba(170,185,200,0.065)'); gr.addColorStop(1,'rgba(170,185,200,0)'); g.fillStyle=gr; g.fillRect(p.x*VW-r,p.y*VH-r,r*2,r*2); } }
  else if(w==='motes'){ p.y-=dt*0.02*p.s; p.x+=Math.sin(t+p.p)*0.0005; if(p.y<0){p.y=1;} g.fillStyle='rgba(255,215,140,'+(0.25+0.25*Math.sin(t*2+p.p))+')'; g.beginPath(); g.arc(p.x*VW,p.y*VH,1.6*p.s,0,7); g.fill(); }
  else if(w==='steam'){ p.y-=dt*0.03*p.s; if(p.y<-0.2){p.y=1.2;p.x=Math.random();} const r=60*p.s; const gr=g.createRadialGradient(p.x*VW,p.y*VH,0,p.x*VW,p.y*VH,r); gr.addColorStop(0,'rgba(220,230,240,0.07)'); gr.addColorStop(1,'rgba(220,230,240,0)'); g.fillStyle=gr; g.fillRect(p.x*VW-r,p.y*VH-r,r*2,r*2); }
 });
}
function NM(id){ const c=S&&S.chars&&S.chars.find(x=>x.id===id); return (c&&c.nm)||(CH[id]?CH[id].name:'?'); }
window.BJ={get S(){return S;},startMatch,startMeeting,startSab,doKill,playerUse,playerAbility,playerKill,checkWin,endGame,canSee,walkable:(x,y)=>walkable(S.M,x,y,14)};
