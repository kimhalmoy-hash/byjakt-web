// Shadow Cities – grensesnitt, minispill, krisemøte, belønninger
'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const cleanName=v=>String(v||'').normalize('NFC').replace(/[^\p{L}\p{N} _.\-!?]/gu,'').replace(/\s+/g,' ').trim().slice(0,16);
const escH=v=>String(v).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
function playerName(charId){ const n=cleanName(Profile.p&&Profile.p.name); return n||CH[charId||'vera'].name; }
const el=(tag,cls,html)=>{ const e=document.createElement(tag); if(cls) e.className=cls; if(html!=null) e.innerHTML=html; return e; };

// ---------- PROFIL ----------
const Profile={
 p:null, pend:[],
 defaults(){ return {xp:0,coins:START_COINS,eq:{outfit:'classic',hat:'none',acc:'none',pet:'cat'},owned:ITEMS.filter(i=>i.starter).map(ITEM_KEY),newItems:[],titles:[],title:null,badges:{},daily:{},games:0,wins:0,tut:false,tot:{tasks:0,kills:0,wins:0,sabwins:0,dailies:0},v2:1,last:{city:'tokyo',side:'agent',role:'detektiv',charId:'vera'}}; },
 load(){ let p=null; try{ p=JSON.parse(localStorage.getItem('byjakt_profile')||'null'); }catch(e){}
  const d=this.defaults(); this.p=Object.assign(d,p||{}); const q=this.p;
  if(!p||!p.v2){
   const map={fedora:'hat:fedora',cap:'hat:cap',shades:'acc:shades',phones:'acc:phones',monocle:'acc:monocle',halo:'acc:halo',crown:'hat:crown'};
   const own=d.owned.slice(); ((p&&p.owned)||[]).forEach(o=>{ if(map[o]&&!own.includes(map[o])) own.push(map[o]); }); q.owned=own; q.eq=Object.assign({},d.eq); if(p&&p.acc&&map[p.acc]){ const [c,i]=map[p.acc].split(':'); q.eq[c]=i; } q.coins=Math.max(q.coins||0,START_COINS); q.newItems=[]; q.v2=1; }
  q.tot=Object.assign({tasks:0,kills:0,wins:0,sabwins:0,dailies:0},q.tot||{}); q.eq=Object.assign({outfit:'classic',hat:'none',acc:'none',pet:'cat'},q.eq||{}); if(!Array.isArray(q.newItems)) q.newItems=[];
  this.checkUnlocks(); this.save(); },
 save(){ localStorage.setItem('byjakt_profile',JSON.stringify(this.p)); },
 lvlXp(n){ return 75*(n-1)*n; },
 level(xp){ xp=xp==null?this.p.xp:xp; let n=1; while(this.lvlXp(n+1)<=xp) n++; return n; },
 rank(l){ return RANKS[Math.min(RANKS.length-1,(l||this.level())-1)]; },
 addPending(x,why){ this.pend.push({x,why}); },
 owns(it){ return this.p.owned.includes(ITEM_KEY(it)); },
 give(it){ const k=ITEM_KEY(it); if(!this.p.owned.includes(k)){ this.p.owned.push(k); if(!this.p.newItems.includes(k)) this.p.newItems.push(k); } },
 msDone(id){ const t=this.p.tot, b=this.p.badges; return ({win1:t.wins>=1,win3:t.wins>=3,win5:t.wins>=5,tasks10:t.tasks>=10,tasks30:t.tasks>=30,daily:t.dailies>=1,sabwin:t.sabwins>=1,takedown:t.kills>=1,badges:CITY_ORDER.every(k=>b[k])})[id]; },
 msProg(id){ const t=this.p.tot; const m={win1:[t.wins,1],win3:[t.wins,3],win5:[t.wins,5],tasks10:[t.tasks,10],tasks30:[t.tasks,30],daily:[t.dailies,1],sabwin:[t.sabwins,1],takedown:[t.kills,1],badges:[CITY_ORDER.filter(k=>this.p.badges[k]).length,4]}[id]; return m?Math.min(m[0],m[1])+'/'+m[1]:''; },
 lockText(it){ const a=[]; if(it.lvl) a.push('Nivå '+it.lvl); if(it.ms) a.push(MILESTONES[it.ms].txt+' ('+this.msProg(it.ms)+')'); return a.join(' eller '); },
 checkUnlocks(){ const L=this.level(), items=[], titles=[]; ITEMS.forEach(it=>{ if(this.owns(it)) return; let why=null; if(it.lvl&&it.lvl<=L) why='Nivå '+it.lvl; else if(it.ms&&this.msDone(it.ms)) why=MILESTONES[it.ms].txt; if(why){ this.give(it); items.push({it,why}); } });
  TITLES.forEach(t=>{ if(!t.surprise&&t.lvl<=L&&!this.p.titles.includes(t.id)){ this.p.titles.push(t.id); titles.push(t); } }); if(!this.p.title&&this.p.titles.length) this.p.title=this.p.titles[0]; return {items,titles}; },
 equipCfg(){ const e=this.p.eq, out={}; CATS.forEach(c=>{ const it=ITEM_BY_KEY[c.id+':'+e[c.id]]; out[c.id]=(it&&this.owns(it))?it.id:(c.id==='outfit'?'classic':'none'); }); return out; },
 today(){ const d=new Date(); return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(); },
 dailyCity(){ const d=new Date(); const h=(d.getFullYear()*372+d.getMonth()*31+d.getDate()); return CITY_ORDER[h%4]; },
};

