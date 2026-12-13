// Deterministic stereo sound design for Badr. All sources are made here
// from filtered noise and oscillators. FFmpeg is only used for encoding.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../docs/badr/assets/', import.meta.url));
const rate = 32000, tau = Math.PI * 2, samples = t => Math.round(t * rate);
const stereo = duration => new Float32Array(2 * samples(duration));
let seed = 271828;
const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
const between = (lo,hi) => lo + (hi-lo)*rand();
const smooth = x => (x = Math.max(0,Math.min(1,x)), x*x*(3-2*x));
const fade = (time,a,b,edge) => smooth((time-a)/edge)*smooth((b-time)/edge);
const pole = hz => 1 - Math.exp(-tau*hz/rate);

function level(data, db) {
  let sum = 0;
  for (const v of data) sum += v*v;
  const gain = 10**(db/20)/Math.sqrt(sum/data.length);
  for (let k=0;k<data.length;k++) data[k] = .64*Math.tanh(data[k]*gain/.64);
}

// Two overlapping noise bands create a quiet, broad breeze. The rain
// has a higher, grainier layer, with individual drops in the foreground.
function weather(duration, rain) {
  const data = stereo(duration);
  for (let side=0; side<2; side++) {
    let bass=0, air=0, high=0, treble=0, swell=0;
    const lo=pole(rain?180:65), mid=pole(rain?930:280), hi=pole(rain?4600:1300);
    const drift = pole(.12);
    for (let k=side;k<data.length;k+=2) {
      const noise = rand()-.5;
      swell += drift*(rand()-.5-swell);
      bass += lo*(noise-bass);
      air += mid*(noise-air);
      high += hi*(noise-high);
      treble += hi*(high-treble);
      const shape = .91 + .14*Math.sin(k/rate*.48+side*.56) + .12*Math.tanh(swell*620);
      data[k] = ((air-bass)+(treble-air)*(rain?.32:.068))*shape;
    }
  }
  return data;
}

function pulse(buf,time,len,gain,pan,render) {
  const start = samples(time)*2, n = Math.min(samples(len),(buf.length-start)/2);
  const left = gain*Math.sqrt(1-pan), right = gain*Math.sqrt(1+pan);
  for (let k=0;k<n;k++) {
    const v = render(k/rate,k/n)*smooth(k/64)*smooth((n-k)/128);
    buf[start+2*k] += left*v;
    buf[start+2*k+1] += right*v;
  }
}

const air=weather(88,false), rain=weather(25,true), field=stereo(380);
for(let t=.01;t<24.95;t+=between(.002,.027)) {
  const f=between(500,3100);
  pulse(rain,t,.045,between(.021,.14),between(-.98,.98),
    (s,u)=>(.54*Math.sin(tau*f*s*(1+.22*u))+.86*(rand()-.5))*Math.exp(-7*u));
}
for(const data of [air,rain]){
  // Cross a zero-amplitude boundary when a layer wraps.
  for(let k=0;k<data.length;k++) data[k]*=smooth(Math.min(k,data.length-k)/(rate*.025));
}
level(air,-36); level(rain,-27);

function rustle(t,len,gain,pan,hz,attack=.18) {
  let a=0,b=0;
  const cutoff=pole(hz),lo=pole(Math.max(52,hz*.28));
  pulse(field,t,len,gain,pan,(s,u)=>{
    const v=rand()-.5;
    a+=cutoff*(v-a);b+=lo*(a-b);
    return (a-b)*smooth(u/attack)*smooth((1-u)/(1-attack));
  });
}
function ripple(t,gain,pan) {
  const freq=between(285,790);
  pulse(field,t,.109,gain,pan,(s,u)=>Math.sin(tau*freq*s*(1+.32*u))*Math.exp(-7.3*u));
}
function step(t,gain,pan,heavy=false) {
  const hz = heavy?between(80,101):between(110,152);
  const len=between(.128,.19);
  rustle(t-.024,.22,gain*.63,pan,between(950,2100));
  rustle(t,.145,gain*2.3,pan,between(260,570),.071);
  pulse(field,t,len,gain*.19,pan,(s,u)=>Math.sin(tau*hz*s*(1-.18*u))*Math.exp(-5.9*u));
  rustle(t+.072,.165,gain*.41,pan,1600);
}
function flock(a,b) {
  for(let t=a+.35;t<b;t+=between(2.5,5)){
    const pan=between(-.85,.85),hz=between(1150,1970),amp=between(.013,.033);
    for(let j=0;j<3;j++){
      const f=hz*between(.86,1.23);
      pulse(field,t+j*.18,.128,amp/(j+1),pan,(s,u)=>
        Math.sin(tau*f*s*(.88+.26*u-.17*u*u))*Math.sin(Math.PI*u)**2);
    }
  }
}
function footfalls(start,end,period,volume,from,to,heavy=false) {
  let j=0;
  for(let t=start;t<end;t+=period*between(.87,1.11)){
    const pan=from+(to-from)*(t-start)/(end-start);
    step(t,volume*between(.68,1.15)*(j++%2?.86:1)*fade(t,start-.25,end+.15,.62),pan,heavy);
  }
}
function bustle(start,end,volume,voices) {
  for(let j=0;j<voices;j++){
    const pan=between(-.86,.86);
    for(let t=start+rand()*1.4;t<end;t+=between(.58,1.94)){
      const a=volume*between(.14,.43)*fade(t,start,end,2.6);
      rustle(t,between(.72,2.1),a,pan,between(145,405),.42);
      if(rand()<.27)rustle(t,.62,a*.4,pan,between(755,1800),.32);
    }
  }
}
function water(a,b) {
  for(let t=a;t<b;t+=between(.026,.21)){
    const pan=between(-.57,.7), vol=between(.09,.46)*fade(t,a,b,1.9);
    rustle(t,between(.07,.27),vol,pan,between(1750,3400));
    if(rand()<.32)ripple(t,vol*.16,pan);
  }
}
function embers(a,b) {
  for(let t=a;t<b;t+=between(.045,.49)){
    const vol=between(.04,.5)*fade(t,a,b,1.5);
    rustle(t,between(.024,.088),vol,.29,between(530,3900),.07);
    if(rand()<.3)rustle(t+.048,.105,vol*.49,.38,4000);
  }
}
function caravan(start,end) {
  for(let i=0;i<6;i++){
    const a=start+rand()*3;
    footfalls(a,end,between(.67,.81),.29+i*.038,-.73+i*.16,.35+i*.1,true);
    footfalls(a+.19,end,between(.63,.72),.25,-.63+i*.15,.45+i*.09,true);
  }
  for(let t=start+2;t<end-1;t+=between(1.4,3.1)){
    const hz=between(530,590), pan=between(-.65,.72);
    pulse(field,t,.82,.022,pan,(s,u)=>
      (.81*Math.sin(tau*hz*s)+.27*Math.sin(tau*hz*2.76*s)+.18*Math.sin(tau*hz*3.15*s))*Math.exp(-8*u));
  }
}

