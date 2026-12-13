const film=$('film'),hud=$('hud'),sheet=$('sheet'),weather=$('weather'),air=weather.getContext('2d');
const icon=name=>'<svg class="icon" aria-hidden="true"><use href="#ico-'+name+'"/></svg>';
const honor=s=>s.replaceAll('ﷺ','<span class="honor" lang="ar">ﷺ</span>');
const fmt=n=>String(n).padStart(2,'0');
const mixer=makeMixer(),offset={x:0,y:0,scale:1};
// A scene link still waits for the viewer to start playback with sound.
const query=new URLSearchParams(location.search),requestedScene=Number(query.get('scene'))-1;
const requestedBeat=Number(query.get('passage'))-1;
const openingPassage=(first[requestedScene]??0)+(scenes[requestedScene]?.[2][requestedBeat]?requestedBeat:0);
let x=-1,scene=-1,beat=0,count=313,shown=-1,playing=false,walking=false,stepEnd=0,time=0,stamp=0,last=0,sound=true,drag=null,gl=null,alignment=0,alignGoal=0,seek=false,take=null,bridge=null,scrubbing=false;
const viewClock=()=>bridge?mix(bridge.from,x,at(bridge.age,0,bridge.duration)):x;
const isChart=()=>paperMix(viewClock())>.55;
const finalPage=()=>shown===passages.length-1;
const singleScrub=k=>k===messengerKey||k===discoveryKey||k===coastKey||k===dawnKey;
const direction=()=>shown===comparisonKey||singleScrub(shown)||scene===9;
function audioError(){sound=false;audioIcon();$('sound').title='Sound could not load. Reload the film to retry.'}
function audioIcon(){
 $('sound').innerHTML=icon(sound?'sound':'mute');$('sound').dataset.live=sound?'yes':'no';
 $('sound').title=sound?'Mute sound':'Enable sound';$('sound').setAttribute('aria-label',$('sound').title)
}
$('sound').onclick=()=>{sound=!sound;audioIcon();mixer.mute(sound)};
const mixPanel=$('mixPanel'),mixButton=$('soundMix');
function displayMix(){
 const values=mixer.settings();
 for(const slider of mixPanel.querySelectorAll('input')){
  const p=values[slider.dataset.channel];
  slider.value=p;slider.style.setProperty('--amount',p+'%');
  slider.nextElementSibling.value=p+'%';slider.setAttribute('aria-valuetext',p+'%')
 }
}
function showMix(on){
 mixPanel.hidden=!on;mixButton.setAttribute('aria-expanded',String(on));
 if(on)displayMix()
}
mixButton.onclick=()=>showMix(mixPanel.hidden);
mixPanel.oninput=e=>{mixer.adjust(e.target.dataset.channel,+e.target.value);displayMix()};
$('restoreMix').onclick=()=>{mixer.reset();displayMix()};
document.addEventListener('pointerdown',e=>{if(!mixPanel.hidden&&!e.target.closest('#audioTools'))showMix(false)},true);
$('audioTools').addEventListener('focusout',e=>{if(e.relatedTarget&&!$('audioTools').contains(e.relatedTarget))showMix(false)});
function resetView(){offset.x=0;offset.y=0;offset.scale=1;take=null}
function updatePlay(){
 const finished=x>=passages.length;
 const label=finished?'Replay film':playing?'Pause film':'Play continuously';
 $('playback').innerHTML=icon(finished?'repeat':playing?'pause':'play');
 $('playback').title=label;$('playback').setAttribute('aria-label',label);
 $('prompt').textContent=finished?'Replay':narrow()?(direction()?'Drag slider':(isChart()||!gl)?'Tap for next':'Drag to orbit'):(direction()?(shown===comparisonKey?'Drag to compare':'Drag to scrub'):(isChart()||!gl)?'Click to continue':'Drag to orbit')+(playing?'  ·  Space to pause':walking?'  ·  Click to continue':'  ·  Space to play');
 $('prompt').setAttribute('aria-label',finished?'Replay':'Next passage')
}
function begin(auto,start=x<0?openingPassage:0){
 bridge=null;scrubbing=false;mixer.start();playing=auto;walking=!auto;stepEnd=holds[start];x=start;time=starts[start];stamp=0;shown=-1;alignGoal=alignment=0;resetView();
 film.classList.remove('opening');$('cover').hidden=true;hud.hidden=false;
 refresh();mixer.sync(x,'playing',true);
}
function home(){
 showMix(false);
 bridge=null;scrubbing=false;x=-1;shown=scene=-1;beat=0;playing=walking=false;hud.hidden=true;film.classList.add('opening');
 film.classList.remove('orbit','mapShot','compareShot');$('cover').hidden=false;
 mixer.sync(-1,'off');resetView();$('begin').focus({preventScroll:true});last=0
}
function toggle(){
 if(x<0||x>=passages.length)return begin(true);
 if(walking){walking=false;playing=true}
 else playing=!playing;
 if(playing){mixer.resume();seek=scrubbing;scrubbing=false}
 stamp=0;updatePlay()
}
function progress(v){
 $('value').value=Math.round(lim(v)*100);$('value').style.setProperty('--p',lim(v)*100+'%')
}
function setManual(v){
 bridge=null;
 if(shown===comparisonKey){alignGoal=v;if(playing){playing=false;walking=true;stepEnd=Math.max(x,holds[comparisonKey])}progress(v)}
 else{
  const a=singleScrub(shown)?shown:battleStart,b=singleScrub(shown)?shown+1:withdrawal;
  playing=walking=false;x=mix(a,b-.0002,lim(v));scrubbing=true;refresh();progress(v)
 }
 updatePlay()
}
$('value').oninput=e=>setManual(+e.target.value/100);
$('before').onclick=()=>setManual(0);$('after').onclick=()=>setManual(1);
function animateCaption(line,body){
 $('line').innerHTML=line.replace('{n}',count).split(' ').map((word,j)=>'<span style="animation-delay:'+Math.min(j*28,240)+'ms">'+honor(word)+'</span>').join(' ');
 $('explain').innerHTML=honor(body.replaceAll('{n}',count));
 if(!reduced){$('explain').getAnimations().forEach(a=>a.cancel());$('explain').animate([{opacity:.15,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:460,delay:100,fill:'backwards'})}
}
let captionId='';
function refresh(){
 if(x<0)return;
 const k=keyAt(x);
 // Follow the action even during the short catch-up after pressing Next.
 const view=viewClock(),syncShot=k===messengerKey||k===messengerKey+1||k>=first[4]&&k<=dawnKey+1;
 const captionKey=syncShot&&bridge&&keyAt(view)===k-1?k-1:k;
 const gathering=captionKey===messengerKey&&view>=messengerKey+.48;
 const dawn=captionKey===dawnKey&&view>=daybreakAt;
 const across=captionKey===testimonyKey&&view>=acrossAt;
 const id=gathering?'gathering':dawn?'dawn':captionKey;
 const [date,where]=periods[captionKey];
 const place=gathering?'Makkah':across?'Beyond al-‘Aqanqal':dawn?'The valley of Badr':where;
 if($('place').textContent!==place)$('place').textContent=place;
 if(id!==captionId||shown===-1){
  captionId=id;
  $('period').textContent=dawn?'Morning':date;
  animateCaption(...(gathering?gatheringCaption:dawn?dawnCaption:passages[captionKey].slice(2)));
 }
 if(k!==shown){
  const old=shown;shown=k;scene=passages[k][0];beat=k-first[scene];
  if(old!==-1&&!drag)take={...offset,age:0};
  if(shown!==comparisonKey)alignGoal=0;
  film.classList.toggle('orbit',!isChart()&&!!gl);film.classList.toggle('mapShot',isChart());film.classList.toggle('compareShot',k===comparisonKey||k===withdrawal+1);
  const lines=scenes[scene][2];
  $('parts').replaceChildren(...lines.map(([text],j)=>{
   const btn=document.createElement('button');btn.title=text.replace('{n}',count);btn.setAttribute('aria-label',btn.title);
   if(beat===j)btn.setAttribute('aria-current','step');btn.onclick=()=>jump(scene,j);return btn
  }));
  [...$('ticks').children].forEach((e,j)=>{
   if(j===scene)e.setAttribute('aria-current','step');else e.removeAttribute('aria-current');
   e.style.setProperty('--part',j<scene?'100%':'0%')
  });
  const pair=k===comparisonKey?['Facing','Aligned']:k===messengerKey?['Messenger','Gathering']:k===discoveryKey?['Wells','Date stones']:k===coastKey?['Coast','Safe passage']:k===dawnKey?['Rain','Morning']:scene===9?['Advance','Rout']:null;
  $('compare').hidden=!pair;
  if(pair){$('before').textContent=pair[0];$('after').textContent=pair[1];$('value').setAttribute('aria-label',pair.join(' to '))}
  $('back').title=k===0?'Back to the title':'Previous passage';
  $('ending').hidden=!finalPage();$('forward').hidden=finalPage();updatePlay()
 }
 if(!sharedSeek()){
  if(shown===comparisonKey)progress(alignGoal);
  if(singleScrub(shown))progress(view-shown);
  if(scene===9)progress((x-battleStart)/(withdrawal-battleStart))
 }
 const f=first[scene],n=(first[scene+1]||passages.length)-f;
 $('ticks').children[scene].style.setProperty('--part',lim((x-f)/n)*100+'%');
}
const sharedSeek=()=>$('value').matches(':active');
function jump(i,b=0){go(first[i]+b)}
function capture(from=viewClock(),duration=940){
 if(reduced||x<0)return;
 const c=$('cut');c.width=innerWidth;c.height=innerHeight;
 const g=c.getContext('2d');
 try{
  if(!isChart()&&gl)gl(stageClock(from),time,offset,count,alignment);
  const surface=isChart()?paper:gl?$('desert'):trackReady?reel:$('still');
  g.drawImage(surface,0,0,c.width,c.height);g.drawImage(weather,0,0,c.width,c.height);
  c.getAnimations().forEach(a=>a.cancel());c.animate([{opacity:1},{opacity:0}],{duration,easing:'ease-in-out'});
 }catch{}
}
function go(k){
 if(k<0)return home();if(k>=passages.length)return begin(true);
 if(x<0)begin(true);
 const old=viewClock(),gap=k-old;
 const adjacent=k===shown+1&&gap<1.52;
 if(!adjacent)capture();
 bridge=adjacent&&gap>.015&&!reduced?{from:old,age:0,duration:.32+gap*2.15}:null;
 mixer.resume();scrubbing=false;
 x=k;alignGoal=0;stamp=0;seek=!adjacent;
 if(!adjacent)alignment=0;
 if(!playing){walking=true;stepEnd=holds[k]}
 refresh();if(!adjacent)resetView();
}
function advance(){if(x<0)begin(true);else go(shown+1)}
function back(){if(x>=0)go(shown-1)}
$('back').onclick=back;$('forward').onclick=advance;$('prompt').onclick=advance;
$('begin').onclick=()=>begin(true);$('manual').onclick=()=>begin(false);$('replay').onclick=()=>begin(true);$('playback').onclick=toggle;
scenes.forEach((s,i)=>{
 const btn=document.createElement('button');btn.title=btn.dataset.name=chapters[i].label;
 btn.setAttribute('aria-label','Scene '+(i+1)+' · '+chapters[i].title);btn.onclick=()=>jump(i);$('ticks').append(btn);
});
$('sources').innerHTML=icon('book');$('chapters').innerHTML=icon('list');audioIcon();
function fullState(){
 const full=document.fullscreenElement||document.webkitFullscreenElement;
 $('full').innerHTML=icon(full?'contract':'expand');$('full').title=full?'Exit full screen':'Full screen';
 $('full').setAttribute('aria-label',$('full').title)
}
fullState();if(!document.fullscreenEnabled&&!document.webkitFullscreenEnabled)$('full').hidden=true;
$('full').onclick=async()=>{
 try{if(document.fullscreenElement||document.webkitFullscreenElement)await(document.exitFullscreen||document.webkitExitFullscreen).call(document);
 else await(document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen).call(document.documentElement)}
 catch{$('full').hidden=true}
};
document.addEventListener('fullscreenchange',fullState);
film.addEventListener('pointerdown',e=>{
 if(scene<0||e.button!==0||e.target.closest('button,input,#compare,#navi,#audioTools'))return;
 take=null;drag={x:e.clientX,y:e.clientY,id:e.pointerId,az:offset.x,el:offset.y};film.setPointerCapture(e.pointerId)
});
film.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId||isChart()||!gl)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(Math.hypot(dx,dy)<5)return;
 film.classList.add('drag');
 offset.x=drag.az-2.35*dx/innerWidth;offset.y=drag.el+1.38*dy/innerHeight
});
film.addEventListener('pointerup',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag=null;film.classList.remove('drag');
 if(Math.hypot(dx,dy)<7){advance();return}
 if((isChart()||!gl||e.pointerType==='touch'&&e.clientX-dx<44)&&Math.abs(dx)>52&&Math.abs(dy)<Math.abs(dx)*.6)dx>0?back():advance();
});
film.addEventListener('pointercancel',()=>{drag=null;film.classList.remove('drag')});
film.addEventListener('wheel',e=>{if(!e.target.closest('#mixPanel')&&gl&&!isChart()&&!e.ctrlKey&&!sheet.open){e.preventDefault();take=null;offset.scale=lim(offset.scale*Math.exp(e.deltaY*.0009),.55,1.65)}},{passive:false});
window.addEventListener('keydown',e=>{
 if(sheet.open||e.altKey||e.metaKey||e.ctrlKey||e.repeat)return;
 if(!mixPanel.hidden&&e.key==='Escape'){e.preventDefault();showMix(false);mixButton.focus();return}
 if(e.target.closest('#audioTools')&&e.code==='Space')return;
 if(e.target.matches('input[type=range]')&&e.key.startsWith('Arrow'))return;
 if(e.key==='ArrowLeft'){e.preventDefault();back()}
 if(e.code==='Space'){e.preventDefault();if(walking)advance();else toggle()}
 if(e.key==='ArrowRight'){e.preventDefault();advance()}
 if(e.key.toLowerCase()==='m'&&scene>=0)$('sound').click();
 if(e.key.toLowerCase()==='r')resetView();
 if(e.key==='Escape'&&scene>=0)openScenes()
});
document.addEventListener('visibilitychange',()=>{stamp=0;if(document.hidden)mixer.suspend();else if(!sheet.open&&(playing||walking||scrubbing))mixer.resume()});
function refs(keys){return keys.map(k=>{
 const [title,desc,url]=sources[k]||library[k];return '<a class="ref" target="_blank" rel="noreferrer noopener" href="'+url+'"><span>'+title+'<small>'+desc+'</small></span>'+icon('external')+'</a>'
}).join('')}
const links='<div class="footlinks"><button data-to="scenes">Scenes</button><button data-to="army">Army sizes</button><button data-to="sources">Scene notes</button><a href="atlas.html">Interactive atlas</a></div>';
function page(tag,title,content){
 showMix(false);
 $('details').innerHTML='<div class="overline">'+tag+'</div><h2 id="dialogTitle">'+title+'</h2>'+links+honor(content);
 if(!sheet.open)sheet.showModal();sheet.scrollTop=0;
 sheet.querySelectorAll('[data-to]').forEach(el=>el.onclick=()=>({army:totals,scenes:openScenes,sources:notes}[el.dataset.to])())
}
function notes(){
 const ch=chapters[scene];
 page('Scene '+fmt(scene+1)+' / 12',ch.title,ch.text.map(t=>'<p>'+t+'</p>').join('')+'<h3 class="overline">Sources for this scene</h3>'+refs(ch.refs)+'<p class="muted">The buildings, camp, weather, routes, banner movements and positions are illustrative. Individual markers symbolise people. The accounts give overall losses, without specifying their exact timing or locations. Light represents the account of angelic aid.</p><h3 class="overline">Further reading</h3>'+refs(Object.keys(library)))
}
function openScenes(){
 page('The Battle of Badr','Scenes',scenes.map(([time,place],i)=>'<button class="part" data-scene="'+i+'" '+(i===scene?'aria-current="step"':'')+'><em>'+fmt(i+1)+'</em><span>'+chapters[i].title+'<small>'+place+'</small></span></button>').join('')+'<p class="muted">Click to advance. Space pauses continuous playback or advances in step mode. Use the left arrow to go back. Drag in the valley to orbit, scroll to zoom, and press R to reset the camera.</p>');
 sheet.querySelectorAll('[data-scene]').forEach(btn=>btn.onclick=()=>{sheet.close();jump(+btn.dataset.scene)})
}
function totals(){
 page('One marker per person','Army sizes','<p>The common figure is 313. Umar’s report in Sahih Muslim gives 319 companions and 1,000 opponents. Choose the account for the comparison.'+(gl?' The valley updates to match.':' The recorded camera track shows the common account.')+'</p><div class="dataChoice"><button data-n="313">313 · Common account</button><button data-n="319">319 · Sahih Muslim</button></div><div id="chart"></div>'+refs(['participants','number','variants','count']));
 function set(n){
  count=n;sheet.querySelectorAll('[data-n]').forEach(el=>el.setAttribute('aria-pressed',+el.dataset.n===n));
  $('chart').innerHTML=[['Muslims',n],['Quraysh',1000]].map(([name,v],k)=>'<div class="chartTitle">'+name+'<b>'+v.toLocaleString('en-US')+'</b></div><div class="dotGrid side'+k+'">'+'<i></i>'.repeat(v)+'</div>').join('')+'<p class="ratio">Quraysh had about '+(1000/n).toFixed(1)+' times as many men.</p>';
  if(shown>=0&&passages[shown].slice(2).some(text=>text.includes('{n}'))){
   animateCaption(...passages[shown].slice(2));
   scenes[scene][2].forEach(([text],j)=>{
    const b=$('parts').children[j];b.title=text.replaceAll('{n}',count);b.setAttribute('aria-label',b.title)
   })
  }
 }
 set(count);sheet.querySelectorAll('[data-n]').forEach(el=>el.onclick=()=>set(+el.dataset.n))
}
$('chapters').onclick=openScenes;$('sources').onclick=notes;$('reading').onclick=notes;
$('close').onclick=()=>sheet.close();sheet.onclick=e=>{if(e.target===sheet&&e.clientX<sheet.getBoundingClientRect().left)sheet.close()};
sheet.onclose=()=>{stamp=0;if(playing||walking)mixer.resume()};
function effects(t,x,mapOpacity){
 const w=innerWidth,h=innerHeight;
 if(weather.width!==w||weather.height!==h){weather.width=w;weather.height=h}
 air.clearRect(0,0,w,h);
 if(x<0||mapOpacity===1)return;
 const rnd=makeRandom(80),rain=rainAt(x),sun=aidAt(x);
 if(sun>0){
  // The promise is represented by successive pools of light. The edges
  // soften as the shafts broaden and reach the near side of the valley.
  air.save();air.globalCompositeOperation='screen';
  const X=w*(narrow()?.56:.69);
  for(let i=0;i<4;i++){
   const progress=at(x,15.87+i*.08,16.31+i*.083);
   const loc=X+w*((i-1.5)*.073+.011*Math.sin(t*.52+i));
   air.save();air.translate(loc,0);air.transform(1,0,(i-3.05)*.124,1,0,0);
   air.globalAlpha=sun*progress*(.42+.065*Math.cos(t*.87+2*i));
   air.save();air.scale(w*.105,h*.89);
   const glow=air.createRadialGradient(0,0,0,0,0,1);
   glow.addColorStop(0,'#fffae5');glow.addColorStop(.53,'#ffe6a86e');glow.addColorStop(1,'#ffe4ad00');
   air.fillStyle=glow;air.fillRect(-1,0,2,1);air.restore();
   const beam=air.createLinearGradient(0,0,0,h*.68);
   beam.addColorStop(0,'#fffaec');beam.addColorStop(.65,'#ffe7ae75');beam.addColorStop(1,'#fff0c200');
   air.fillStyle=beam;
   for(let j=0;j<17;j++){
    const f=(rnd()-.5)*w*.082,b=1.2+rnd()*w*.017;
    air.globalAlpha=sun*progress*(.032+rnd()*.091);
    air.beginPath();air.moveTo(f,0);air.lineTo(f+b,0);air.lineTo(1.94*(f+b),h*.7);air.lineTo(1.94*f,h*.7);air.fill()
   }
   air.restore()
  }
  air.restore()
 }
 air.save();air.globalAlpha=1-mapOpacity;
 for(let j=0;j<(rain>0?920:115);j++){
  const vel=rnd(),a=(rnd()*w+t*(rain>0?-106:7)*(1+vel)+w*2000)%w,b=(rnd()*h+t*(rain>0?564:3)*(1+vel))%h;
  if(rain>0){
   const depth=vel**3;
   air.lineWidth=.6+depth*1.2;
   air.strokeStyle='rgba(206,231,255,'+rain*(.12+.24*vel)*(1-.55*depth)+')';
   air.beginPath();air.moveTo(a,b);air.lineTo(a-.8-5.2*depth,b+4.5+23*depth);air.stroke()
  }
  else{air.fillStyle='rgba(255,231,178,'+(.11+vel*.27)+')';air.fillRect(a,b,vel*1.85,vel*1.85)}
 }
 air.restore()
}
// A muted camera track keeps the same cuts, gestures and audio clock on devices without WebGL 2.
const reel=$('cameraTrack'),starts=passages.map((_,i)=>passages.slice(0,i).reduce((a,p)=>a+p[1],0));
let trackReady=false,starting=false;
function useTrack(){
 gl=null;
 if(!reel.src){
  reel.muted=true;reel.playsInline=true;
  reel.onloadeddata=()=>{trackReady=true};reel.onerror=()=>{trackReady=false};
  const path='assets/valley-fallback.mp4';
  // Stream on Pages. A local static server may lack byte-range support.
  if(location.protocol==='file:'||location.hostname.endsWith('.github.io'))reel.src=path;
  else fetch(path).then(r=>{if(!r.ok)throw Error();return r.blob()})
   .then(data=>{reel.src=URL.createObjectURL(data)})
   .catch(()=>{reel.src=path});
 }
 if(x>=0)updatePlay()
}
function syncTrack(v,freeze,alpha){
 const k=keyAt(v),target=Math.min(lengthSeconds-.09,starts[k]+(v-k)*passages[k][1]);
 const run=!freeze&&v>=0&&(playing||walking&&x<stepEnd)&&!bridge;
 if((!run||v<0)&&!reel.paused)reel.pause();
 if(v<0||!trackReady){reel.hidden=true;return []}
 if(!reel.seeking&&Math.abs(reel.currentTime-target)>(run?.26:.055))reel.currentTime=target;
 if(run&&reel.paused&&!starting){
  starting=true;reel.play().catch(()=>{}).finally(()=>{starting=false})
 }
 reel.hidden=alpha>=1;
 // The projected coordinates use the 1280 × 752 master. The smaller encode has the same aspect ratio.
 const w=innerWidth,h=innerHeight,vw=1280,vh=752,scale=Math.max(w/vw,h/vh);
 const tag=(name,X,Y,tone,a)=>[[name,.65*w+(X-.65*vw)*scale,h*.42+(Y-.42*vh)*scale,tone,a]];
 v=stageClock(v);
 if(v>=17&&v<18){
  if(alignment>.001||count!==313){
   air.fillStyle='#b38d5d';air.fillRect(0,0,w,h);
   air.globalAlpha=.24;air.drawImage(atlasBg,1400,800,560,403,0,0,w,h);air.globalAlpha=1;
   return flatScene(v)
  }
 }
 const frame=target*10,k0=Math.floor(frame),p=frame-k0;
 const left=trackTags[k0]||[],right=trackTags[k0+1]||[];
 return (left.length?left:right).flatMap(point=>{
  const [id,,,tone]=point,a=left.find(m=>m[0]===id),b=right.find(m=>m[0]===id);
  const A=a||point,B=b||point;
  return tag(trackNames[id].replace('313',count),mix(A[1],B[1],p),mix(A[2],B[2],p),tone,mix(a?.[4]||0,b?.[4]||0,p)/100)
 });
}
function flatScene(x){
 const w=innerWidth,h=innerHeight,rows=[],unit=Math.min(h/66,w/77);
 for(const side of [0,1]){
  const n=side?1000:count;
  if(x>=17&&x<18)rows.push([(side?'Quraysh · 1,000':'Muslims · '+n),w*(narrow()?.5:.65)+(side?12:-16)*alignment*unit,h*(narrow()?.34:.47)+mix(side?-29:5,-12,alignment)*unit,side?'red':'green']);
  for(let j=0;j<n;j++){
   const [px,pz,tilt,scale]=participant(x,side,j,n,alignment);
   const xx=w*(narrow()?.5:.65)+px*unit,yy=h*(narrow()?.34:.47)+pz*unit;
   air.fillStyle=tilt>.78?'#624836':side?'#963f2d':'#114f40';
   air.fillRect(xx,yy,unit*.58*scale,unit*scale*(tilt>.78?.22:.62));
  }
 }
 return rows
}
let lastRest=0,lastRestX=-1,lastRestSheet=false,lastView=-1;
function frame(ms){
 requestAnimationFrame(frame);
 if(document.hidden||ms-last<(isChart()?30:15))return;
 const dt=stamp?lim((ms-stamp)*.001,0,.38):0;last=stamp=ms;
 const freeze=sheet.open||drag||sharedSeek();
 // Leave the deck responsive while a paused camera is stationary.
 const settled=(!playing&&!walking||sheet.open)&&x>=0&&!drag&&!take&&!seek&&!bridge&&Math.abs(alignment-alignGoal)<.001;
 if(settled&&ms-lastRest<80&&lastRestX===x&&lastRestSheet===sheet.open)return;
 lastRest=ms;lastRestX=x;lastRestSheet=sheet.open;
 if(!freeze&&(playing||walking||x<0)){
  time+=dt;
  if(bridge&&(bridge.age+=dt)>=bridge.duration)bridge=null
 }
 if((playing||walking)&&!freeze&&x>=0){
  const k=keyAt(x);x=Math.min(playing?passages.length:stepEnd,x+dt/passages[k][1]);
  if(x>=passages.length&&playing){playing=false;updatePlay()}
 }
 if(x>=0)refresh();
 const view=viewClock();
 // Dissolve between locations without moving the camera through the other camp.
 if(!seek&&!scrubbing&&view>lastView&&view-lastView<.12){
  for(const [cut,duration] of shotChanges){
   if(lastView<cut&&view>=cut)capture(lastView,duration)
  }
 }
 lastView=view;
 const state=x<0?'off':sheet.open?'pause':x>=passages.length?'quiet':scrubbing?'scrub':
  !playing&&!walking?'pause':bridge?'bridge':drag||sharedSeek()||walking&&x>=stepEnd?'hold':'playing';
 mixer.sync(view,state,seek);seek=false;
 if(take&&!freeze){
  take.age+=dt;const f=1-at(take.age,0,2.8);
  offset.x=take.x*f;offset.y=take.y*f;offset.scale=mix(1,take.scale,f);if(f<=0)take=null
 }
 alignment=mix(alignment,alignGoal,reduced?1:1-Math.exp(-dt*7.8));
 const stage=stageClock(view),alpha=paperMix(view),t=reduced?0:time;
 paper.hidden=alpha===0;paper.style.opacity=alpha;$('desert').hidden=alpha>=1||!gl;$('still').hidden=!!gl||alpha>=1;
 if(alpha>0)drawChart(chartClock(view),t);
 const charted=alpha>.55;
 const mapChanged=film.classList.contains('mapShot')!==charted;
 film.classList.toggle('mapShot',charted&&x>=0);if(mapChanged&&x>=0)updatePlay();
 film.classList.toggle('orbit',!charted&&!!gl);
 effects(t,stage,alpha);let labels=[];
 if(alpha<1&&gl)labels=gl(stage,t,offset,count,alignment);
 else if(!gl){
  labels=syncTrack(view,freeze,alpha);
  if(!trackReady&&alpha<1&&stage>=15)labels=flatScene(stage);
 }
 const tags=$('stageLabels');
 if(tags.childElementCount!==labels.length)tags.innerHTML=labels.map(()=>'<span></span>').join('');
 labels.forEach(([label,X,Y,tone,opacity=1],j)=>{
  const el=tags.children[j];if(el.textContent!==label)el.textContent=label;
  if(el.dataset.tone!==tone)el.dataset.tone=tone;
  el.style.left=lim(X,83,innerWidth-83)+'px';el.style.top=lim(Y,narrow()?115:72,innerHeight*(narrow()?.58:.78))+'px';
  el.style.opacity=opacity*(1-alpha);
 });
}
drawChart(-1,0);requestAnimationFrame(frame);
try{
 gl=window.createValley($('desert'));
 $('desert').addEventListener('webglcontextlost',e=>{e.preventDefault();useTrack()})
}catch(e){useTrack()}
$('ready').textContent='Sound on  ·  '+Math.floor(lengthSeconds/60)+' min '+lengthSeconds%60+' sec';
if(openingPassage){
 $('cover').querySelector('.intro p').textContent=chapters[requestedScene].title;
 $('begin').firstChild.textContent='Play from scene '+(requestedScene+1)+' ';
}
$('begin').disabled=$('manual').disabled=false;film.classList.add('loaded');
