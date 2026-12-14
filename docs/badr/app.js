const lengthOfChapter=14,duration=lengthOfChapter*chapters.length;
let t=0,playing=false,rate=1,nowIndex=-1,lastFrame=0,transition=null;
const pad=v=>String(v).padStart(2,'0');
const clock=v=>Math.floor(v/60)+':'+pad(Math.floor(v)%60);
const prose=text=>text.replaceAll('ﷺ','<span class="honor" lang="ar">ﷺ</span>');
const icon=id=>'<svg class="icon" aria-hidden="true"><use href="#ico-'+id+'"/></svg>';
const ticks=chapters.map(({label,title},i)=>{
 const btn=document.createElement('button');
 btn.style.left=i/chapters.length*100+'%';
 btn.innerHTML='<span>'+label+'</span><b>'+pad(i+1)+'</b>';
 btn.title=title;btn.setAttribute('aria-label','Chapter '+(i+1)+' · '+label);
 btn.onclick=()=>goChapter(i);
 $('ticks').append(btn);return btn
});
function updatePlay(){
 const label=playing?'Pause story':t>=duration?'Replay story':'Play story';
 $('play').innerHTML=icon(playing?'pause':t>=duration?'repeat':'play');
 $('play').setAttribute('aria-label',label);$('play').title=label+' (space)';syncSound();
}
function pause(){playing=false;updatePlay()}
function togglePlay(){
 if(playing){pause();return}
 if(t>=duration)seek(0);
 transition=null;playing=true;updatePlay();$('hint').style.opacity=0
}
function seek(v){
 t=clamp(v,0,duration);const index=Math.min(chapters.length-1,Math.floor(t/lengthOfChapter));
 $('scrub').value=t;$('elapsed').textContent=clock(t);
 $('timeline').style.setProperty('--played',t/duration*100+'%');
 if(index!==nowIndex){
  $('lightNote').hidden=index!==7;
  nowIndex=index;const item=chapters[index];
  $('ordinal').textContent=pad(index+1);$('title').textContent=item.title;$('summary').innerHTML=prose(item.summary.replace('{n}',muslimTotal));
  const passage=document.querySelector('.passage');
  land.dataset.chapter=index;
  if(!reduced.matches)passage.animate([{opacity:.05,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}],{duration:380,easing:'ease-out'});
  ticks.forEach((b,i)=>{if(index===i)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');b.classList.toggle('passed',i<index)});
 }
 $('scrub').setAttribute('aria-valuetext',chapters[index].label+' · '+clock(t)+' of '+clock(duration));
 $('prev').disabled=t===0;$('next').disabled=index===chapters.length-1;
 if(t>0)$('hint').style.opacity=0;
 if(t>=duration)pause();
}
function goChapter(index){
 const dest=clamp(index,0,chapters.length-1)*lengthOfChapter;
 recenter();transition=null;
 if(!reduced.matches&&Math.abs(t-dest)>.75&&Math.abs(t-dest)<=14.5)transition={start:performance.now(),a:t,b:dest};
 seek(dest);updatePlay()
}
function shift(i){goChapter(nowIndex+i)}
$('play').onclick=togglePlay;
$('next').onclick=()=>shift(1);$('prev').onclick=()=>shift(-1);
$('scrub').oninput=e=>{transition=null;seek(Number(e.target.value));pause()};
$('scrub').onpointerdown=()=>{transition=null;pause();recenter()};
function speedMenu(open){$('rates').hidden=!open;$('speed').setAttribute('aria-expanded',open)}
$('speed').onclick=()=>speedMenu($('rates').hidden);
for(const value of [.5,1,1.5,2]){
 const b=document.createElement('button');b.textContent=value+'×';b.setAttribute('aria-pressed',value===rate);
 b.onclick=()=>{rate=value;syncSound();$('speed').querySelector('span').textContent=b.textContent;
  [...$('rates').children].forEach(el=>el.setAttribute('aria-pressed',el===b));speedMenu(false);$('speed').focus()};
 $('rates').append(b)
}
document.addEventListener('click',e=>{if(!e.target.closest('.speeds'))speedMenu(false)});
const sheet=$('sheet');
let continueAfter=false;
function refs(keys){
 return keys.map(key=>{const [label,description,url]=sources[key]||library[key];
 return '<a class="ref" target="_blank" rel="noreferrer noopener" href="'+url+'"><span>'+label+'<small>'+description+'</small></span>'+icon('external')+'</a>'}).join('')
}
function openSheet(tag,title,body){
 continueAfter=playing;pause();
 $('details').innerHTML='<div class="overline">'+tag+'</div><h2 id="dialogTitle">'+title+'</h2>'+prose(body);
 sheet.showModal();sheet.scrollTop=0;
}
function read(item,tag){
 const size=item===landmarks.muslim?muslimTotal:item===landmarks.quraysh?1000:0;
 const heading=size?'<p class="tally">'+size.toLocaleString('en-US')+' people · One dot per person</p>':'';
 openSheet(tag,item.title,heading+item.text.map(p=>'<p>'+p+'</p>').join('')+'<h3 class="overline">Sources</h3>'+refs(item.refs));
}
$('more').onclick=()=>read(chapters[nowIndex],'Chapter '+pad(nowIndex+1)+' / '+pad(chapters.length));
Object.entries(pins).forEach(([key,btn])=>btn.onclick=()=>read(landmarks[key],landmarks[key].tag));
$('sources').onclick=()=>openSheet('Battle of Badr','Sources & map notes',
 '<p>This account follows the traditional date of Badr. Reports differ on the number of participants and on the sequence of some events.</p><p class="muted">Each army dot represents one person in the selected account. The AI-generated landscape, paths, formations, banner colours and light are illustrative. The scale and timing are compressed.</p><h3 class="overline">For this chapter</h3>'+
 refs(chapters[nowIndex].refs)+'<h3 class="overline">History &amp; biography</h3><p class="muted">These books provide wider context. Individual reports in historical works vary in reliability.</p>'+refs(Object.keys(library))+'<h3 class="overline">Other chapter sources</h3>'+refs(Object.keys(sources).filter(k=>!chapters[nowIndex].refs.includes(k))));
$('lightNote').onclick=()=>read(chapters[7],'Angelic aid · Al-Anfal 8:9–10');
function armyComparison(){
 openSheet('Battle of Badr','Army sizes',
 '<p>Each dot represents one person. Both groups use the same scale. Select an account to update the comparison and the map.</p>'+
 '<div class="dataChoice" aria-label="Reported number of Muslims"><button data-count="313">313 · Common account</button><button data-count="319">319 · Sahih Muslim</button></div>'+
 '<div id="chart" aria-live="polite"></div><h3 class="overline">Why two numbers?</h3>'+
 '<p class="muted">Al-Bukhari records more than 310. The traditional figure of 313 is one of several reported totals. Umar’s account in Sahih Muslim gives 319 companions and 1,000 on the other side.</p>'+
 '<p class="muted">The map shows the reported starting strengths. During the opening duels, six existing dots move forward. The light represents divine aid and is separate from these counts.</p>'+
 refs(['count','variants','number','history']));
 const choose=n=>{
  setCount(n);
  $('summary').innerHTML=prose(chapters[nowIndex].summary.replace('{n}',muslimTotal));
  sheet.querySelectorAll('[data-count]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.count)===n));
  $('chart').innerHTML=[['Muslim army',n],['Quraysh army',1000]].map(([name,num],ix)=>
    '<div class="chartTitle">'+name+'<b>'+num.toLocaleString('en-US')+'</b></div><div class="dotGrid side'+ix+'" aria-hidden="true">'+'<i></i>'.repeat(num)+'</div>').join('')+
   '<p class="ratio">The Quraysh force was about <b>'+(1000/n).toFixed(1)+' times</b> as large.</p>';
 };
 choose(muslimTotal);
 sheet.querySelectorAll('[data-count]').forEach(b=>b.onclick=()=>choose(Number(b.dataset.count)));
}
$('compare').onclick=armyComparison;
$('decisions').onclick=()=>{
 const choices=[
  ['The Muslims leave Madinah','Ka‘b ibn Malik recalls an expedition to intercept a caravan. Those who stayed behind had no reason to expect a battle.','caravan',1],
  ['Abu Sufyan takes the coastal road','Travellers warned Abu Sufyan, and he sent for help. At Badr he recognised the camel feed used in Madinah. He turned the caravan towards the coast.','scouts',2],
  ['Abu Jahl presses on to Badr','Some of the Meccans turned back. Abu Jahl wanted to demonstrate the power of Quraysh and pressed on to Badr.','tdv',3],
  ['The Prophet ﷺ consults the Ansar','Would the people of Madinah support continuing the journey? Anas relates that the Prophet ﷺ sought their views. Sa‘d ibn Ubadah spoke up and pledged support.','consultation',4],
  ['The water carrier tells the truth','The companions hoped for news of Abu Sufyan. The Prophet ﷺ challenged them for rejecting a truthful report that the leaders of Makkah were nearby.','consultation',5],
  ['Al-Hubab suggests a different campsite','In a historical report recorded by al-Bayhaqi, al-Hubab asked whether the choice of camp was open to discussion. The Prophet ﷺ accepted his suggestion to move nearer the water.','wells',5],
  ['The Muslims wait for the Prophet ﷺ','Anas reports that the Muslims arrived first and waited for the Prophet ﷺ to lead them forward as the Quraysh approached.','arrival',9],
  ['The Prophet ﷺ consults his companions','After the encounter the Prophet ﷺ asked Abu Bakr and Umar how to treat the captives. He accepted Abu Bakr’s proposal to release captives in return for ransom.','count',10]
 ];
 openSheet('Battle of Badr','Key decisions','<p class="muted">Explore how the plans of both groups changed during the journey. The Qur’an attributes victory to Allah.</p>'+choices.map(([title,text,key,index],i)=>
  '<section class="choice"><h3>'+title+'</h3><p>'+text+'</p><div><a href="'+sources[key][2]+'" rel="noreferrer noopener" target="_blank">'+(key==='wells'?'Al-Bayhaqi, vol. 3, p. 35':sources[key][0])+' ↗</a><button data-jump="'+index+'">Chapter '+pad(index+1)+' →</button></div></section>'
 ).join('')+refs(['victory']));
 bindJumps();
};
function bindJumps(){
 sheet.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>{goChapter(+b.dataset.jump);sheet.close()})
}
$('chapters').onclick=()=>{
 openSheet('Battle of Badr','Chapters',chapters.map(({title,label},i)=>'<button class="part" data-jump="'+i+'" '+(nowIndex===i?'aria-current="step"':'')+'><em>'+pad(i+1)+'</em><span>'+title+'<small>'+clock(i*14)+' &nbsp; · &nbsp; '+label+'</small></span>'+icon('arrow')+'</button>').join(''));
 bindJumps()
};
$('close').onclick=()=>sheet.close();
sheet.addEventListener('click',e=>{if(e.target===sheet&&e.clientX<sheet.getBoundingClientRect().left)sheet.close()});
sheet.addEventListener('close',()=>{if(continueAfter&&t<duration){playing=true;updatePlay()}continueAfter=false});
function fullState(){
 const full=document.fullscreenElement||document.webkitFullscreenElement;
 $('full').innerHTML=icon(full?'contract':'expand');$('full').setAttribute('aria-label',full?'Exit full screen':'Enter full screen');
 $('full').title=full?'Exit full screen':'Full screen'
}
if(!document.fullscreenEnabled&&!document.webkitFullscreenEnabled)$('full').hidden=true;
$('full').onclick=async()=>{
 try{
 if(document.fullscreenElement||document.webkitFullscreenElement)await(document.exitFullscreen||document.webkitExitFullscreen).call(document);
 else await(document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen).call(document.documentElement);
 }catch{$('full').hidden=true}
};
document.addEventListener('fullscreenchange',fullState);document.addEventListener('webkitfullscreenchange',fullState);

// Align the edited soundtrack with the user's play, pause, seek and speed choices.
const bed=$('bed');
let soundOn=false;
function soundState(enabled){
 soundOn=enabled;
 $('sound').innerHTML=icon(soundOn?'sound':'mute')+'<span>Sound '+(soundOn?'on':'off')+'</span>';
 $('sound').setAttribute('aria-pressed',soundOn);
}
function syncSound(){
 bed.playbackRate=rate;
 if(!soundOn||!playing){bed.pause();return}
 if(Math.abs(t-bed.currentTime)>.12)bed.currentTime=t;
 if(bed.paused)bed.play().catch(e=>{if(e.name!=='AbortError')soundState(false)});
}
$('sound').onclick=()=>{soundState(!soundOn);syncSound()};
document.addEventListener('visibilitychange',()=>{lastFrame=0;if(document.hidden)pause()});
let wheelTime=-1000,wheelAmount=0;
window.addEventListener('wheel',e=>{
 if(sheet.open||e.ctrlKey||e.metaKey||innerHeight<document.body.scrollHeight||Math.abs(e.deltaY)<Math.abs(e.deltaX))return;
 e.preventDefault();
 if(performance.now()-wheelTime<720)return;
 wheelAmount+=(e.deltaMode===1?30:1)*e.deltaY;
 if(Math.abs(wheelAmount)>50){wheelTime=performance.now();pause();shift(Math.sign(wheelAmount));wheelAmount=0}
},{passive:false});
window.addEventListener('keydown',e=>{
 if(sheet.open||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='Escape'){speedMenu(false);return}
 if(e.target===$('scrub')&&['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
 if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();togglePlay()}
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();shift(e.key==='ArrowRight'?1:-1)}
 if(e.key==='+')zoom(.375);if(e.key==='-')zoom(-.375)
});
function frame(ms){
 if(!playing&&!transition&&lastFrame&&!drag&&Math.abs(goal-manual)<.001&&ms-lastFrame<32){requestAnimationFrame(frame);return}
 const dt=lastFrame?Math.min(.25,(ms-lastFrame)/1000):0;
 lastFrame=ms;
 if(playing)seek(t+dt*rate);
 let shown=t;
 if(transition){
   const progress=(ms-transition.start)/780;
   shown=lerp(transition.a,t,smooth(progress));if(progress>=1)transition=null
 }
 drawMap(shown,ms/1000);
 if(playing&&soundOn&&!bed.paused&&Math.abs(bed.currentTime-t)>.32)bed.currentTime=t;
 requestAnimationFrame(frame)
}
seek(0);requestAnimationFrame(frame);