// All foreground events share the film clock, including short overlaps at the cuts.
flock(0,16); bustle(0,19,.63,13); footfalls(.2,10,.37,.96,.54,-.46);
caravan(23,48); footfalls(48,61,.52,.32,-.3,.46);
bustle(62,74,.52,5); footfalls(75.04,78.54,.267,1.18,-.65,.34);
footfalls(78.54,82.2,.32,1.28,-.45,.27,true); bustle(78,88,1.11,19);
water(87,95); flock(87,96); footfalls(96,102,.47,.71,-.1,.53);
for(let t=102;t<109;t+=between(.09,.49))rustle(t,.22,.34,.34,1840);
caravan(112,124); bustle(123,147,.76,15); footfalls(134,146,.46,.61,.3,-.4,true);
bustle(146,173,.69,11); embers(147,170); water(171,186);
bustle(190,208,.68,11); footfalls(198.6,208,.52,.58,.61,-.15);
embers(203,215); water(209,222); footfalls(221,226,.78,.77,-.29,.55,true);
bustle(225,234,.86,16); footfalls(226,235,.5,.64,-.5,.5,true);
rustle(241,13,.34,-.28,2400,.51); flock(246,253);
bustle(256,283,.63,11); footfalls(270.6,280,.46,.65,-.56,.21);
footfalls(283,290,.47,.75,.55,.14,true);
bustle(291,337,1.26,29);
for(let i=0;i<11;i++)footfalls(292+rand()*10,328+rand()*7,between(.35,.48),.29,-.83+i*.15,.8-i*.15,true);
for(let t=303;t<329;t+=between(.37,1.4))rustle(t,.39,.91,between(-.72,.72),between(370,1320),.06);
footfalls(336,342,.58,.52,.46,-.29); flock(347,353); flock(368,377);

// A diffuse outdoor reflection blends the nearby sounds into the scene.
for(let k=2*samples(.194);k<field.length;k+=2){
  field[k]+=.16*field[k-2*samples(.087)+1]+.085*field[k-2*samples(.194)];
  field[k+1]+=.14*field[k-2*samples(.097)]+.086*field[k-2*samples(.151)+1];
}
level(field,-32);
const score=stereo(494);
score.set(air);score.set(rain,samples(88.5)*2);score.set(field,samples(114)*2);

// Map chapters each last 14 seconds. Use the matching moments at normal pitch.
const atlas=stereo(168);
const stops=[0,25,74,132,149,173,210,237,270,298,326,365];
for(let k=0;k<atlas.length;k++){
  const t=k/(2*rate),j=Math.floor(t/14),local=t-j*14;
  const weather=rain[k%rain.length]*.77*fade(t,83,98,3);
  atlas[k]=(.81*air[k%air.length]+weather+.75*field[2*samples(stops[j]+local)+(k%2)]*fade(local,0,14,1.4))*fade(t,0,168,.7);
}
for(const [name,data] of [['athar-sound',score],['atlas-sound',atlas]]){
  const result=spawnSync('ffmpeg',['-loglevel','error','-y','-f','f32le','-ar',String(rate),'-ac','2','-i','pipe:0','-map_metadata','-1','-c:a','aac','-b:a','112k','-movflags','+faststart',root+name+'.m4a'],{input:Buffer.from(data.buffer)});
  if(result.error)throw result.error;
  if(result.status!==0)throw Error(result.stderr.toString());
  console.log(name,data.length/(2*rate),'seconds');
}
