// Shadow Cities – online flerspiller (Cloudflare Durable Objects + WebSockets), vertsstyrt simulering
'use strict';
const NET=(()=>{
 const QS=new URLSearchParams(location.search);
 const SRV=QS.get('srv')||'https://byjakt-online.kimhalmoy-6c0526.workers.dev';
 const WSS=SRV.replace(/^http/,'ws');
 let pid=sessionStorage.getItem('bj_pid'); if(!pid){ pid=Math.random().toString(36).slice(2,10); sessionStorage.setItem('bj_pid',pid); }
 let lobbyChat=[], quickI=0, note='', ws=null, me=null, lobby=null, code=null, pingI=0, snapI=0, meI=0, roomsI=0, inAcc=0, joining=false, inMatch=false, lbRaf=0, profT=0, leaving=false;
 const api={ mode:localStorage.getItem('byjakt_mode')==='online'?'online':'solo' };
 const $=s=>document.querySelector(s);
 const isHost=()=>!!(lobby&&me&&lobby.host===me);
 const byPid=p=>S&&S.chars.find(c=>c.pid===p);
 const byId=id=>S&&S.chars.find(c=>c.id===id);
 const r1=v=>Math.round(v*10)/10;
 // jevn bevegelse: buffer med tidsstempler, tegnes ~110 ms bak sanntid
 const DELAY=110;
 function pushBuf(c,x,y){ const t=performance.now(); const b=c.nb||(c.nb=[]); b.push({t,x,y}); if(b.length>14) b.shift(); }
 function interp(c){ const b=c.nb; if(!b||!b.length) return; const rt=performance.now()-DELAY, L=b[b.length-1];
  if(rt>=L.t){ c.x=L.x; c.y=L.y; return; } let i=b.length-1; while(i>0&&b[i-1].t>rt) i--; if(i===0){ c.x=b[0].x; c.y=b[0].y; return; }
  const a=b[i-1], z=b[i]; if(Math.hypot(z.x-a.x,z.y-a.y)>220){ c.x=z.x; c.y=z.y; return; } const k=(rt-a.t)/((z.t-a.t)||1); c.x=a.x+(z.x-a.x)*k; c.y=a.y+(z.y-a.y)*k; }
 function status(t,err){ const e=$('#onStatus'); if(!e) return; e.textContent=t||''; e.classList.toggle('err',!!err); }
 function inviteLink(c){ const base=location.hostname.endsWith('github.io')||location.protocol==='file:'?'https://kimhalmoy-hash.github.io/byjakt-web/':location.origin+location.pathname; return base+'?rom='+c; }
 function safeCfg(c){ const out={}; CATS.forEach(k=>{ const v=c&&c[k.id]; out[k.id]=ITEM_BY_KEY[k.id+':'+v]?v:(k.id==='outfit'?'classic':'none'); }); return out; }
 function myProfile(){ const sel=UI.test.sel(); return {name:playerName(sel.charId),charId:sel.charId||'vera',cfg:Profile.equipCfg()}; }
 function send(m){ if(ws&&ws.readyState===1) ws.send(JSON.stringify(m)); }
 function g(d,to){ send({t:'g',d,to}); }
 function toChar(c,d){ if(c&&c.pid) g(d,c.pid); }

 // ---------- MENY ----------
 function onMenu(){
  const inp=$('#pName'); if(!inp) return; const sel=UI.test.sel();
  if(document.activeElement!==inp) inp.value=Profile.p.name||''; inp.placeholder=CH[sel.charId||'vera'].name+' (standard)';
  document.querySelectorAll('#modesw .mode').forEach(b=>b.classList.toggle('on',b.dataset.mode===api.mode));
  const on=api.mode==='online';
  const gm=sel.gm||'classic'; document.querySelectorAll('#gmodes .gmode').forEach(b=>b.classList.toggle('on',b.dataset.gm===gm));
  $('#soloOpts').hidden=on||gm!=='classic'; $('#onlineBox').hidden=!on; $('#playNow2').hidden=on;
  $('#hChars').textContent=(on||gm!=='classic'?'2':'4')+' · Velg figur';
  $('#playNow').textContent=on?'SPILL ONLINE ▶':'SPILL NÅ ▶';
  $('#quickinfo').textContent= on? CITIES[sel.city].name+' · '+{classic:'Muldvarp',br:'Battle Royale',team:'Lagkamp 4v4'}[gm]+' · Online · '+playerName(sel.charId)+' ('+CH[sel.charId].name+')' : gm!=='classic'? CITIES[sel.city].name+' · '+{classic:'Muldvarp',br:'Battle Royale',team:'Lagkamp 4v4'}[gm]+' · Solo mot KI · '+playerName(sel.charId) : CITIES[sel.city].name+' · '+(sel.side==='agent'?'Agent':'Sabotør')+' · '+ROLES[sel.role].name+' · '+playerName(sel.charId);
  if(on) startRoomsPoll(); else stopRoomsPoll();
 }
 function bindMenu(){
  const inp=$('#pName');
  inp.addEventListener('input',()=>{ const v=cleanName(inp.value); Profile.p.name=v; Profile.save(); $('#pNameOk').textContent=v?'✓ lagret':''; clearTimeout(profT); profT=setTimeout(()=>{ $('#pNameOk').textContent=''; if(ws) send(Object.assign({t:'prof'},myProfile())); },900); const sel=UI.test.sel(); $('#quickinfo').textContent=$('#quickinfo').textContent.replace(/·[^·]*$/,'· '+playerName(sel.charId)); });
  inp.addEventListener('blur',()=>{ inp.value=cleanName(inp.value); UI.buildMenu(); });
  inp.addEventListener('keydown',e=>{ e.stopPropagation(); if(e.key==='Enter') inp.blur(); });
  document.querySelectorAll('#modesw .mode').forEach(b=>b.onclick=()=>{ SFX.init(); SFX.tap(); api.mode=b.dataset.mode; localStorage.setItem('byjakt_mode',api.mode); UI.buildMenu(); });
  $('#onCreate').onclick=()=>createRoom();
  document.querySelectorAll('#gmodes .gmode').forEach(b=>b.onclick=()=>{ SFX.init(); SFX.tap(); UI.test.setSel({gm:b.dataset.gm}); Profile.p.last.gm=b.dataset.gm; Profile.save(); UI.buildMenu(); });
  $('#lbChatForm').addEventListener('submit',e=>{ e.preventDefault(); const i=$('#lbChatIn'); const t=i.value.trim(); if(!t) return; send({t:'chat',ch:'lobby',text:t}); i.value=''; });
  $('#lbChatIn').addEventListener('keydown',e=>e.stopPropagation());
  $('#onJoin').onclick=()=>{ const c=($('#onCode').value||'').toUpperCase().replace(/[^A-Z0-9]/g,''); if(c.length!==5) return status('Romkoden har 5 tegn.',true); join(c); };
  $('#onCode').addEventListener('keydown',e=>{ e.stopPropagation(); if(e.key==='Enter') $('#onJoin').click(); });
  $('#onQuick').onclick=()=>quick();
  $('#lbLeave').onclick=()=>{ leave(); };
  $('#lbCopy').onclick=()=>copyLink();
  $('#lbStart').onclick=()=>hostStart();
  $('#lbPub').onchange=()=>{ if(isHost()) send({t:'cfg',pub:$('#lbPub').checked}); };
  $('#eLobby').onclick=()=>backToLobby();
  $('#mtSay').addEventListener('submit',e=>{ e.preventDefault(); const i=$('#mtSayIn'); const t=i.value.trim(); if(!t||!S||!S.meeting) return; if(S.P.alive) send({t:'chat',text:t}); else send({t:'gchat',text:t}); i.value=''; });
  $('#mtSayIn').addEventListener('keydown',e=>e.stopPropagation());
 }
 let roomsBusy=false;
 function startRoomsPoll(){ if(roomsI) return; refreshRooms(); roomsI=setInterval(()=>{ if($('#menu').hidden||api.mode!=='online') return; refreshRooms(); },4000); }
 function stopRoomsPoll(){ clearInterval(roomsI); roomsI=0; }
 async function refreshRooms(){ if(roomsBusy) return; roomsBusy=true; try{ const r=await fetch(SRV+'/rooms'); const d=await r.json(); renderRooms(d.rooms||[]); }catch(e){ renderRooms(null); } roomsBusy=false; }
 function renderRooms(list){ const box=$('#onList'); if(!box) return; box.innerHTML='';
  if(list===null){ box.innerHTML='<div class="onempty">Får ikke kontakt med serveren akkurat nå.</div>'; return; }
  if(!list.length){ box.innerHTML='<div class="onempty">Ingen åpne rom akkurat nå – opprett et eller trykk Hurtigspill.</div>'; return; }
  list.forEach(r=>{ const C=CITIES[r.city]||CITIES.tokyo; const b=document.createElement('button'); b.className='onroom'; b.innerHTML='<img src="assets/'+C.img+'.jpg" alt=""><div><b>'+escH(r.host||'Rom')+' sitt rom</b><small>'+{classic:'Muldvarp',br:'Battle Royale',team:'Lagkamp 4v4'}[r.mode||'classic']+' · '+C.name+' · kode '+r.code+'</small></div><em>'+r.n+'/8</em>'; b.onclick=()=>join(r.code); box.appendChild(b); }); }
 async function createRoom(pub){ if(joining) return; SFX.init(); SFX.tap(); const sel=UI.test.sel(); status('Oppretter rom…'); joining=true;
  try{ const r=await fetch(SRV+'/create',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({city:sel.city,mode:sel.gm||'classic',pub:pub!=null?pub:$('#onPub').checked})}); const d=await r.json(); if(!d.code) throw new Error(d.error||'feil'); joining=false; join(d.code); }
  catch(e){ joining=false; status('Klarte ikke å opprette rom. Prøv igjen.',true); } }
 async function quick(){ SFX.init(); status('Leter etter et åpent rom…'); try{ const r=await fetch(SRV+'/rooms'); const d=await r.json(); const rm=(d.rooms||[])[0]; if(rm) return join(rm.code); }catch(e){} createRoom(true); }

 // ---------- TILKOBLING ----------
 function join(c){
  note='';
  if(joining&&ws) return; c=String(c).toUpperCase(); if(ws){ leaving=true; try{ws.close();}catch(e){} ws=null; }
  joining=true; leaving=false; code=c; lobbyChat=[]; status('Kobler til rom '+c+'…'); me=null; lobby=null;
  let sock; try{ sock=new WebSocket(WSS+'/ws/'+c); }catch(e){ joining=false; return status('Klarte ikke å koble til.',true); }
  ws=sock;
  sock.onopen=()=>{ send(Object.assign({t:'hello',pid},myProfile())); clearInterval(pingI); pingI=setInterval(()=>send({t:'ping'}),25000); };
  sock.onmessage=e=>{ let m; try{ m=JSON.parse(e.data); }catch(er){ return; } try{ onMsg(m); }catch(er){ console.warn('net',er); } };
  sock.onclose=()=>{ if(ws!==sock) return; ws=null; joining=false; clearInterval(pingI); stopGameTimers(); const wasIn=inMatch||!$('#lobby').hidden; if(leaving){ leaving=false; return; }
   if(wasIn){ endLocalMatch(); $('#lobby').hidden=true; UI.toMenu(); status('Forbindelsen til rommet ble brutt.',true); } };
 }
 function leave(){ leaving=true; stopGameTimers(); if(ws){ try{ ws.close(); }catch(e){} } ws=null; lobby=null; me=null; joining=false; cancelAnimationFrame(lbRaf);
  if(inMatch){ endLocalMatch(); } $('#lobby').hidden=true; $('#hud').hidden=true; $('#end').hidden=true; UI.toMenu(); status(''); }
 function endLocalMatch(){ inMatch=false; stopGameTimers(); if(S){ S.phase='end'; if(S.sab&&S.sab.links) S.sab.links.forEach(l=>l.blocked=false); } SFX.stopAmbient(); UI.stopMeeting(); UI.closeModal(); ['#meeting','#reveal','#sabMenu','#downed','#intro','#hud','#modal'].forEach(q=>{ const e=$(q); if(e) e.hidden=true; }); const nb=$('#netBadge'); if(nb) nb.hidden=true; }
 function stopGameTimers(){ clearInterval(snapI); clearInterval(meI); snapI=meI=0; }

 function onMsg(m){
  switch(m.t){
   case 'err': status(m.msg,true); joining=false; if(!$('#lobby').hidden){ $('#lobby').hidden=true; UI.toMenu(); } return;
   case 'welcome': me=m.id; joining=false; status(''); lobbyChat=(m.hist||[]).slice(-30); return;
   case 'gchat': onGChat(m); return;
   case 'lobby': lobby=m; if(m.state==='lobby'&&!inMatch){ if($('#end').hidden) showLobby(); } else if(inMatch) updBadge(); return;
   case 'left': onLeft(m); return;
   case 'abort': if(inMatch){ endLocalMatch(); } note=m.msg; showLobby(); return;
   case 'chat': onChat(m); return;
   case 'g': if(m.from) onHostMsg(m.from,m.d||{}); else onClientMsg(m.d||{}); return;
  }
 }
 function onLeft(m){
  if(inMatch&&S&&S.net){ const c=byPid(m.id); if(c){ if(S.net.host){ c.hum=false; c.remote=false; c.path=[]; c.dest=null; c.workSt=null; c.wait=0.5; c.speed=BOT_SPEED; }
   c.nm=(c.nm||c.d.name)+' (KI)'; UI.hint(escH(m.name)+' mistet forbindelsen'+(S.net.host?' – KI tar over':''),'warn'); } }
  if(m.hostLeft&&!inMatch) note=m.name+' (vert) forlot rommet – ny vert er valgt.';
 }

 // ---------- LOBBY ----------
 function showLobby(){
  if(!lobby) return; const L=lobby; $('#menu').hidden=true; $('#end').hidden=true; $('#hud').hidden=true; $('#lobby').hidden=false; stopRoomsPoll();
  $('#lbCode').textContent=L.code; $('#lbLink').textContent=inviteLink(L.code);
  const host=isHost(), n=L.players.length;
  $('#lbInfo').innerHTML='<b>'+{classic:'Muldvarp',br:'Battle Royale',team:'Lagkamp 4v4'}[L.mode||'classic']+'</b> · <b>'+CITIES[L.city].name+'</b> · '+(L.pub?'Offentlig rom':'Privat rom')+' · '+n+'/8 spillere'+(n<8?' · <span style="color:#a99fc0">'+(8-n)+' plass'+(8-n===1?'':'er')+' fylles med KI-figurer</span>':'');
  const box=$('#lbPlayers'); box.innerHTML=''; const cvs=[];
  L.players.forEach(p=>{ const c=CH[p.charId]||CH.vera; const d=document.createElement('div'); d.className='lbp'+(p.id===me?' me':''); d.style.setProperty('--c',c.coat);
   d.innerHTML='<canvas width="180" height="180"></canvas><img class="port" src="assets/char-'+c.id+'.jpg" alt=""><b>'+escH(p.name)+(p.id===me?' (deg)':'')+'</b><small>'+c.name+'</small>'+(p.id===L.host?'<span class="crown">VERT</span>':'');
   box.appendChild(d); hiDPI(d.querySelector('canvas')); cvs.push({cv:d.querySelector('canvas'),look:c,cfg:safeCfg(p.cfg),ph:Math.random()*6}); });
  for(let i=n;i<Math.min(8,Math.max(4,n+1));i++){ const d=document.createElement('div'); d.className='lbp bot'; d.innerHTML='<canvas width="180" height="180"></canvas><b>KI-figur</b><small>ledig plass</small>'; box.appendChild(d); }
  const cb=$('#lbCities'); cb.innerHTML=''; CITY_ORDER.forEach(k=>{ const b=document.createElement('button'); b.className='lbcity'+(L.city===k?' on':''); b.textContent=CITIES[k].name; b.disabled=!host; b.onclick=()=>{ SFX.tap(); send({t:'cfg',city:k}); }; cb.appendChild(b); });
  const mb=$('#lbModes'); mb.innerHTML=''; ['classic','br','team'].forEach(k=>{ const b=document.createElement('button'); b.className='lbmode'+((L.mode||'classic')===k?' on':''); b.textContent={classic:'Muldvarp',br:'Battle Royale',team:'Lagkamp 4v4'}[k]; b.disabled=!host; b.onclick=()=>{ SFX.tap(); send({t:'cfg',mode:k}); }; mb.appendChild(b); });
  renderLobbyChat();
  $('#lbPub').checked=!!L.pub; $('#lbPub').disabled=!host;
  const st=$('#lbStart'); st.hidden=!host; st.disabled=n<1; st.textContent=n>=2?'START KAMP ▶':'START MED KI ▶';
  $('#lbNote').textContent= note? note : host? (n<2?'Del koden eller lenken med venner. Du kan også teste alene med KI-figurer.':'Klar! Trykk Start kamp – tomme plasser fylles med KI.') : 'Venter på at verten starter kampen…';
  cancelAnimationFrame(lbRaf); const t0=performance.now();
  const draw=ts=>{ if($('#lobby').hidden) return; const t=(ts-t0)/1000; cvs.forEach(o=>{ const g=o.cv.getContext('2d'), W=o.cv.width, H=o.cv.height; g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,W,H); const Z=W/118; g.setTransform(Z,0,0,Z,W/2+8*Z,H-16*Z); drawFigure(g,0,0,o.look,{face:1,phase:0,moving:false,mvAmt:0,outfit:o.cfg.outfit,hat:o.cfg.hat,acc:o.cfg.acc,t:t+o.ph}); if(o.cfg.pet!=='none') drawPet(g,o.cfg.pet,-34,4,{face:1,phase:t*2,moving:false,t:t+o.ph}); }); lbRaf=requestAnimationFrame(draw); };
  lbRaf=requestAnimationFrame(draw);
 }
 function renderLobbyChat(){ const box=$('#lbChatLog'); if(!box) return; box.innerHTML=lobbyChat.length?lobbyChat.map(m=>'<div class="'+(m.from===me?'me':'')+'"><b>'+escH(m.name)+':</b>'+escH(m.text)+'</div>').join(''):'<div class="sys">Ingen meldinger ennå – si hei mens dere venter!</div>'; box.scrollTop=box.scrollHeight; }
 async function copyLink(){ const l=inviteLink(lobby.code); let ok=false; try{ await navigator.clipboard.writeText(l); ok=true; }catch(e){ try{ const r=document.createRange(); r.selectNode($('#lbLink')); getSelection().removeAllRanges(); getSelection().addRange(r); ok=document.execCommand('copy'); }catch(e2){} }
  $('#lbCopy').textContent=ok?'Kopiert! ✓':'Marker lenken under'; SFX.tap(); setTimeout(()=>$('#lbCopy').textContent='Kopier invitasjonslenke',1800); }
 function backToLobby(){ $('#end').hidden=true; if(isHost()) send({t:'lobby'}); if(lobby) showLobby(); else UI.toMenu(); }

 // ---------- VERT: START ----------
 function hostStart(){
  if(!isHost()||!lobby||inMatch) return; SFX.init(); note='';
  const humans=lobby.players.map(p=>({pid:p.id,name:p.name,charId:p.charId,cfg:safeCfg(p.cfg),me:p.id===me}));
  send({t:'start'});
  inMatch=true; cancelAnimationFrame(lbRaf);
  if(lobby.mode==='br'||lobby.mode==='team'){ UI.startOnline(()=>ARENA.start({gm:lobby.mode,city:lobby.city,humans,net:{host:true},forceTeams:window.__bjForceTeams})); ARENA.sendStarts(); stopGameTimers(); snapI=setInterval(sendSnap,1000/15); updBadge(); return; }
  UI.startOnline(()=>startMatch({city:lobby.city,humans,net:{host:true},forceRoles:window.__bjForceRoles}));
  for(const c of S.chars){ if(!c.remote) continue; const partners=isSab(c)?S.chars.filter(o=>o!==c&&isSab(o)).map(o=>[o.id,o.role]):[];
   toChar(c,{k:'start',city:S.city,tt:S.tasksTotal,role:c.role,tasks:c.tasks,partners,kcd:c.kcd,acd:c.acd,me:c.id,
    chars:S.chars.map(o=>({id:o.id,nm:o.nm,cfg:o.cfg,pid:o.pid||null,x:r1(o.x),y:r1(o.y),f:o.face}))}); }
  stopGameTimers(); snapI=setInterval(sendSnap,1000/15); meI=setInterval(sendMe,250); updBadge();
 }
 function sendSnap(){ if(!S||!S.net||!S.net.host||S.phase==='end') return; if(S.mode) return g(ARENA.snap());
  const s=S.sab; const d={k:'s',tm:r1(S.t),td:S.tasksDone,
   c:S.chars.map(c=>[c.id,r1(c.x),r1(c.y),c.face<0?-1:1,c.moving?1:0,c.alive?1:0,c.ghost?1:0,(c.disg&&S.t<c.disgUntil)?c.disg:0,c.protUntil>S.t?1:0,c.ejected?1:0]),
   b:S.bodies.filter(b=>!b.reported).map(b=>[b.id,b.look,r1(b.x),r1(b.y),b.room]),
   sab:s?{type:s.type,until:r1(s.until),panels:s.panels?s.panels.map(p=>p.done?1:0):null,links:s.links?s.links.map(l=>S.M.links.indexOf(l)):null}:null};
  g(d); }
 function sendMe(){ if(!S||!S.net||!S.net.host||S.phase==='end'||S.mode) return; for(const c of S.chars) if(c.remote) toChar(c,{k:'me',kcd:r1(c.kcd),acd:r1(c.acd),psc:r1(c.pScd==null?10:c.pScd),btn:c.btn==null?1:c.btn,al:c.alive?1:0}); }
 function sendPos(c){ c.posSeq=(c.posSeq||0)+1; c.tx=c.x; c.ty=c.y; c.nb=[]; toChar(c,{k:'pos',x:r1(c.x),y:r1(c.y),seq:c.posSeq}); }
 function afterMeeting(){ if(!S.net.host) return; for(const c of S.chars) if(c.remote){ c.btn=c.btn==null?1:c.btn; sendPos(c); } }
 function remoteUpdate(c,dt){ c.pScd=Math.max(0,(c.pScd==null?10:c.pScd)-dt); if(c.tx==null) { c.moving=false; return; }
  interp(c); c.moving=!!c.tmv; if(c.moving) c.phase+=dt*11; }
 // kjør spillerhandling som om den fjernstyrte figuren var S.P
 let redirect=null;
 function runAs(c,fn){
  if(c.pScd==null) c.pScd=10; if(!c.stats) c.stats={tasks:0,kills:0,correctVotes:0,abilities:0,fixes:0}; if(!c.fx) c.fx={radarUntil:0,sporUntil:0};
  const sv={P:S.P,pScd:S.pScd,fx:S.fx,stats:S.stats,bu:S.buttonUses,ui:S.ui,clue:S.clue}; const st0=JSON.stringify(c.stats);
  S.P=c; S.pScd=c.pScd; S.fx=c.fx; S.stats=c.stats; S.buttonUses=c.btn; redirect=c;
  try{ computeUI(); fn(); }
  finally{ c.pScd=S.pScd; c.btn=S.buttonUses; S.P=sv.P; S.pScd=sv.pScd; S.fx=sv.fx; S.stats=sv.stats; S.buttonUses=sv.bu; S.ui=sv.ui; S.clue=sv.clue; redirect=null; }
  if(c.fx.radarUntil>S.t||c.fx.sporUntil>S.t){ toChar(c,{k:'fx',radar:r1(Math.max(0,c.fx.radarUntil-S.t)),spor:r1(Math.max(0,c.fx.sporUntil-S.t))}); c.fx={radarUntil:0,sporUntil:0}; }
  if(JSON.stringify(c.stats)!==st0) toChar(c,{k:'stat',st:c.stats});
  sendMe();
 }
 function onHostMsg(from,d){
  if(!S||!S.net||!S.net.host||!inMatch) return; const c=byPid(from); if(!c||!c.remote) return;
  if(d.k==='in'){ if((d.seq|0)!==(c.posSeq|0)) return; if(typeof d.x!=='number'||typeof d.y!=='number') return; if(d.x<0||d.y<0||d.x>S.M.W||d.y>S.M.H) return; c.tx=d.x; c.ty=d.y; pushBuf(c,d.x,d.y); c.face=d.f<0?-1:1; c.dir={x:+d.dx||0,y:+d.dy||0}; c.tmv=!!d.mv; return; }
  if(S.mode){ if(d.k==='a') ARENA.hostAction(c,d); return; }
  if(d.k!=='a') return;
  const a=d.a;
  if(a==='vote') return hostVote(c,d.v);
  if(S.phase!=='play') return;
  if(a==='task'){ if(c.team!=='agent') return; const k=c.tasks.indexOf(d.st); if(k>=0){ c.tasks.splice(k,1); c.done++; S.tasksDone++; checkWin(); } return; }
  if(a==='report'){ if(!c.alive) return; const b=S.bodies.find(b=>b.id===d.b&&!b.reported); if(b&&dist(c,b)<REPORT_R*2) startMeeting(c,b); return; }
  if(a==='button'){ if(!c.alive||(c.btn==null?1:c.btn)<=0||(S.sab&&S.sab.type==='alarm')||dist(c,S.M.button)>USE_R+70) return; c.btn=(c.btn==null?1:c.btn)-1; startMeeting(c,null); return; }
  if(a==='tunnel'){ const t=S.M.tunnels[d.ti]; if(t&&c.alive&&(isSab(c)||(c.role==='ingenior'&&t.kind==='shaft'))&&(d.end==='a'||d.end==='b')&&dist(c,t[d.end])<150) useTunnel(c,t,d.end); return; }
  if(a==='kill'){ runAs(c,()=>{ if(S.ui.killTarget) playerKill(); }); return; }
  if(a==='sab'){ runAs(c,()=>{ if(!playerSab(d.type)) UI.hint(S.sab?'En sabotasje pågår allerede.':'Sabotasje lader.','warn'); }); return; }
  if(a==='ab'){ if(c.role==='muldvarp') return; runAs(c,()=>playerAbility()); return; }
  if(a==='fix'){ if(!S.sab||c.team!=='agent'||!c.alive) return; runAs(c,()=>applyFix(String(d.key),c)); return; }
 }
 function hostVote(c,v){ const m=S.meeting; if(!m||m.tallied||!c.alive||m.votes[c.id]) return; if(v!=='skip'&&!S.chars.find(x=>x.id===v&&x.alive)) return; m.votes[c.id]=v; g({k:'voted',id:c.id}); UI.markVoted(c.id); hostMaybeTally(m); }
 function hostMaybeTally(m){ if(!m||m.tallied||m.lineIdx<m.lines.length) return; const hum=S.chars.filter(c=>c.alive&&c.hum); if(!hum.every(c=>m.votes[c.id])&&m.time>0) return;
  const r=tallyVotes(m); const sabsLeft=S.chars.filter(c=>c.alive&&isSab(c)&&c!==r.ejected).length; r.sabsLeft=sabsLeft;
  g({k:'tally',votes:m.votes,ej:r.ejected?r.ejected.id:null,wasSab:r.wasSab,ejRole:r.wasSab?r.ejected.role:null,tie:r.tie,sabsLeft}); UI.animTally(m,r); }
 function meetingStarted(m){ g({k:'meet',caller:m.caller?m.caller.id:null,body:m.body?{id:m.body.id,look:m.body.look,room:m.body.room}:null,lines:m.lines.map(l=>({who:l.who,text:l.text,target:l.target||null,clueColor:l.clueColor||null}))}); }
 function gameEnded(winner,reason){ stopGameTimers(); g({k:'end',winner,reason,sabs:S.chars.filter(isSab).map(c=>[c.id,c.role])}); inMatch=false; }

 // ---------- KLIENT ----------
 let mySeq=0;
 function onClientMsg(d){
  if(d.k==='start') return clientStart(d);
  if(d.k==='astart'){ if(inMatch) return; inMatch=true; note=''; cancelAnimationFrame(lbRaf); mySeq=0; ARENA.clientStart(d); updBadge(); return; }
  if(d.k==='as'||d.k==='aend'){ if(S&&S.mode&&S.net&&!S.net.host) ARENA.onMsg(d); return; }
  if(d.k==='gchat'){ if(S&&S.net&&!S.net.host&&!S.P.alive) showGhost(d.from,d.text); return; }
  if(!S||!S.net||S.net.host||!inMatch) return; const P=S.P;
  switch(d.k){
   case 's': applySnap(d); break;
   case 'me': P.kcd=d.kcd; P.acd=d.acd; S.pScd=d.psc; S.buttonUses=d.btn; break;
   case 'pos': mySeq=d.seq; P.x=d.x; P.y=d.y; S.cam.x=P.x; S.cam.y=P.y; break;
   case 'hint': UI.hint(d.text,d.kind); break;
   case 'pend': Profile.addPending(d.x,d.why); floater(P.x,P.y-70,'+'+d.x+' XP','#ffe066'); break;
   case 'stat': if(d.st){ S.stats.kills=d.st.kills; S.stats.fixes=d.st.fixes; S.stats.abilities=d.st.abilities; } break;
   case 'fx': if(d.radar) S.fx.radarUntil=S.t+d.radar; if(d.spor) S.fx.sporUntil=S.t+d.spor; SFX.chime(); break;
   case 'downed': P.alive=false; P.ghost=true; UI.playerDowned(CH[d.app]||CH.vera); break;
   case 'meet': clientMeeting(d); break;
   case 'voted': UI.markVoted(d.id); break;
   case 'tally': clientTally(d); break;
   case 'end': clientEnd(d); break;
  }
 }
 function clientStart(d){
  if(inMatch) return; inMatch=true; note=''; cancelAnimationFrame(lbRaf); mySeq=0;
  UI.startOnline(()=>{
   const M=buildMap(d.city); mapImg=prerenderMap(M); const partners=Object.fromEntries(d.partners||[]); let pl=null;
   const chars=d.chars.map(x=>{ const mine=x.id===d.me; const role=mine?d.role:(partners[x.id]||'agent'); const c=mkChar(M,x.id,mine,role,safeCfg(x.cfg)); c.hum=!!x.pid; c.remote=false; c.nm=x.nm; c.pid=x.pid; c.x=x.x; c.y=x.y; c.face=c.fs=x.f||1; c.tx=x.x; c.ty=x.y; if(mine) pl=c; return c; });
   pl.tasks=(d.tasks||[]).slice();
   const st=makeState(M,chars,pl,{city:d.city,net:{host:false}});
   chars.forEach((c,i)=>{ c.x=d.chars[i].x; c.y=d.chars[i].y; });
   pl.kcd=d.kcd||15; pl.acd=d.acd||4; st.tasksTotal=d.tt; st.cam={x:pl.x,y:pl.y}; S=st;
   SFX.ambient(d.city); UI.onMatchStart();
  });
  updBadge();
 }
 function applySnap(d){
  const P=S.P; S.t=d.tm; S.tasksDone=d.td;
  for(const row of d.c){ const c=byId(row[0]); if(!c) continue; const [,x,y,f,mv,al,gh,dg,pr,ej]=row;
   if(c!==P){ c.tx=x; c.ty=y; pushBuf(c,x,y); c.face=f; c.tmv=!!mv; }
   if(c===P){ if(P.alive&&!al){ P.alive=false; P.ghost=true; $('#ghostTag').hidden=false; } P.ghost=!!gh||(!al); }
   else { c.alive=!!al; c.ghost=!!gh; }
   c.ejected=!!ej; c.disg=dg||null; c.disgUntil=dg?S.t+1:0; c.protUntil=pr?S.t+0.6:0; }
  S.bodies=d.b.map(([id,look,x,y,room])=>{ const v=byId(id); return {id,look,x,y,room,reported:false,cfg:v?v.cfg:null}; });
  const s=d.sab;
  if(s){ const links=s.links?s.links.map(i=>S.M.links[i]).filter(Boolean):null;
   if(!S.sab||S.sab.type!==s.type){ if(S.sab&&S.sab.links) S.sab.links.forEach(l=>l.blocked=false); S.sab={type:s.type,until:s.until,panels:s.panels?s.panels.map(v=>({done:!!v})):null,links}; if(links) links.forEach(l=>l.blocked=true); UI.sabStarted(S.sab); }
   else { S.sab.until=s.until; if(s.panels){ const before=S.sab.panels.filter(p=>p.done).length; S.sab.panels=s.panels.map(v=>({done:!!v})); if(S.sab.panels.filter(p=>p.done).length>before&&S.sab.panels.some(p=>!p.done)) UI.sabUpdate(); } } }
  else if(S.sab){ if(S.sab.links) S.sab.links.forEach(l=>l.blocked=false); S.sab=null; UI.hint('Sabotasjen er over.','good'); }
 }
 function clientUpdate(dt){
  const P=S.P; S.t+=dt; updatePlayer(dt);
  P.kcd=Math.max(0,P.kcd-dt); P.acd=Math.max(0,P.acd-dt); S.pScd=Math.max(0,S.pScd-dt);
  for(const c of S.chars){ if(c===P||c.tx==null) continue; const ox=c.x, oy=c.y; interp(c); const dx=c.x-ox, dy=c.y-oy, d=Math.hypot(dx,dy); c.moving=!!c.tmv&&(c.alive||c.ghost); if(c.moving){ c.phase+=dt*10.5; if(d>0.3) c.dir={x:dx/d,y:dy/d}; } }
  S.trailT-=dt; if(S.trailT<=0){ S.trailT=0.3; for(const c of S.chars){ if(c.alive&&c.moving) c.trail.push({x:c.x,y:c.y,t:S.t,col:CH[look(c)].coat}); c.trail=c.trail.filter(p=>S.t-p.t<14); } }
  for(const f of S.floaters) f.t+=dt; S.floaters=S.floaters.filter(f=>f.t<1.6);
  computeUI();
  inAcc+=dt; if(inAcc>=1/15){ inAcc=0; g({k:'in',x:r1(P.x),y:r1(P.y),f:P.face,dx:Math.round(P.dir.x*100)/100,dy:Math.round(P.dir.y*100)/100,mv:P.moving?1:0,seq:mySeq}); }
 }
 const act=(a,extra)=>g(Object.assign({k:'a',a},extra||{}));
 function clientUse(){ const P=S.P, p=S.ui.primary; if(!p||S.phase!=='play') return; SFX.init();
  if(p.kind==='report') act('report',{b:p.b.id});
  else if(p.kind==='task'){ UI.openTask(p.st, ok=>{ if(!ok) return; const k=P.tasks.indexOf(p.st.i); if(k<0) return; P.tasks.splice(k,1); P.done++; S.tasksDone++; S.stats.tasks++; const bonus=Math.random()<0.18; Profile.addPending(15+(bonus?20:0),'Oppdrag'); floater(P.x,P.y-70,bonus?'+35 XP  BONUS!':'+15 XP',bonus?'#ff9cf0':'#ffe066'); if(bonus) SFX.coin(); S.tut.firstTask=true; UI.taskDone(p.st,bonus); act('task',{st:p.st.i}); }); }
  else if(p.kind==='fix'){ UI.openFix(p.key, ok=>{ if(ok){ act('fix',{key:p.key}); floater(P.x,P.y-60,'Reparert!','#7dff9a'); } }); }
  else if(p.kind==='tunnel'){ act('tunnel',{ti:S.M.tunnels.indexOf(p.t),end:p.end}); SFX.whoosh(); UI.fade(); }
  else if(p.kind==='button'){ if(p.disabled){ UI.hint(S.buttonUses<=0?'Du har brukt krisemøteknappen.':'Kan ikke kalle møte under alarmen!','warn'); return; } S.buttonUses--; act('button'); }
 }
 function clientKill(){ const P=S.P; if(!isSab(P)||!P.alive||P.kcd>0||!S.ui.killTarget) return; SFX.init(); act('kill',{v:S.ui.killTarget.id}); P.kcd=2; }
 function clientAbility(){ const P=S.P, R=ROLES[P.role]; if(!R.ab||!P.alive) return; if(P.role==='muldvarp'){ UI.toggleSabMenu(); return; } if(P.acd>0) return; SFX.init(); act('ab'); P.acd=2; }
 function clientSab(type){ const P=S.P; if(!isSab(P)||!P.alive||S.pScd>0||S.sab) return false; SFX.init(); act('sab',{type}); S.pScd=2; return true; }
 function clientMeeting(d){
  UI.closeModal(); S.phase='meeting'; S.meetingCount++; if(S.sab){ if(S.sab.links) S.sab.links.forEach(l=>l.blocked=false); S.sab=null; }
  const body=d.body?Object.assign({reported:true},d.body):null;
  const m={caller:byId(d.caller)||S.P,body,ev:body,lines:d.lines||[],votes:{},accuse:{}}; S.meeting=m; SFX.gavel(); UI.showMeeting(m);
 }
 function clientTally(d){ const m=S.meeting; if(!m||m.tallied) return; m.lineIdx=m.lines.length; m.votes=d.votes||{}; const ej=d.ej?byId(d.ej):null;
  if(ej&&d.wasSab){ ej.role=d.ejRole||'muldvarp'; ej.team='sab'; }
  const cnt={}; Object.values(m.votes).forEach(t=>{ cnt[t]=(cnt[t]||0)+1; });
  const r={cnt,ejected:ej,wasSab:!!d.wasSab,tie:!!d.tie,sabsLeft:d.sabsLeft}; m.result=r;
  if(ej&&S.P.alive&&m.votes[S.P.id]===ej.id&&r.wasSab!==isSab(S.P)) S.stats.correctVotes++;
  UI.animTally(m,r); }
 function clientFinishMeeting(){ if(S.phase==='end') return; const m=S.meeting, r=m&&m.result; if(r&&r.ejected){ const e=r.ejected; e.alive=false; e.ejected=true; e.ghost=e===S.P; if(e===S.P) $('#ghostTag').hidden=false; }
  S.bodies=[]; S.meeting=null; S.phase='play'; UI.onResume(); }
 function clientEnd(d){ (d.sabs||[]).forEach(([id,role])=>{ const c=byId(id); if(c){ c.role=role; c.team='sab'; } }); inMatch=false; S.phase='play'; endGame(d.winner,d.reason); }
 function onEndShown(){ $('#eLobby').hidden=false; ['#eAgain','#eNext'].forEach(q=>$(q).hidden=true); if(isHost()) send({t:'lobby'}); }

 // ---------- MØTECHAT ----------
 function onChat(m){
  if(m.ch==='lobby'){ lobbyChat.push(m); if(lobbyChat.length>40) lobbyChat.shift(); renderLobbyChat(); if(m.from!==me&&!$('#lobby').hidden) SFX.click(); return; }
  if(!S||!S.meeting||!inMatch&&!(S.phase==='meeting')) return; const c=byPid(m.from); if(!c) return;
  const text=m.acc&&byId(m.acc)?'Jeg mistenker '+NM(m.acc)+'!':m.text;
  UI.addChat({who:c.id,text:escH(text),target:m.acc||null}); const rows=document.querySelectorAll('#mtChat .chat'); const last=rows[rows.length-1]; if(last) last.classList.add('human');
  if(S.net&&S.net.host){ // KI-figurene lytter
   const lc=text.toLowerCase(); S.chars.forEach(o=>{ if(o===c||!o.alive) return; if(lc.includes(NM(o.id).toLowerCase())||lc.includes(o.d.name.toLowerCase())) S.chars.forEach(b=>{ if(!b.hum&&b.alive&&!isSab(b)&&b!==o) b.sus[o.id]=(b.sus[o.id]||0)+(m.acc?28:12); }); }); }
 }
 function onGChat(m){ if(!S||!S.net||!S.net.host||!inMatch||S.mode) return; const c=byPid(m.from); if(!c||c.alive) return; const d={k:'gchat',from:c.id,text:String(m.text).slice(0,140)};
  for(const o of S.chars) if(o.remote&&!o.alive) toChar(o,d); if(!S.P.alive) showGhost(c.id,d.text); }
 function showGhost(id,text){ if(!S||!S.meeting) return; UI.addChat({who:id,text:'<em class="gh">👻 Spøkelse</em> '+escH(text)}); const rows=document.querySelectorAll('#mtChat .chat'); const last=rows[rows.length-1]; if(last) last.classList.add('ghostmsg'); }
 function meetingUi(m){
  const P=S.P, q=$('#mtQuick'); clearInterval(quickI); q.innerHTML=''; q.hidden=!P.alive;
  const form=$('#mtSay'), inp=$('#mtSayIn'); form.classList.toggle('ghost',!!S.net&&!P.alive);
  if(S.net&&!P.alive){ inp.disabled=false; inp.placeholder='👻 Spøkelseschat – bare andre spøkelser ser dette'; }
  if(!P.alive) return;
  const rid=roomIdAt(P.x,P.y), myRoom=rid?RN(rid):'korridoren';
  const say=text=>{ if(S.net) send({t:'chat',text}); else { UI.addChat({who:P.id,text:escH(text)}); } };
  const items=[['Hvor?',()=>say('Hvor var dere da det skjedde?')],['Hvem?',()=>say('Hvem har sett noe mistenkelig?')],['Hopp over',()=>say('Jeg synes vi hopper over denne gangen.')],['Jeg var i '+myRoom,()=>say('Jeg var i '+myRoom+'.')],
   ['Mistenker …',()=>{ if(!m.sel){ UI.hint('Velg et kort først – så trykk Mistenker','info'); return; } if(!m.accused){ if(S.net){ m.accused=m.sel; accuse(m.sel); } else { const line=playerAccuse(m.sel); if(line) UI.addChat(line); } } else say('Jeg mistenker '+NM(m.sel)+'!'); }]];
  items.forEach(([lb,fn],i)=>{ const b=document.createElement('button'); b.type='button'; b.textContent=lb; b.dataset.q=i; b.onclick=()=>{ if(b.disabled||!S.meeting||m.tallied) return; SFX.tap(); fn(); q.querySelectorAll('button').forEach(x=>x.disabled=true); setTimeout(()=>q.querySelectorAll('button').forEach(x=>x.disabled=false),1100); }; q.appendChild(b); });
  quickI=setInterval(()=>{ if(!S||!S.meeting||$('#meeting').hidden) return clearInterval(quickI); const b=q.querySelector('[data-q="4"]'); if(b) b.textContent=m.sel?'Mistenker '+NM(m.sel):'Mistenker …'; },250);
 }
 function accuse(id){ send({t:'chat',text:'Jeg mistenker '+NM(id)+'!',acc:id}); }
 function vote(t){ if(!S.net) return; if(S.net.host){ g({k:'voted',id:S.P.id}); } else act('vote',{v:t}); }
 function updBadge(){ let b=$('#netBadge'); if(!b){ b=document.createElement('div'); b.id='netBadge'; b.className='netbadge'; document.body.appendChild(b); } b.hidden=!inMatch; if(lobby) b.textContent='ONLINE · rom '+lobby.code+' · '+lobby.players.length+' spiller'+(lobby.players.length===1?'':'e'); }

 function init(){
  bindMenu(); UI.buildMenu();
  const rom=(QS.get('rom')||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
  if(rom.length===5){ api.mode='online'; localStorage.setItem('byjakt_mode','online'); UI.buildMenu(); const u=new URL(location.href); u.searchParams.delete('rom'); history.replaceState(null,'',u.pathname+(u.search||'')+u.hash); join(rom); }
 }
 // omdiriger hint/XP når verten kjører en handling for en fjernspiller
 const _hint=UI.hint; UI.hint=(t,k,key)=>{ if(redirect) return toChar(redirect,{k:'hint',text:t,kind:k}); return _hint(t,k,key); };
 const _pend=Profile.addPending.bind(Profile); Profile.addPending=(x,why)=>{ if(redirect) return toChar(redirect,{k:'pend',x,why}); return _pend(x,why); };
 Object.assign(api,{meetingUi,g,pushBuf,interp,act,sendInput(){ const P=S.P; g({k:'in',x:r1(P.x),y:r1(P.y),f:P.face,dx:Math.round(P.dir.x*100)/100,dy:Math.round(P.dir.y*100)/100,mv:P.moving?1:0,seq:mySeq}); },matchOver(){ stopGameTimers(); inMatch=false; },init,onMenu,join,leave,quick,createRoom,remoteUpdate,clientUpdate,clientUse,clientKill,clientAbility,clientSab,clientFinishMeeting,sendPos,toChar,afterMeeting,meetingStarted,gameEnded,hostMaybeTally,vote,accuse,onEndShown,SRV});
 Object.defineProperties(api,{me:{get:()=>me},lobby:{get:()=>lobby},inMatch:{get:()=>inMatch},ws:{get:()=>ws}});
 return api;
})();
