// Two free-running weather layers and one timeline of location sound.
// The foreground is edited across passages. There are no chapter-triggered samples.
function makeMixer(){
 const src=$('bed').dataset.src;
 const defaults={air:75,rain:75,story:75};
 const balance={...defaults};
 try{
  const saved=JSON.parse(localStorage.getItem('athar.sound.v3'));
  for(const id of Object.keys(balance))if(Number.isFinite(saved?.[id]))balance[id]=lim(saved[id],0,100)
 }catch{}
 let AC,master,buffer,ambient,weather,performanceTrack,pauseTimer,enabled=true,state='off',position=-1,xSound=-1;
 const buses={};
 const airEnvelope=[[0,.77],[16,.99],[28,.81],[42,.94],[52,.84],[70,1.01],[83,.77],[98,.87],[110,.84],[120,.95],[130,.59],[137,.63],[143,.91],[153,.55],[158,.59],[165,.88],[171,.91],[180,.74],[189,.9],[202,.65],[215,.75],[228,.97],[238,.88],[252,.8],[261,.58],[262,.35]];
 const toTime=x=>x<0?-1:starts[keyAt(x)]+(x-keyAt(x))*passages[keyAt(x)][1];
 const bytes=()=>src.startsWith('data:')?Promise.resolve(Uint8Array.from(atob(src.split(',')[1]),c=>c.charCodeAt(0)).buffer):fetch(src).then(r=>{if(!r.ok)throw Error('Audio unavailable');return r.arrayBuffer()});
 // Decode at the original rate before Begin so the first sound is ready on slower machines.
 async function prepare(){
  const data=await bytes();
  const Decoder=window.OfflineAudioContext||window.webkitOfflineAudioContext;
  if(!Decoder)return data;
  try{return await new Decoder(2,1,32000).decodeAudioData(data.slice(0))}catch{return data}
 }
 const preload=prepare().catch(()=>null);
 function setGain(node,target,seconds){
  if(!AC||!node)return;
  const a=node.gain,t=AC.currentTime;
  a.cancelScheduledValues(t);a.setTargetAtTime(target,t,seconds);
 }
 function crossfade(node,up,seconds){
  // Complementary sine and cosine fades when the viewer seeks.
  const knob=node.gain,t=AC.currentTime,initial=knob.value;
  knob.cancelScheduledValues(t);knob.setValueAtTime(initial,t);
  for(let j=1;j<=24;j++){
   const p=j/24;
   knob.linearRampToValueAtTime(up?Math.sin(p*Math.PI/2):initial*Math.cos(p*Math.PI/2),t+seconds*p)
  }
 }
 function source(name,loop,startAt=0,fade=.73){
  const [a,b]=regions[name],t=AC.currentTime;
  if(a+startAt>=b-.02)return null;
  const sound=AC.createBufferSource(),vol=AC.createGain();
  vol.gain.value=0;sound.buffer=buffer;
  sound.connect(vol).connect(buses[name]);
  sound.onended=()=>{vol.disconnect();sound.disconnect()};
  if(loop){
   sound.loop=true;sound.loopStart=a;sound.loopEnd=b;sound.start(t,a)
  }else{
   sound.start(t,a+startAt,b-a-startAt);crossfade(vol,true,fade)
  }
  return {sound,vol,origin:t-startAt}
 }
 function fadeStory(sec){
  if(!performanceTrack)return;
  crossfade(performanceTrack.vol,false,sec);
  performanceTrack.sound.stop(AC.currentTime+sec+.03);
  performanceTrack=null
 }
 function follow(seconds,seek=false){
  const k=keyAt(xSound);
  const time=mix(sourceTimes[k],sourceTimes[k+1],lim(xSound-k));
  if(!buffer||seconds<0)return;
  const j=airEnvelope.findIndex(v=>v[0]>=time);
  const a=airEnvelope[Math.max(0,j-1)],b=airEnvelope[j]||airEnvelope.at(-1);
  const air=j<0?b[1]:j===0?a[1]:mix(a[1],b[1],at(time,a[0],b[0]));
  const rain=.88*at(time,126.65,130.16)*(1-at(time,135.38,141.05));
  if(Math.abs(air-ambient.target)>.002||ambient.target==null||seek){
   setGain(ambient.vol,air,seek?.42:.55);ambient.target=air
  }
  if(Math.abs(rain-weather.target)>.001||weather.target==null||seek){
   setGain(weather.vol,rain,seek?.33:.26);weather.target=rain
  }
  if(state!=='playing')return;
  // A real seek or a long rendering stall warrants a crossfade. Normal playback never restarts.
  const error=performanceTrack?Math.abs(seconds-(AC.currentTime-performanceTrack.origin)):Infinity;
  if(seek||error>.65){
   const transition=seek?.86:.62;
   fadeStory(transition);performanceTrack=source('story',false,seconds,transition)
  }
 }
 function gain(){
  if(!master)return;
  const stop=state==='pause'||state==='off'||!enabled;
  setGain(master,stop?0:state==='quiet'?.28:1.08,stop?.032:state==='quiet'?.85:.105)
 }
 function resume(){
  clearTimeout(pauseTimer);
  if(AC&&AC.state!=='running'&&!document.hidden)AC.resume().catch(()=>{})
 }
 function start(){
  if(AC){resume();return}
  try{
   AC=new (window.AudioContext||window.webkitAudioContext)();
   master=AC.createGain();master.gain.value=0;master.connect(AC.destination);
   for(const name of Object.keys(balance)){
    const bus=AC.createGain();bus.gain.value=(balance[name]/defaults[name])**1.5;
    bus.connect(master);buses[name]=bus
   }
   resume();
   preload.then(data=>data||bytes()).then(data=>data instanceof ArrayBuffer?AC.decodeAudioData(data):data).then(buf=>{
    buffer=buf;ambient=source('air',true);weather=source('rain',true);
    gain();follow(position)
   }).catch(err=>{console.warn('Could not load film audio',err);audioError()})
  }catch{audioError()}
 }
 function sync(x,mode,seek=false){
  xSound=x;position=toTime(x);
  if(state!==mode){
   if(state==='bridge'&&performanceTrack&&Math.abs(position-(AC.currentTime-performanceTrack.origin))>.45)seek=true;
   state=mode;gain();clearTimeout(pauseTimer);
   if(['hold','scrub','quiet','off'].includes(mode))fadeStory(mode==='hold'?1.28:.82);
   if(mode==='pause'||mode==='off'){
    pauseTimer=setTimeout(()=>{if(AC&&(state==='pause'||state==='off'))AC.suspend().catch(()=>{})},190)
   }else resume()
  }
  follow(position,seek)
 }
 function adjust(name,value){
  if(!Object.hasOwn(balance,name))return;
  balance[name]=lim(value,0,100);
  setGain(buses[name],(balance[name]/defaults[name])**1.5,.055);
  try{localStorage.setItem('athar.sound.v3',JSON.stringify(balance))}catch{}
 }
 return {start,sync,resume,adjust,settings:()=>({...balance}),
  reset(){for(const id in defaults)adjust(id,defaults[id])},
  mute(v){enabled=v;if(v&&state!=='pause')start();gain()},
  suspend(){if(AC)AC.suspend().catch(()=>{})},
  info(){return [AC?.state,AC?.currentTime,ambient?.vol.gain.value,weather?.vol.gain.value,performanceTrack?['story']:[],!!buffer]}
 }
}