const UI=(()=>{
 let tlCollapsed=false, tlLast='', wTab='outfit', wRaf=0, modal=null, hintT=0, hintKeys={}, hudT=0, sel={}, meetingTimer=null, tasksShown=false;
 function pic(id){ return 'assets/char-'+id+'.jpg'; }
 // ---------- MENY ----------
 function buildMenu(){
  sel=Object.assign({},Profile.p.last,sel);
  const cities=$('#cities'); cities.innerHTML='';
  CITY_ORDER.forEach(k=>{ const C=CITIES[k]; const b=el('button','city'+(sel.city===k?' on':''),'<img src="assets/'+C.img+'.jpg" alt=""><div class="cname">'+C.name+'</div><div class="csub">'+C.sub+'</div>'+(Profile.p.badges[k]?'<div class="cbadge">MERKE ✓</div>':'')+(Profile.dailyCity()===k?'<div class="cdaily">DAGENS</div>':''));
   b.onclick=()=>{ SFX.init(); SFX.tap(); sel.city=k; buildMenu(); }; cities.appendChild(b); });
  $$('.side').forEach(b=>{ b.classList.toggle('on',b.dataset.side===sel.side); b.onclick=()=>{ SFX.init(); SFX.tap(); sel.side=b.dataset.side; sel.role= sel.side==='agent'?'detektiv':'muldvarp'; buildMenu(); }; });
  const roles=$('#roles'); roles.innerHTML='';
  Object.entries(ROLES).filter(([k,r])=>(r.team==='sab')===(sel.side==='sab')&&k!=='agent').forEach(([k,r])=>{ const b=el('button','role'+(sel.role===k?' on':''),'<span class="ricon">'+roleIcon(k)+'</span><b>'+r.name+'</b>'); b.onclick=()=>{ SFX.tap(); sel.role=k; buildMenu(); }; roles.appendChild(b); });
  $('#roleDesc').textContent=ROLES[sel.role].desc;
  const ch=$('#chars'); ch.innerHTML='';
  CHARS.forEach(c=>{ const b=el('button','char'+(sel.charId===c.id?' on':''),'<img src="'+pic(c.id)+'" alt=""><b>'+c.name+'</b><small>'+VOICE[c.pers].tag+'</small>'); b.style.setProperty('--c',c.coat); b.onclick=()=>{ SFX.tap(); sel.charId=c.id; buildMenu(); }; ch.appendChild(b); });
  $('#quickinfo').textContent=CITIES[sel.city].name+' · '+(sel.side==='agent'?'Agent':'Sabotør')+' · '+ROLES[sel.role].name+' · '+CH[sel.charId].name;
  const L=Profile.level(), x0=Profile.lvlXp(L), x1=Profile.lvlXp(L+1);
  $('#pLevel').textContent='Nivå '+L; $('#pRank').textContent=Profile.rank(L); $('#pXpFill').style.width=Math.round((Profile.p.xp-x0)/(x1-x0)*100)+'%'; $('#pXpTxt').textContent=(Profile.p.xp-x0)+' / '+(x1-x0)+' XP'; $('#pCoins').textContent=Profile.p.coins; ['#btnWardrobe','#btnWardrobe2'].forEach(q=>$(q).classList.toggle('hasnew',Profile.p.newItems.length>0));
  const t=TITLES.find(t=>t.id===Profile.p.title); $('#pTitle').textContent=t?'«'+t.name+'»':'';
  const dc=Profile.dailyCity(), done=Profile.p.daily[Profile.today()];
  if(typeof NET!=='undefined') NET.onMenu();
  $('#daily').innerHTML= done? '<b>Dagens oppdrag fullført!</b> Kom tilbake i morgen for en ny by-bonus.' : '<b>Dagens oppdrag:</b> Spill en runde i <u>'+CITIES[dc].name+'</u> → +100 XP og +40 mynter.';
 }
 function roleIcon(k){ return {detektiv:ICONS.spor,ingenior:ICONS.fix,hacker:ICONS.radar,livvakt:ICONS.shield,muldvarp:ICONS.kill,kameleont:ICONS.mask,agent:ICONS.use}[k]; }
 function startOnline(fn){ prep(); fn(); }
 function start(){ prep(); if(sel.gm==='br'||sel.gm==='team') ARENA.startSolo(Object.assign({},sel)); else startMatch(sel); }
 function prep(){ SFX.init(); closeModal(); clearInterval(meetingTimer); ['#meeting','#reveal','#pause','#sabMenu','#downed','#intro'].forEach(q=>$(q).hidden=true); Profile.p.last=Object.assign({},sel); Profile.save(); $('#menu').hidden=true; $('#end').hidden=true; $('#lobby').hidden=true; $('#hud').hidden=false; Profile.pend=[]; }
 // ---------- HUD ----------
 function onMatchStart(){
  $('#hud').classList.remove('arena'); $('#arenaHud').hidden=true; $('#btnAtk').hidden=true; $('#hudRole').style.color='';
  const P=S.P, R=ROLES[P.role];
  $('#hudPortrait').src=pic(P.id); $('#hudRole').textContent=NM(P.id)+' · '+R.name+(R.team==='sab'?' · SABOTØR':' · AGENT'); $('#hudRole').className=R.team==='sab'?'sabtxt':'';
  $('#btnAbility').hidden=!R.ab||P.role==='muldvarp'; $('#btnKill').hidden=R.team!=='sab'; $('#btnSab').hidden=R.team!=='sab';
  if(R.ab&&P.role!=='muldvarp'){ $('#btnAbility .ic').innerHTML=roleIcon(P.role); $('#btnAbility .lb').textContent=R.ab.toUpperCase(); }
  buildSabMenu(); hintKeys={}; tasksShown=false; tlLast=''; tlCollapsed=window.innerWidth<700; $('#tasklist').classList.toggle('collapsed',tlCollapsed); $('#minimap').classList.remove('big'); $('#sabBanner').hidden=true; $('#ghostTag').hidden=true;
  const C=S.C; const partner=S.chars.find(c=>!c.isP&&c.team==='sab');
  intro(C.name+' – '+C.sub, R.team==='sab'? 'Du er '+R.name.toUpperCase()+' · partner: <b style="color:#ff7b7b">'+NM(partner.id)+'</b>' : 'Du er '+R.name.toUpperCase()+' · to muldvarper skjuler seg blant dere');
  drawMinimapBase();
 }
 function intro(title,sub){ const i=$('#intro'); i.innerHTML='<div class="it1">'+title+'</div><div class="it2">'+sub+'</div>'; i.hidden=false; i.classList.remove('go'); void i.offsetWidth; i.classList.add('go'); setTimeout(()=>i.hidden=true,3200); }
 function hint(text,kind,key){ if(key){ if(hintKeys[key]) return; hintKeys[key]=1; } const h=$('#hint'); h.innerHTML=text; h.className='hint show '+(kind||'info'); hintT=kind==='warn'?3.4:2.6; }
 function tutorial(){
  const P=S.P, t=S.t;
  if(t>3.8&&P.team==='agent'&&!S.tut.firstTask&&!P.ghost) hint('Følg den <b style="color:#ffd23f">gule pilen</b> til første oppdrag','info','t1');
  if(t>3.8&&isSab(P)) hint('Finn en agent <b>alene</b> – <b>SLÅ UT</b> lyser når du er nær','info','s1');
  if(S.ui.primary&&S.ui.primary.kind==='task') hint('Trykk <b>BRUK</b> (E)','good','t2');
  if(S.ui.primary&&S.ui.primary.kind==='report') hint('Slått ut! Trykk <b>RAPPORTER</b>','warn','t3');
  if(S.ui.primary&&S.ui.primary.kind==='tunnel') hint('Hemmelig tunnel – trykk <b>TUNNEL</b>','good','t4');
  if(t>20&&isSab(P)&&P.alive) hint('Tips: <b>SABOTASJE</b> skaper kaos','info','s2');
  if(t>28&&ROLES[P.role].ab&&P.role!=='muldvarp'&&P.alive&&S.stats.abilities===0) hint('Evne: <b>'+ROLES[P.role].ab+'</b> (Q)','info','ab');
  if(S.ui.primary&&S.ui.primary.kind==='button') hint('Krisemøteknapp – kaller inn alle','info','t5');
 }
 function frame(dt){
  if(!S) return;
  if(hintT>0){ hintT-=dt; if(hintT<=0) $('#hint').classList.remove('show'); }
  if(S.mode) return;
  if(S.phase!=='play') return;
  tutorial();
  hudT-=dt; if(hudT>0) return; hudT=0.08;
  const P=S.P, R=ROLES[P.role];
  $('#taskFill').style.width=Math.min(100,S.tasksDone/S.tasksTotal*100)+'%'; $('#taskPct').textContent=Math.round(S.tasksDone/S.tasksTotal*100)+'%';
  const room=roomAt(S.M,P.x,P.y); $('#hudObj').textContent=(room?room.name:'Korridor')+(P.team==='agent'?' · '+P.tasks.length+' oppdrag igjen':' · '+S.chars.filter(c=>c.alive&&c.team==='agent').length+' agenter igjen');
  const u=$('#btnUse'), pr=S.ui.primary; u.querySelector('.lb').textContent=pr?pr.label:'BRUK'; u.querySelector('.ic').innerHTML= pr? (pr.kind==='report'?ICONS.report:pr.kind==='tunnel'?ICONS.tunnel:pr.kind==='button'?ICONS.bell:pr.kind==='fix'?ICONS.fix:ICONS.use):ICONS.use; u.classList.toggle('ready',!!pr&&!pr.disabled); u.classList.toggle('report',!!pr&&pr.kind==='report');
  if(isSab(P)){ const k=$('#btnKill'); k.classList.toggle('ready',!!S.ui.killTarget&&P.kcd<=0&&P.alive); k.querySelector('.cd').textContent=P.kcd>0?Math.ceil(P.kcd):''; const sb=$('#btnSab'); sb.classList.toggle('ready',S.pScd<=0&&!S.sab&&P.alive); sb.querySelector('.cd').textContent=S.pScd>0?Math.ceil(S.pScd):''; }
  if(R.ab&&P.role!=='muldvarp'){ const a=$('#btnAbility'); a.classList.toggle('ready',P.acd<=0&&P.alive); a.querySelector('.cd').textContent=P.acd>0?Math.ceil(P.acd):''; }
  // sabotasjebanner
  if(S.sab){ const s=S.sab, b=$('#sabBanner'); b.hidden=false; const left=Math.max(0,Math.ceil(s.until-S.t)); const where=sabFixKeys().map(k=>RN(fixPoint(k).room)).join(' + ');
   b.className='sabbanner'+(s.type==='alarm'?' crit':''); b.innerHTML='<b>'+S.C.sabNames[s.type]+'</b> '+(s.type==='lockdown'?'· '+left+'s':'· '+left+'s · '+where); }
  else $('#sabBanner').hidden=true;
  // oppgaveliste
  renderTasks(P);
  drawMinimap();
 }
 function renderTasks(P){ const body=$('#tlBody'); let html, cnt;
  if(P.team==='agent'){ const sts=S.M.stations.filter(x=>P.tasks.includes(x.i)); cnt=sts.length; html=sts.map(x=>'<div class="tk"><i></i>'+x.name+' <small>'+RN(x.room)+'</small></div>').join('')||'<div class="okk">Alle oppdrag gjort – hjelp laget!</div>'; $('#tlTitle').textContent='Oppdrag'; }
  else { cnt=4; html='<div class="tk"><i></i>Slå ut agenter uten vitner</div><div class="tk"><i></i>Saboter for å splitte dem</div><div class="tk"><i></i>Bruk tunneler for å flykte</div><div class="tk"><i></i>Lyv i krisemøtet</div>'; $('#tlTitle').textContent='Sabotørmål'; }
  if(html!==tlLast){ tlLast=html; body.innerHTML=html; } $('#tlCount').textContent=P.team==='agent'?cnt:''; }
 // ---------- MINIKART ----------
 let mmBase=null;
 function drawMinimapBase(){ const M=S.M, c=document.createElement('canvas'); c.width=M.W/12; c.height=M.H/12; const g=c.getContext('2d'); g.scale(1/12,1/12);
  g.fillStyle='rgba(180,220,255,0.35)'; M.links.forEach(l=>l.rects.forEach(r=>g.fillRect(r.x,r.y,r.w,r.h))); g.fillStyle='rgba(200,230,255,0.55)'; M.rooms.forEach(r=>g.fillRect(r.x,r.y,r.w,r.h)); mmBase=c;
  const mm=$('#minimap'); mm.width=c.width; mm.height=c.height; }
 function drawMinimap(){ const mm=$('#minimap'), g=mm.getContext('2d'), P=S.P; g.clearRect(0,0,mm.width,mm.height); if(!mmBase) return;
  const jam=S.sab&&S.sab.type==='jam'; g.globalAlpha=jam?0.3:1; g.drawImage(mmBase,0,0); g.globalAlpha=1;
  const dot=(x,y,c,r)=>{ g.fillStyle=c; g.beginPath(); g.arc(x/12,y/12,r,0,7); g.fill(); };
  if(!jam&&P.team==='agent') P.tasks.forEach(i=>{ const s=S.M.stations[i]; dot(s.x,s.y,'#ffd23f',2.6); });
  if(S.sab) sabFixKeys().forEach(k=>{ const p=fixPoint(k); dot(p.x,p.y,'#ff3a3a',3.5); });
  if(S.fx.radarUntil>S.t||P.ghost) S.chars.forEach(c=>{ if(c.alive&&!c.isP) dot(c.x,c.y,CH[look(c)].coat,2.6); });
  if(S.sab&&S.sab.links) S.sab.links.forEach(l=>l.rects.forEach(r=>{ g.fillStyle='rgba(255,40,40,0.8)'; g.fillRect(r.x/12,r.y/12,r.w/12,r.h/12); }));
  dot(P.x,P.y,'#ffffff',3.6); dot(P.x,P.y,P.d.coat,2.4);
  if(jam){ g.fillStyle='#ff6060'; g.font='700 10px sans-serif'; g.fillText('STØY',4,12); } }
 // ---------- SABOTASJEMENY ----------
 function buildSabMenu(){ const m=$('#sabMenu'); m.innerHTML=''; [['blackout','Blackout','Mørkt for agentene'],['lockdown','Sperring','Stenger korridorer'],['alarm','Alarm','Kritisk · fiks på 45 s'],['jam','Kamerastøy','Slår ut kart og CCTV']].forEach(([k,n,d])=>{ const b=el('button','sabopt','<b>'+(S.C.sabNames[k]||n)+'</b><small>'+d+'</small>'); b.onclick=()=>{ if(playerSab(k)) toggleSabMenu(false); else { SFX.fail(); hint(S.sab?'En sabotasje pågår allerede.':'Sabotasje lader ('+Math.ceil(S.pScd)+'s).','warn'); } }; m.appendChild(b); }); }
 function toggleSabMenu(force){ if(!S||!isSab(S.P)) return; const m=$('#sabMenu'); m.hidden= force===false? true : force===true? false : !m.hidden; }
 function sabStarted(s){ const P=S.P; flash(s.type==='alarm'?'#ff2020':'#ff7a20'); hint(isSab(P)? '<b>'+S.C.sabNames[s.type]+'</b> – bruk kaoset' : '<b>'+S.C.sabNames[s.type]+'</b>! '+(s.type==='lockdown'?'Korridorer stengt':'Følg den røde pilen'),'warn'); }
 function sabUpdate(){ hint('Ett panel sikret – ett igjen!','good'); }
 function sabEnded(fixed,by){ if(fixed) hint((by&&by.isP?'Du':by?NM(by.id):'Noen')+' fikset sabotasjen!','good'); }
 function flash(col){ const f=$('#flash'); f.style.background=col; f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); }
 function fade(){ const f=$('#flash'); f.style.background='#000'; f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); }
 function playerDowned(lk){ flash('#ff0000'); const d=$('#downed'); d.innerHTML='<img src="'+pic(lk.id)+'"><div><b>Slått ut av '+lk.name+'</b><br>Du er spøkelse – fullfør oppdragene.</div>'; d.hidden=false; setTimeout(()=>d.hidden=true,3200); $('#ghostTag').hidden=false; closeModal(); }
 function taskDone(st,bonus){ SFX.chime(); if(S.P.tasks.length===0) hint('Alle oppdrag fullført – hvem lyver?','good'); else if(!hintKeys.first2){ hintKeys.first2=1; hint('Strålende! '+S.P.tasks.length+' oppdrag igjen','good'); } }
 // ---------- MINISPILL ----------
 function modalOpen(){ return !!modal; }
 function taskAllowsMove(){ return false; }
 function closeModal(){ if(!modal) return; const m=modal; modal=null; $('#modal').hidden=true; if(m.cleanup) m.cleanup(); if(!m.done&&m.cb) m.cb(false); }
 function openModal(title,sub,build,cb){ closeModal(); const box=$('#modal'); box.hidden=false; $('#mTitle').textContent=title; $('#mSub').textContent=sub||''; const body=$('#mBody'); body.innerHTML=''; modal={cb,done:false,cleanup:null}; const api={ win(){ if(!modal||modal.done) return; modal.done=true; SFX.chime(); body.classList.add('won'); setTimeout(()=>{ const m=modal; if(m){ modal=null; $('#modal').hidden=true; body.classList.remove('won'); if(m.cleanup) m.cleanup(); m.cb(true);} },420); }, body }; modal.api=api; build(body,api); }
 function openTask(st,cb){ openModal(st.name, RN(st.room)+' · '+({hold:'Hold inne',seq:'Trykk i rekkefølge',slider:'Treff den grønne sonen',wires:'Koble like farger',timing:'Stopp i grønt',cipher:'Finn lik kode'}[st.type]), (b,api)=>GAMES[st.type](b,api,{}), cb); }
 function openFix(key,cb){ const s=S.sab; const name=s?S.C.sabNames[s.type]:'Fiks'; const eng=S.P.role==='ingenior'; openModal('Fiks: '+name, eng?'Ingeniør: dobbelt så raskt!':'Hold inne for å reparere', (b,api)=>GAMES.hold(b,api,{dur:eng?0.8:1.6,label:'REPARER'}), cb); }
 const GAMES={
  hold(b,api,o){ const dur=o.dur||2.2; b.innerHTML='<div class="holdring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" class="trk"/><circle cx="60" cy="60" r="52" class="prg" id="hp"/></svg><button class="holdbtn" id="hb">'+(o.label||'HOLD')+'</button></div><div class="mhint">Hold knappen (eller mellomrom) til ringen er full.</div>';
   let v=0,on=false,raf; const hp=b.querySelector('#hp'), L=2*Math.PI*52; hp.style.strokeDasharray=L; hp.style.strokeDashoffset=L;
   const hb=b.querySelector('#hb'); hb.onpointerdown=e=>{ e.preventDefault(); on=true; }; window.addEventListener('pointerup',up); function up(){ on=false; }
   const kd=e=>{ if(e.code==='Space'||e.code==='KeyE'){ on=true; e.preventDefault(); } }, ku=e=>{ if(e.code==='Space'||e.code==='KeyE') on=false; };
   window.addEventListener('keydown',kd); window.addEventListener('keyup',ku);
   let last=performance.now(), tick=0; const step=(ts)=>{ const dt=(ts-last)/1000; last=ts; if(on){ v+=dt/dur; tick+=dt; if(tick>0.15){ tick=0; SFX.tap(); } } else v=Math.max(0,v-dt*0.4); hp.style.strokeDashoffset=L*(1-Math.min(1,v)); hb.classList.toggle('on',on); if(v>=1) return api.win(); raf=requestAnimationFrame(step); }; raf=requestAnimationFrame(step);
   modal.cleanup=()=>{ cancelAnimationFrame(raf); window.removeEventListener('pointerup',up); window.removeEventListener('keydown',kd); window.removeEventListener('keyup',ku); }; modal.auto=()=>api.win(); },
  seq(b,api){ const n=5; let next=1; const area=el('div','seqarea'); b.appendChild(area); b.appendChild(el('div','mhint','Trykk 1 → 5 så raskt du kan.'));
   const pos=[]; for(let i=1;i<=n;i++){ let x,y,ok; let tries=0; do{ x=rnd(8,78); y=rnd(8,70); ok=pos.every(p=>Math.hypot(p[0]-x,p[1]-y)>20); }while(!ok&&tries++<60); pos.push([x,y]); const btn=el('button','seqbtn',String(i)); btn.style.left=x+'%'; btn.style.top=y+'%';
    btn.onpointerdown=e=>{ e.preventDefault(); if(i===next){ btn.classList.add('ok'); SFX.tap(); next++; if(next>n) api.win(); } else { SFX.fail(); area.classList.remove('shake'); void area.offsetWidth; area.classList.add('shake'); next=1; area.querySelectorAll('.ok').forEach(x=>x.classList.remove('ok')); } }; area.appendChild(btn); }
   const kd=e=>{ const d=parseInt(e.key); if(d>=1&&d<=n){ const btn=[...area.children][d-1]; btn.onpointerdown({preventDefault(){}}); } }; window.addEventListener('keydown',kd); modal.cleanup=()=>window.removeEventListener('keydown',kd); modal.auto=()=>api.win(); },
  slider(b,api){ const lo=rnd(15,70), w=14; b.innerHTML='<div class="slwrap"><div class="slzone" style="left:'+lo+'%;width:'+w+'%"></div><input type="range" min="0" max="100" value="'+(lo>45?5:95)+'" class="slr" id="sl"></div><div class="slmeter"><i id="slm"></i></div><div class="mhint">Dra glidebryteren inn i den grønne sonen og hold den der.</div>';
   const sl=b.querySelector('#sl'), m=b.querySelector('#slm'); let held=0,raf,last=performance.now(); const step=ts=>{ const dt=(ts-last)/1000; last=ts; const v=+sl.value; const inz=v>=lo&&v<=lo+w; held= inz? held+dt : Math.max(0,held-dt*2); m.style.width=Math.min(100,held/0.7*100)+'%'; b.querySelector('.slzone').classList.toggle('hit',inz); if(held>=0.7) return api.win(); raf=requestAnimationFrame(step); }; raf=requestAnimationFrame(step);
   const kd=e=>{ if(e.code==='ArrowLeft'||e.code==='KeyA'){ sl.value=+sl.value-3; } if(e.code==='ArrowRight'||e.code==='KeyD'){ sl.value=+sl.value+3; } }; window.addEventListener('keydown',kd);
   modal.cleanup=()=>{ cancelAnimationFrame(raf); window.removeEventListener('keydown',kd); }; modal.auto=()=>api.win(); },
  wires(b,api){ const cols=['#ff4a4a','#ffd23f','#3ad0ff','#7dff6a']; const right=shuffle([0,1,2,3]); b.innerHTML='<div class="wires"><svg id="wsvg"></svg><div class="wl"></div><div class="wr"></div></div><div class="mhint">Trykk en farge til venstre, så samme farge til høyre.</div>';
   const wl=b.querySelector('.wl'), wr=b.querySelector('.wr'), svg=b.querySelector('#wsvg'); let selL=null, done=0; const L=[],Rr=[];
   cols.forEach((c,i)=>{ const d=el('button','wdot'); d.style.background=c; d.onpointerdown=e=>{ e.preventDefault(); if(d.classList.contains('ok')) return; L.forEach(x=>x.classList.remove('sel')); selL=i; d.classList.add('sel'); SFX.tap(); }; wl.appendChild(d); L.push(d); });
   right.forEach(ci=>{ const d=el('button','wdot'); d.style.background=cols[ci]; d.onpointerdown=e=>{ e.preventDefault(); if(selL==null||d.classList.contains('ok')) return; if(ci===selL){ d.classList.add('ok'); L[selL].classList.add('ok'); L[selL].classList.remove('sel'); const a=L[selL].getBoundingClientRect(), bb=d.getBoundingClientRect(), s=svg.getBoundingClientRect(); const ln=document.createElementNS('http://www.w3.org/2000/svg','line'); ln.setAttribute('x1',a.left+a.width/2-s.left); ln.setAttribute('y1',a.top+a.height/2-s.top); ln.setAttribute('x2',bb.left+bb.width/2-s.left); ln.setAttribute('y2',bb.top+bb.height/2-s.top); ln.setAttribute('stroke',cols[ci]); ln.setAttribute('stroke-width','8'); ln.setAttribute('stroke-linecap','round'); svg.appendChild(ln); SFX.click(); selL=null; if(++done===4) api.win(); } else { SFX.fail(); } }; wr.appendChild(d); Rr.push(d); });
   modal.auto=()=>api.win(); },
  timing(b,api){ let hits=0; const zl=rnd(20,65), zw=16; b.innerHTML='<div class="tbar"><div class="tzone" style="left:'+zl+'%;width:'+zw+'%"></div><div class="tneedle" id="tn"></div></div><div class="thits"><i></i><i></i></div><button class="bigtap" id="tstop">STOPP!</button><div class="mhint">Stopp nålen i det grønne feltet to ganger.</div>';
   const tn=b.querySelector('#tn'); let x=0,dir=1,raf,last=performance.now(),freeze=0; const sp=70;
   const step=ts=>{ const dt=(ts-last)/1000; last=ts; if(freeze>0) freeze-=dt; else { x+=dir*sp*dt*(1+hits*0.35); if(x>100){x=100;dir=-1;} if(x<0){x=0;dir=1;} } tn.style.left=x+'%'; raf=requestAnimationFrame(step); }; raf=requestAnimationFrame(step);
   const hit=()=>{ if(freeze>0) return; if(x>=zl-1&&x<=zl+zw+1){ hits++; b.querySelectorAll('.thits i')[hits-1].classList.add('ok'); SFX.click(); freeze=0.35; if(hits>=2) api.win(); } else { SFX.fail(); freeze=0.4; tn.classList.remove('bad'); void tn.offsetWidth; tn.classList.add('bad'); } };
   b.querySelector('#tstop').onpointerdown=e=>{ e.preventDefault(); hit(); }; const kd=e=>{ if(e.code==='Space'||e.code==='KeyE'){ e.preventDefault(); hit(); } }; window.addEventListener('keydown',kd);
   modal.cleanup=()=>{ cancelAnimationFrame(raf); window.removeEventListener('keydown',kd); }; modal.auto=()=>api.win(); },
  cipher(b,api){ let round=0; const mk=()=>{ const A='ABCDEFHJKLMNPRSTUVXZ'; return A[Math.floor(Math.random()*20)]+Math.floor(rnd(1,10))+'-'+Math.floor(rnd(10,99)); };
   const show=()=>{ const target=mk(); const opts=[target]; while(opts.length<4){ let v=target.split(''); const i=pick([0,1,3,4]); v[i]= i===0? 'ABCDEFHJKLMNPRSTUVXZ'[Math.floor(Math.random()*20)] : String(Math.floor(rnd(1,10))); v=v.join(''); if(!opts.includes(v)) opts.push(v); }
    shuffle(opts); b.innerHTML='<div class="cround">Kode '+(round+1)+' av 3</div><div class="ctarget">'+target+'</div><div class="copts"></div><div class="mhint">Finn nøyaktig samme kode.</div>';
    const co=b.querySelector('.copts'); opts.forEach((o,k)=>{ const btn=el('button','copt',o); btn.onpointerdown=e=>{ e.preventDefault(); if(o===target){ SFX.click(); round++; if(round>=3) api.win(); else show(); } else { SFX.fail(); btn.classList.add('bad'); } }; co.appendChild(btn); }); };
   show(); modal.auto=()=>api.win(); },
 };
 // ---------- KRISEMØTE ----------
 let mt=null;
 function showMeeting(m){
  $('#sabMenu').hidden=true; const box=$('#meeting'); box.hidden=false; const P=S.P;
  $('#mtHead').innerHTML= m.body? '<span class="mtbig">KRISEMØTE</span><span class="mtsub">'+NM(m.caller.id)+' fant '+NM(m.body.look)+' i '+RN(m.body.room)+'</span>' : '<span class="mtbig">KRISEMØTE</span><span class="mtsub">'+NM(m.caller.id)+' trykket på knappen</span>';
  const grid=$('#mtGrid'); grid.innerHTML=''; m.sel=null; m.playerVoted=!P.alive; m.lineIdx=0; m.chat=[];
  S.chars.forEach(c=>{ const card=el('button','mcard2'+(c.alive?'':' out')+(c.isP?' me':'')+(isSab(P)&&isSab(c)&&!c.isP?' partner':''),'<img src="'+pic(c.id)+'"><b>'+(NM(c.id)+(c.isP?' (deg)':''))+'</b><small>'+(c.alive?(c.isP?ROLES[c.role].name:VOICE[c.d.pers].tag):c.ejected?'Arrestert':'Slått ut')+'</small><div class="votes"></div>'); card.style.setProperty('--c',c.d.coat); card.dataset.id=c.id;
   card.onclick=()=>{ if(!c.alive||m.playerVoted||c.isP) return; SFX.tap(); m.sel=c.id; $$('.mcard2').forEach(x=>x.classList.toggle('sel',x.dataset.id===c.id)); updVoteBtns(); }; grid.appendChild(card); });
  $('#mtChat').innerHTML=''; $('#mtSkipVotes').innerHTML='';
  $('#btnAccuse').onclick=()=>{ if(!m.sel||m.accused) return; if(S.net){ m.accused=m.sel; NET.accuse(m.sel); updVoteBtns(); return; } const line=playerAccuse(m.sel); if(line) addChat(line); updVoteBtns(); };
  $('#btnVote').onclick=()=>{ if(!m.sel||m.playerVoted) return; castVote(m,m.sel); };
  $('#btnSkip').onclick=()=>{ if(m.playerVoted) return; castVote(m,'skip'); };
  m.time=S.net?75:40; updVoteBtns(); $('#mtSay').hidden=!S.net; $('#mtSayIn').value=''; $('#mtSayIn').disabled=!P.alive; $('#mtSayIn').placeholder=P.alive?'Skriv til de andre…':'Du er ute – du kan bare lese'; $('#mtNote').textContent= P.alive? (S.net?'Chat med de andre, les vitneforklaringene og stem. Møtet avsluttes når alle har stemt.':'Les vitneforklaringene. Velg et kort for å anklage eller stemme.') : 'Du er ute – men du kan se på møtet.';
  clearInterval(meetingTimer); meetingTimer=setInterval(()=>{ if(!S.meeting) return clearInterval(meetingTimer);
   if(m.lineIdx<m.lines.length){ addChat(m.lines[m.lineIdx++]); }
   m.time-=1.15; $('#mtTimer').textContent=Math.max(0,Math.ceil(m.time))+'s';
   if(m.lineIdx>=m.lines.length&&(m.playerVoted||m.time<=0)){ if(!m.playerVoted) castVote(m,'skip'); else maybeTally(); }
  },1150);
  addChat(m.lines[m.lineIdx++]);
  if(typeof NET!=='undefined') NET.meetingUi(m);
  if(window.__fastMeeting){ m.lines.slice(m.lineIdx).forEach(addChat); m.lineIdx=m.lines.length; }
 }
 function castVote(m,t){ m.votes[S.P.id]=t; m.playerVoted=true; SFX.vote(); markVoted(S.P.id); updVoteBtns(); if(S.net) NET.vote(t); maybeTally(); }
 function markVoted(id){ const c=$('.mcard2[data-id="'+id+'"]'); if(c) c.classList.add('voted'); }
 function updVoteBtns(){ const m=S.meeting; if(!m) return; const ok=!!m.sel&&!m.playerVoted&&S.P.alive; $('#btnVote').disabled=!ok; $('#btnAccuse').disabled=!ok||!!m.accused; $('#btnSkip').disabled=m.playerVoted||!S.P.alive; $('#btnVote').textContent=m.sel&&!m.playerVoted?'STEM: '+NM(m.sel):m.playerVoted?'STEMT ✓':'STEM'; }
 function addChat(l){ if(!l) return; const c=CH[l.who]; const row=el('div','chat'+(S&&S.P&&l.who===S.P.id?' me':'')+(l.target?' acc':'')+(l.clueColor?' clue':''),'<img src="'+pic(l.who)+'"><div><b style="color:'+c.coat+'">'+escH(NM(l.who))+'</b><span>'+l.text+'</span></div>'); const box=$('#mtChat'); box.appendChild(row); box.scrollTop=box.scrollHeight; SFX.click(); }
 function maybeTally(){ const m=S.meeting; if(!m||m.tallied||m.lineIdx<m.lines.length) return; if(S.net){ if(S.net.host) NET.hostMaybeTally(m); return; } animTally(m,tallyVotes(m)); }
 function animTally(m,r){ m.tallied=true; clearInterval(meetingTimer);
  $('#btnVote').disabled=true; $('#btnAccuse').disabled=true; $('#btnSkip').disabled=true; $('#mtNote').textContent='Stemmene telles…';
  const entries=Object.entries(m.votes); let i=0; const step=()=>{ if(i>=entries.length){ return setTimeout(()=>reveal(r),900); } const [voter,target]=entries[i++]; const chip=el('img','vchip'); chip.src=pic(voter); chip.title=NM(voter);
   if(target==='skip') $('#mtSkipVotes').appendChild(chip); else { const card=$('.mcard2[data-id="'+target+'"] .votes'); if(card) card.appendChild(chip); } markVoted(voter); SFX.vote(); setTimeout(step, window.__fastMeeting?20:280); }; setTimeout(step,500); }
 function reveal(r){ const box=$('#reveal'); box.hidden=false; const t1=box.querySelector('.rv1'), t2=box.querySelector('.rv2'), im=box.querySelector('img'); SFX.drum();
  const al=S.chars.filter(c=>c.alive&&!(r.ejected&&c===r.ejected)), sabsLeft=r.sabsLeft!=null?r.sabsLeft:al.filter(isSab).length;
  if(r.ejected){ im.src=pic(r.ejected.id); im.hidden=false; t1.textContent=(NM(r.ejected.id)+(r.ejected.isP?' (deg)':''))+' blir arrestert…'; t2.textContent=''; box.className='reveal';
   setTimeout(()=>{ t2.innerHTML= r.wasSab? '…og VAR '+(ROLES[r.ejected.role].name.toUpperCase())+'!<small>Muldvarper igjen: '+sabsLeft+'</small>' : '…og var IKKE muldvarpen.<small>Muldvarper igjen: '+sabsLeft+'</small>'; box.classList.add(r.wasSab?'good':'bad'); SFX.reveal(r.wasSab!==isSab(S.P)); },1500); }
  else { im.hidden=true; t1.textContent= r.tie?'Uavgjort!':'Flertallet hoppet over.'; t2.innerHTML='Ingen ble arrestert.<small>Muldvarper igjen: '+sabsLeft+'</small>'; box.className='reveal'; SFX.reveal(false); }
  setTimeout(()=>{ box.hidden=true; $('#meeting').hidden=true; finishMeeting(); }, window.__fastMeeting?600:4300); }
 function onResume(){ hintKeys.t3=0; if(S.P.ghost&&!$('#ghostTag').hidden===false) $('#ghostTag').hidden=false; }
 // ---------- SLUTT ----------
 function showEnd(res){
  clearInterval(meetingTimer); $('#meeting').hidden=true; $('#reveal').hidden=true; closeModal(); $('#sabMenu').hidden=true;
  const p=Profile.p, L0=Profile.level(); p.games++; if(res.won) p.wins++;
  const T=p.tot; T.tasks+=S.stats.tasks; T.kills+=S.stats.kills; if(res.won){ T.wins++; if(isSab(S.P)) T.sabwins++; }
  const lines=[]; let xp=0, coins=0;
  const add=(x,c,why)=>{ xp+=x; coins+=c; lines.push('<div class="rw"><span>'+why+'</span><b>+'+x+' XP'+(c?' · +'+c+' mynter':'')+'</b></div>'); };
  add(res.won?120:50, res.won?40:15, res.won?'Seier':'Innsats');
  const agg={}; Profile.pend.forEach(q=>{ agg[q.why]=(agg[q.why]||0)+q.x; }); Object.entries(agg).forEach(([w,x])=>add(x,Math.round(x/5),w));
  if(S.stats.correctVotes) add(25*S.stats.correctVotes,10*S.stats.correctVotes,'Riktig stemme');
  if(Profile.dailyCity()===S.city&&!p.daily[Profile.today()]){ p.daily[Profile.today()]=1; T.dailies++; add(100,40,'Dagens oppdrag ('+S.C.name+')'); }
  let badge=''; if(res.won&&!p.badges[S.city]){ p.badges[S.city]=1; badge='<div class="badgeNew">Nytt bymerke: <b>'+S.C.name+'</b>!</div>'; }
  let chest=null, bonusTxt=''; if(Math.random()<0.4){ const pool=[]; const st=TITLES.filter(t=>t.surprise&&!p.titles.includes(t.id)); if(st.length) pool.push(()=>{ const t=pick(st); p.titles.push(t.id); bonusTxt='Sjelden tittel: «'+t.name+'»'; }); pool.push(()=>{ coins+=60; bonusTxt='+60 mynter'; }); const fa=ITEMS.filter(i=>i.price&&!Profile.owns(i)); if(fa.length) pool.push(()=>{ chest=pick(fa); }); pick(pool)(); }
  p.xp+=xp; p.coins+=coins; const L1=Profile.level(); const un=Profile.checkUnlocks();
  if(chest&&!Profile.owns(chest)){ Profile.give(chest); un.items.push({it:chest,why:'Overraskelseskiste'}); }
  Profile.save();
  const nextGoal = !res.won? 'Prøv igjen – eller bytt rolle for en ny vri!' : !p.badges.tokyo||!p.badges.paris||!p.badges.newyork||!p.badges.london ? 'Neste mål: vinn i '+CITIES[CITY_ORDER.find(k=>!p.badges[k])].name+' for neste bymerke.' : 'Neste mål: nå nivå '+(L1+1)+' for flere skatter.';
  const e=$('#end'); e.hidden=false; e.className='screen end '+(res.won?'won':'lost');
  e.querySelector('.etitle').textContent=res.won?'SEIER!':'TAP';
  e.querySelector('.ereason').textContent=res.reason;
  const sabs=S.chars.filter(isSab).map(c=>NM(c.id)+(c.isP?' (deg)':'')+' ('+ROLES[c.role].name+')').join(' og ');
  e.querySelector('.ereveal').innerHTML='Muldvarpene var: <b>'+sabs+'</b>';
  const nu=un.items;
  e.querySelector('.erewards').innerHTML=lines.join('')+badge+(L1>L0?'<div class="lvlup">NIVÅ OPP! Du er nå nivå '+L1+' – '+Profile.rank(L1)+'</div>':'')+(bonusTxt?'<div class="unl">Bonus: '+bonusTxt+'</div>':'')+(un.titles.length?'<div class="unl">Ny tittel: «'+un.titles.map(t=>t.name).join('», «')+'»</div>':'')+(nu.length?'<div class="chest"><div class="chestIcon"></div><div><b>Nytt låst opp!</b><br><small>Belønningskiste – klar i garderoben</small></div></div><div class="newitems"></div>':'');
  const box=e.querySelector('.newitems'); if(box) nu.forEach((x,i)=>{ const catN=CATS.find(c=>c.id===x.it.cat).name; const c=el('div','nit','<canvas width="96" height="96"></canvas><b>'+x.it.name+'</b><small>'+catN+' · '+x.why+'</small>'); c.style.animationDelay=(0.3+i*0.2)+'s'; box.appendChild(c); itemThumb(c.querySelector('canvas'),x.it,CH[S.P.id],Profile.equipCfg()); });
  const wb=$('#eWardrobe'); wb.textContent=nu.length?'ÅPNE GARDEROBE':'GARDEROBE'; wb.classList.toggle('glow',nu.length>0);
  e.querySelector('.enext').textContent=nextGoal;
  const x0=Profile.lvlXp(L1), x1=Profile.lvlXp(L1+1); e.querySelector('.exp i').style.width=Math.round((p.xp-x0)/(x1-x0)*100)+'%'; e.querySelector('.exptxt').textContent='Nivå '+L1+' · '+Profile.rank(L1)+' · '+p.coins+' mynter';
  if(res.won) SFX.win(); else SFX.fail();
  if(nu.length) setTimeout(()=>SFX.chime(),700);
  $('#hud').hidden=true; $('#eLobby').hidden=true; ['#eAgain','#eNext'].forEach(q=>$(q).hidden=false);
  if(S.net) NET.onEndShown();
 }
 // ---------- GARDEROBE ----------
 const wChar=()=>CH[sel.charId||Profile.p.last.charId||'vera'];
 function openWardrobe(tab){ const w=$('#wardrobe'); const p=Profile.p; if(tab) wTab=tab; else if(p.newItems.length&&ITEM_BY_KEY[p.newItems[0]]) wTab=ITEM_BY_KEY[p.newItems[0]].cat; w.hidden=false; $('#wMsg').textContent=''; renderWardrobe(); startPreview(); }
 function closeWardrobe(){ cancelAnimationFrame(wRaf); $('#wardrobe').hidden=true; Profile.p.newItems=[]; Profile.p.last.charId=sel.charId||Profile.p.last.charId; Profile.save(); if(!$('#menu').hidden) buildMenu(); }
 function wMsg(t){ $('#wMsg').textContent=t; }
 function renderWardrobe(){
  const p=Profile.p, w=$('#wardrobe'), look=wChar();
  w.querySelector('.wcoins').innerHTML='<span class="coin"></span><b>'+p.coins+'</b> mynter · nivå '+Profile.level();
  $('#wChName').textContent=look.name;
  const tabs=w.querySelector('.wtabs'); tabs.innerHTML='';
  [...CATS,{id:'title',name:'Titler',icon:'★'}].forEach(c=>{ const nn=p.newItems.filter(k=>k.indexOf(c.id+':')===0).length; const b=el('button','wtab'+(wTab===c.id?' on':''),'<span>'+c.icon+'</span><em>'+c.name+'</em>'+(nn?'<i class="nb">'+nn+'</i>':'')); b.onclick=()=>{ wTab=c.id; SFX.tap(); wMsg(''); renderWardrobe(); }; tabs.appendChild(b); });
  const grid=w.querySelector('.wgrid'); grid.innerHTML='';
  if(wTab==='title'){ TITLES.forEach(t=>{ const own=p.titles.includes(t.id); if(!own&&t.surprise) return; const b=el('button','wit wtitle'+(p.title===t.id?' on':'')+(own?'':' locked'),'<b>'+t.name+'</b><small>'+(own?(p.title===t.id?'I bruk':'Velg'):'Nivå '+t.lvl)+'</small>'); b.onclick=()=>{ if(!own){ SFX.fail(); return wMsg('Låses opp på nivå '+t.lvl); } p.title=t.id; Profile.save(); SFX.tap(); renderWardrobe(); }; grid.appendChild(b); }); return; }
  ITEMS.filter(it=>it.cat===wTab).forEach(it=>{ const key=ITEM_KEY(it), own=Profile.owns(it), on=p.eq[it.cat]===it.id&&own, isNew=p.newItems.includes(key);
   const afford=!own&&it.price&&p.coins>=it.price;
   const st= own? (on?'I bruk':'Bruk') : it.price? '<span class="coin sm"></span>'+it.price+(afford?' · Kjøp':'') : '🔒 '+Profile.lockText(it).split(' (')[0];
   const card=el('button','wit'+(on?' on':'')+(own?'':' locked')+(afford?' afford':'')+(isNew?' isnew':''),'<canvas width="88" height="88"></canvas><b>'+it.name+'</b><small>'+st+'</small>'+(isNew?'<em class="tagnew">NY</em>':''));
   itemThumb(card.querySelector('canvas'),it,look,p.eq);
   card.onclick=()=>{ if(own){ p.eq[it.cat]=it.id; Profile.save(); SFX.tap(); wMsg(it.desc||''); renderWardrobe(); return; }
    if(afford){ p.coins-=it.price; Profile.give(it); p.eq[it.cat]=it.id; p.newItems=p.newItems.filter(k=>k!==key); Profile.save(); SFX.coin(); wMsg('Kjøpt: '+it.name+'!'); renderWardrobe(); return; }
    SFX.fail(); card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake');
    const lt=Profile.lockText(it); wMsg(it.price? 'Mangler '+(it.price-p.coins)+' mynter'+(lt?' – eller lås opp: '+lt:'') : 'Låses opp: '+lt); };
   grid.appendChild(card); });
 }
 function startPreview(){ cancelAnimationFrame(wRaf); const cv=$('#wPrev'); hiDPI(cv); const g=cv.getContext('2d'); const pv={x:0,y:0,face:1,petS:null}; let ph=0, mvA=0, fsm=1, t0=performance.now(), last=t0;
  const step=ts=>{ if($('#wardrobe').hidden) return; const dt=Math.min(0.05,(ts-last)/1000); last=ts; const t=(ts-t0)/1000, cyc=t%9; let walking=false;
   if(cyc<3){ walking=true; pv.face=1; } else if(cyc>=4.5&&cyc<7.5){ walking=true; pv.face=-1; }
   if(walking){ pv.x+=pv.face*dt*11; ph+=dt*11; } pv.x=clamp(pv.x,-13,13); mvA+=((walking?1:0)-mvA)*Math.min(1,dt*10); fsm+=(pv.face-fsm)*Math.min(1,dt*14);
   const cfg=Profile.equipCfg(), pt=cfg.pet!=='none'?cfg.pet:null; if(pt) petUpdate(pv,dt,pt);
   const W=cv.width,H=cv.height; g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,W,H);
   const Z=W/108, gy=H-30; const rg=g.createRadialGradient(W/2,gy,4,W/2,gy,W*0.46); rg.addColorStop(0,'rgba(255,207,107,0.35)'); rg.addColorStop(1,'rgba(255,207,107,0)'); g.fillStyle=rg; g.beginPath(); g.ellipse(W/2,gy,W*0.46,26,0,0,7); g.fill();
   g.setTransform(Z,0,0,Z,W/2+12*Z,gy);
   const items=[{y:0,f:1}]; if(pt&&pv.petS) items.push({y:pv.petS.y,p:1}); items.sort((a,b)=>a.y-b.y);
   items.forEach(it=>{ if(it.p) drawPet(g,pt,pv.petS.x,pv.petS.y,{face:pv.petS.face,phase:pv.petS.phase,moving:pv.petS.moving,t:t}); else drawFigure(g,pv.x,0,wChar(),{face:fsm,phase:ph,moving:walking,mvAmt:mvA,outfit:cfg.outfit,hat:cfg.hat,acc:cfg.acc,t:t}); });
   wRaf=requestAnimationFrame(step); };
  wRaf=requestAnimationFrame(step); }
 // ---------- KONTROLLER ----------
 function bindControls(){
  const jz=$('#joyzone'), base=$('#joyBase'), knob=$('#joyKnob'); let jid=null, ox=0, oy=0;
  jz.addEventListener('pointerdown',e=>{ if(!S||S.phase!=='play') return; SFX.init(); jid=e.pointerId; jz.setPointerCapture(jid); ox=e.clientX; oy=e.clientY; const rc=jz.getBoundingClientRect(); base.style.left=(ox-rc.left)+'px'; base.style.top=(oy-rc.top)+'px'; base.style.margin='-60px 0 0 -60px'; base.classList.add('on'); knob.style.transform='translate(-50%,-50%)'; });
  jz.addEventListener('pointermove',e=>{ if(e.pointerId!==jid) return; let dx=e.clientX-ox, dy=e.clientY-oy; const l=Math.hypot(dx,dy), mx=55; if(l>mx){ dx=dx/l*mx; dy=dy/l*mx; } joy.x=dx/mx; joy.y=dy/mx; knob.style.transform='translate(calc(-50% + '+dx+'px),calc(-50% + '+dy+'px))'; });
  const end=e=>{ if(e.pointerId!==jid) return; jid=null; joy.x=0; joy.y=0; base.classList.remove('on'); knob.style.transform='translate(-50%,-50%)'; }; jz.addEventListener('pointerup',end); jz.addEventListener('pointercancel',end);
  const tapBtn=(id,fn)=>{ const b=$(id); b.addEventListener('pointerdown',e=>{ e.preventDefault(); e.stopPropagation(); fn(); }); };
  tapBtn('#btnUse',()=>playerUse()); tapBtn('#btnKill',()=>playerKill()); tapBtn('#btnAbility',()=>playerAbility()); tapBtn('#btnSab',()=>toggleSabMenu());
  $('#btnMute').onclick=()=>{ SFX.init(); const m=SFX.toggle(); $('#btnMute').innerHTML=m?ICONS.mute:ICONS.sound; }; $('#btnMute').innerHTML=SFX.muted?ICONS.mute:ICONS.sound;
  $('#btnMenu').innerHTML=ICONS.menu; $('#btnMenu').onclick=()=>{ $('#pause').hidden=false; };
  $('#btnResume').onclick=()=>{ $('#pause').hidden=true; }; $('#btnQuit').onclick=()=>{ $('#pause').hidden=true; SFX.stopAmbient(); if(S) S.phase='end'; $('#hud').hidden=true; if(S&&S.net) NET.leave(); toMenu(); };
  $('#mClose').onclick=()=>closeModal();
  $('#playNow').onclick=()=>{ if(NET.mode==='online') NET.quick(); else start(); }; $('#playNow2').onclick=()=>start();
  $('#btnWardrobe').onclick=()=>openWardrobe(); $('#btnWardrobe2').onclick=()=>openWardrobe(); $('#eWardrobe').onclick=()=>openWardrobe(); $('#wClose').onclick=closeWardrobe; $('#wDone').onclick=closeWardrobe;
  const cyc=d=>{ const i=CHARS.findIndex(c=>c.id===wChar().id); sel.charId=CHARS[(i+d+CHARS.length)%CHARS.length].id; SFX.tap(); renderWardrobe(); }; $('#wPrevCh').onclick=()=>cyc(-1); $('#wNextCh').onclick=()=>cyc(1);
  $('#tlHead').onclick=()=>{ tlCollapsed=!tlCollapsed; $('#tasklist').classList.toggle('collapsed',tlCollapsed); }; $('#minimap').onclick=()=>$('#minimap').classList.toggle('big');
  $('#eAgain').onclick=()=>start(); $('#eNext').onclick=()=>{ sel.city=CITY_ORDER[(CITY_ORDER.indexOf(sel.city)+1)%4]; start(); }; $('#eMenu').onclick=()=>toMenu();
  ['use','kill','sab'].forEach(k=>{ const b=$('#btn'+{use:'Use',kill:'Kill',sab:'Sab'}[k]); b.querySelector('.ic').innerHTML=ICONS[k==='use'?'use':k]; });
  $('#btnKill .lb').textContent='SLÅ UT'; $('#btnSab .lb').textContent='SABOTASJE';
 }
 function toMenu(){ $('#end').hidden=true; $('#hud').hidden=true; $('#menu').hidden=false; buildMenu(); }
 return { intro, addChat, markVoted, animTally, startOnline, stopMeeting(){ clearInterval(meetingTimer); }, openWardrobe, buildMenu, bindControls, onMatchStart, frame, hint, modalOpen, taskAllowsMove, closeModal, openTask, openFix, showMeeting, onResume, showEnd, sabStarted, sabUpdate, sabEnded, toggleSabMenu, playerDowned, taskDone, fade, flash, toMenu, start,
  test:{ autoTask(){ if(modal&&modal.auto){ modal.auto(); return true;} return false; }, get modal(){return modal;}, sel:()=>sel, setSel(o){ Object.assign(sel,o); } } };
})();

window.addEventListener('load',()=>{
 Profile.load();
 const imgs=['cover',...CITY_ORDER.map(k=>CITIES[k].img),...['floor-tokyo','floor-paris','floor-newyork','floor-london'],...CHARS.map(c=>'char-'+c.id)];
 loadImages(imgs,()=>{ document.getElementById('loading').hidden=true; document.getElementById('menu').hidden=false; UI.buildMenu(); NET.init(); });
 initEngine(); UI.bindControls();
});
