// Shadow Cities – Web Audio lyd
'use strict';
const SFX = (() => {
 let ac=null, master=null, muted = localStorage.getItem('byjakt_mute')==='1', amb=null, noiseBuf=null;
 function init(){
  if(ac) { if(ac.state==='suspended') ac.resume(); return; }
  try{ ac = new (window.AudioContext||window.webkitAudioContext)(); }catch(e){ return; }
  master = ac.createGain(); master.gain.value = muted?0:0.55; master.connect(ac.destination);
  noiseBuf = ac.createBuffer(1, ac.sampleRate*1.5, ac.sampleRate);
  const d = noiseBuf.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1;
 }
 function tone(f, dur, type='sine', vol=0.2, when=0, slide=0){
  if(!ac) return; const t=ac.currentTime+when; const o=ac.createOscillator(), g=ac.createGain();
  o.type=type; o.frequency.setValueAtTime(f,t); if(slide) o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide), t+dur);
  g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+0.012); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t+dur+0.05);
 }
 function noise(dur, freq=800, vol=0.15, when=0, q=1, type='bandpass'){
  if(!ac) return; const t=ac.currentTime+when; const s=ac.createBufferSource(); s.buffer=noiseBuf;
  const f=ac.createBiquadFilter(); f.type=type; f.frequency.value=freq; f.Q.value=q;
  const g=ac.createGain(); g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t+dur+0.05);
 }
 const api = {
  init,
  get muted(){return muted;},
  toggle(){ muted=!muted; localStorage.setItem('byjakt_mute',muted?'1':'0'); if(master) master.gain.value=muted?0:0.55; return muted; },
  step(){ noise(0.07, 420+Math.random()*200, 0.05, 0, 2); },
  click(){ tone(880,0.06,'square',0.06); },
  tap(){ tone(620,0.05,'triangle',0.1); },
  chime(){ [784,988,1319].forEach((f,i)=>tone(f,0.35,'triangle',0.16,i*0.07)); },
  coin(){ tone(1046,0.08,'square',0.07); tone(1568,0.18,'square',0.07,0.07); },
  fail(){ tone(200,0.25,'sawtooth',0.1,0,-80); },
  siren(){ for(let i=0;i<4;i++){ tone(640,0.28,'sawtooth',0.08,i*0.5,260); tone(900,0.22,'sawtooth',0.07,i*0.5+0.25,-260);} },
  gavel(){ noise(0.18,160,0.5,0,1,'lowpass'); tone(110,0.25,'sine',0.35); noise(0.12,200,0.35,0.22,1,'lowpass'); tone(95,0.2,'sine',0.25,0.22); },
  vote(){ tone(520,0.07,'square',0.08); tone(780,0.09,'square',0.06,0.05); },
  whoosh(){ noise(0.45,900,0.2,0,0.6); },
  takedown(){ noise(0.2,300,0.4,0,1,'lowpass'); tone(160,0.3,'sawtooth',0.15,0,-90); },
  sting(){ tone(220,0.6,'sawtooth',0.1); tone(233,0.6,'sawtooth',0.1); tone(330,0.6,'sawtooth',0.07,0.05); },
  drum(){ for(let i=0;i<10;i++) noise(0.08,180,0.25,i*0.11,1,'lowpass'); },
  reveal(good){ const ch = good? [523,659,784,1046] : [392,370,311,262]; ch.forEach((f,i)=>tone(f,0.7,'triangle',0.13,i*0.12)); },
  win(){ [523,659,784,1046,1319].forEach((f,i)=>tone(f,0.5,'triangle',0.14,i*0.1)); },
  ambient(city){
   if(!ac) return; api.stopAmbient();
   const g=ac.createGain(); g.gain.value=0.0; g.connect(master);
   const base = {tokyo:55,paris:73.4,newyork:61.7,london:49}[city]||55;
   const o1=ac.createOscillator(); o1.type='sine'; o1.frequency.value=base;
   const o2=ac.createOscillator(); o2.type='triangle'; o2.frequency.value=base*1.503;
   const lfo=ac.createOscillator(); lfo.frequency.value=0.13; const lg=ac.createGain(); lg.gain.value=0.02; lfo.connect(lg); lg.connect(g.gain);
   const og=ac.createGain(); og.gain.value=0.05; o1.connect(og); o2.connect(og); og.connect(g);
   const s=ac.createBufferSource(); s.buffer=noiseBuf; s.loop=true; const f=ac.createBiquadFilter();
   f.type= city==='paris'?'lowpass':'bandpass'; f.frequency.value = (city==='tokyo'||city==='london')?2200:500; f.Q.value=0.5;
   const ng=ac.createGain(); ng.gain.value = (city==='tokyo'||city==='london')?0.05:0.02; s.connect(f); f.connect(ng); ng.connect(g);
   g.gain.linearRampToValueAtTime(0.9, ac.currentTime+2);
   [o1,o2,lfo,s].forEach(n=>n.start()); amb={g,nodes:[o1,o2,lfo,s]};
  },
  stopAmbient(){ if(amb&&ac){ const a=amb; a.g.gain.linearRampToValueAtTime(0,ac.currentTime+0.4); setTimeout(()=>a.nodes.forEach(n=>{try{n.stop()}catch(e){}}),500);} amb=null; },
 };
 return api;
})();
