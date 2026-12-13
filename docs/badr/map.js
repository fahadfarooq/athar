const $ = id => document.getElementById(id);
const clamp = (v,lo,hi) => Math.min(hi,Math.max(lo,v));
const lerp = (a,b,t) => a+(b-a)*t;
const smooth = v => { const x=clamp(v,0,1);return x*x*(3-2*x) };
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const mobile = matchMedia('(max-width:760px), (max-aspect-ratio:4/5)');
const land=$('land'), world=$('world');
const ctx=$('forces').getContext('2d'), sky=$('air').getContext('2d');
const pins=Object.fromEntries([...document.querySelectorAll('[data-detail]')].map(n=>[n.dataset.detail,n]));
const compass=document.querySelector('#compass svg');
compass.innerHTML='<g stroke="currentColor" fill="none"><circle r="33"/><circle r="29" stroke-width=".6"/><circle r="21" stroke-width=".6" stroke-dasharray="1 2"/>'+
  Array.from({length:64},(_,i)=>'<path transform="rotate('+i*360/64+')" d="M0 33v'+(i%4===0?5:2)+'" stroke-width=".8"/>').join('')+
  Array.from({length:8},(_,i)=>'<g transform="rotate('+i*45+') scale('+(i%2?.6:1)+')"><path d="M0 -46 7 0H0Z" fill="currentColor"/><path d="M0 -46 -7 0H0Z" fill="#e6c083"/></g>').reverse().join('')+
  '<circle r="5" fill="currentColor"/><circle r="2" fill="#ebc084"/></g>';

let w,h,dpr,baseW,baseH,manual=1,goal=1,panX=0,panY=0,tx=0,ty=0,sx=1,sy=1;
function fit(){
  w=land.clientWidth;h=land.clientHeight;dpr=Math.min(window.devicePixelRatio||1,2);
  baseW=mobile.matches?Math.min(w*1.77,Math.max(w*1.57,h*1.29)):Math.min(w*1.16,Math.max(w*1.035,h*1.32));
  baseH=mobile.matches?Math.max(h*1.04,w*.64):Math.max(h*1.045,w*.46);
  for(const c of [ctx,sky]){
    c.canvas.width=Math.round(w*dpr);c.canvas.height=Math.round(h*dpr);
    c.setTransform(dpr,0,0,dpr,0,0);
  }
  world.style.width=baseW+'px';world.style.height=baseH+'px';
  recenter();
}
function recenter(){goal=1;panX=panY=0;syncZoom()}
function syncZoom(){$('zoomin').disabled=goal>=2.49;$('zoomout').disabled=goal<=1.01}
function zoom(change){goal=clamp(goal+change,1,2.5);if(goal===1)panX=panY=0;syncZoom()}
$('zoomin').onclick=()=>zoom(.375);
$('zoomout').onclick=()=>zoom(-.375);
$('center').onclick=recenter;
const activeTouches=new Map();let pinchStart=0,pinchBase=1,drag=false;
function distance(){const [a,b]=activeTouches.values();return Math.hypot(a.x-b.x,a.y-b.y)}
land.addEventListener('pointerdown',e=>{
  if(e.button!==0||e.target.closest('button'))return;
  land.setPointerCapture(e.pointerId);activeTouches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(activeTouches.size===2){pinchStart=distance();pinchBase=goal}
  drag=true;land.classList.add('drag')
});
land.addEventListener('pointermove',e=>{
  const p=activeTouches.get(e.pointerId);if(!p)return;
  activeTouches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(activeTouches.size>1){goal=clamp(pinchBase*distance()/Math.max(1,pinchStart),1,2.5);syncZoom()}
  else{panX+=e.clientX-p.x;panY+=e.clientY-p.y}
});
land.addEventListener('lostpointercapture',e=>{activeTouches.delete(e.pointerId);if(!activeTouches.size){drag=false;land.classList.remove('drag')}});
land.addEventListener('dblclick',e=>{if(!e.target.closest('button'))zoom(goal>1?1-goal:.75)});
new ResizeObserver(fit).observe(land);fit();

// Interpolated chapter positions in the illustrated landscape, in image pixels.
// time, Muslim group, Quraysh group, camera zoom, camera anchor and night intensity.
const keyframes=[
 [0,1360,323,804,612,1,1100,463,0],
 [11,1275,359,876,588,1.075,1098,464,0],
 [14,1224,388,885,569,1.16,1090,460,.02],
 [23,1202,394,917,549,1.23,1088,461,.14],
 [28,1202,394,917,549,1.15,1094,454,.82],
 [36,1202,394,917,549,1.18,1094,454,.94],
 [42,1155,366,920,525,1.28,1057,449,.1],
 [47,1155,366,920,525,1.32,1057,449,0],
 [55,1155,366,920,525,1.35,1057,449,0],
 [58,1120,381,937,512,1.34,1057,449,0],
 [62,1046,424,990,472,1.32,1040,449,0],
 [65,1045,435,990,486,1.28,1040,458,0],
 [69,1042,447,872,552,1.19,1035,465,0],
 [73,1093,400,805,602,1.09,1084,460,0],
 [81,1272,334,721,655,1,1100,463,0],
 [84,1302,320,692,668,1,1100,463,0]
];
function sceneAt(t){
 const k=keyframes.findIndex(row=>row[0]>t);
 if(k<0)return keyframes.at(-1);
 const a=keyframes[k-1],b=keyframes[k],p=(t-a[0])/(b[0]-a[0]);
 return a.map((v,i)=>lerp(v,b[i],i<=4?lerp(p,smooth(p),.63):smooth(p)));
}
const X=x=>tx+x*sx, Y=y=>ty+y*sy;
function place(node,x,y){node.style.left=Math.round(x)+'px';node.style.top=Math.round(y)+'px'}
function oval(x,y,a,b,color,angle=0){ctx.beginPath();ctx.ellipse(x,y,a,b,angle,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()}
function line(x,y,a,b,color,width){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke()}
// The leading edge stays on the pole. Waves propagate along the fabric.
function banner(green,time,size){
 const gold='#f6ce82',height=97*size;
 ctx.save();ctx.translate(0,-2);ctx.scale(size,size);
 line(0,1,-71,26,'#4928096b',3);
 line(-1,0,-1,-97,'#45220d',4);
 line(.5,0,.5,-97,'#cf9950',1.6);
 oval(-.4,-98,3.2,3.2,'#62380c');oval(.4,-98.8,2.5,2.5,gold);
 line(0,-100,0,-104,gold,1.8);
 const colors=green?[[7,56,43],[23,132,97]]:[[99,10,13],[208,59,36]];
 const phase=time*2.6+(green?1.2:0),length=69;
 for(let i=0;i<=length;i++){
   const t=i/length,ang=t*8.9-phase;
   const wave=(Math.sin(ang)*3.3+Math.sin(ang*1.9)*1.1)*t;
   const shade=clamp(.51+.35*Math.sin(ang+.85)+.14*Math.sin(2*ang+.4)+.12*Math.cos(t*26),0,1);
   const top=-93+wave+5*t+2.3*Math.sin(t*6);
   const end=top+40-.8*wave-10*Math.max(0,(t-.8)*5);
   const x=1+i+1.2*t*Math.cos(ang);
   const color='rgb('+colors[0].map((c,k)=>Math.round(lerp(c,colors[1][k],shade))).join(',')+')';
   line(x,top,x,end,color,2.1);
   line(x,top+3,x,top+4.1,'rgba(255,219,136,'+(.44+.32*shade)+')',2);
   line(x,end-4,x,end-3,'rgba(255,219,136,'+(.44+.32*shade)+')',2);
 }
 ctx.restore();return height
}
// One entry and one stamp per person. The three highlighted participants
// on each side move out of these same arrays rather than being added to them.
function formation(count,rows,green){
 const people=[];
 for(let row=0;row<rows;row++){
   const n=Math.floor(count/rows)+(row<count%rows?1:0);
   for(let col=0;col<n;col++){
     const u=col-(n-1)/2,v=row-(rows-1)/2;
     const spacing=green?0:Math.floor(col/10)-2;
     const front=row===(green?rows-1:0),offset=col-Math.floor(n/2);
     people.push({x:4.1*u-1.58*v+spacing*3,y:3.34*v+.87*u+spacing*.65,
       highlight:front&&Math.abs(offset)<=1?offset:null,
       jitter:Math.sin(people.length*53.9),drift:Math.cos(people.length*88.7)})
   }
 }
 return people;
}
let muslimTotal,greenPeople;
const redPeople=formation(1000,20,false);
function setCount(n){
 muslimTotal=n;
 greenPeople=formation(n,12,true);
 $('muslimCount').textContent=n;
 for(const [name,key,num] of [['Muslim','muslim',n],['Quraysh','quraysh',1000]]){
  pins[key].setAttribute('aria-label','Explore the '+name+' army, '+num.toLocaleString('en-US')+' people');
  pins[key].title='One dot per person · Reported starting strength';
 }
}
setCount(313);
function stamp(green){
 const sprite=document.createElement('canvas');sprite.width=sprite.height=36;
 const c=sprite.getContext('2d');
 for(const [x,y,r,color] of [[14,24,12,'#48290985'],[18,19,13,green?'#0f3029':'#541817'],[19,16,11,green?'#107765':'#b23825'],[22,11,5,'#ffebb480']]){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
 }
 return sprite;
}
const greenStamp=stamp(true),redStamp=stamp(false);
function group(x,y,green,time,size,scatter,alpha,duel){
 const people=green?greenPeople:redPeople;
 const sprite=green?greenStamp:redStamp;
 ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,y);
 const flagScale=size*(1-scatter*.16);
 ctx.save();ctx.translate((green?1:-1)*scatter*50*size-(green?0:duel*36*size),-10*size);
 banner(green,time,flagScale);ctx.restore();
 const d=4.65*size;
 for(const person of people){
   let px=(person.x+scatter*person.jitter*15)*size,py=(person.y+scatter*person.drift*17)*size;
   let diam=d;
   if(duel>0&&person.highlight!==null){
     const step=person.highlight;
     px=lerp(px,X(1026+step*20+(green?6:-6))-x,duel);
     py=lerp(py,Y(444+step*10+(green?-11:11))-y,duel);
     diam=d*(1+duel*2.6);
     oval(px,py,diam*.54,diam*.54,'#fff3b9ce')
   }
   ctx.drawImage(sprite,px-diam/2,py-diam/2,diam,diam);
 }
 ctx.restore();
 const pin=green?pins.muslim:pins.quraysh;
 const labelX=mobile.matches&&manual<1.05?clamp(x,68,w-68):x;
 place(pin,labelX,y+(green?39:66)*size);
 pin.style.setProperty('--target',126*size+'px');pin.hidden=alpha<.12;
}
function divineLight(time,intensity,mx,my,size){
 if(intensity<=0)return;
 const x=X(mx),y=Y(my),top=x+w*.19,spread=size*210;
 sky.save();sky.globalCompositeOperation='screen';sky.globalAlpha=intensity*.78;
 const glow=sky.createRadialGradient(x,y,0,x,y,spread);
 glow.addColorStop(0,'#ffefa25c');glow.addColorStop(.5,'#ffb44548');glow.addColorStop(1,'#e1a95b00');
 sky.fillStyle=glow;sky.fillRect(x-spread,y-spread,spread*2,spread*2);
 const beam=sky.createLinearGradient(0,0,0,y+65);
 beam.addColorStop(0,'#fffbe5');beam.addColorStop(.74,'#fff2ba');beam.addColorStop(1,'#ffdb8800');sky.fillStyle=beam;
 for(let j=0;j<28;j++){
   const span=((j*13)%29)/29-.5;
   const wide=(4+9*(1+Math.sin(j*2.8)))*size;
   const dx=x+spread*(span+Math.sin(j+time*.45)*.05);
   const start=top+span*spread*1.6;
   sky.globalAlpha=(.078+.067*Math.sin(time*1.7+j*.3))*intensity;
   sky.beginPath();sky.moveTo(start-wide*2,0);sky.lineTo(start+wide,0);
   sky.lineTo(dx+wide,y+90);sky.lineTo(dx-wide,y+90);sky.fill()
 }
 for(let j=0;j<140;j++){
   const [a,b,k]=dust[j],phase=(time*.155+b)%1;
   const nx=lerp(top,x,phase)+(a-.5)*spread,ny=(y+12)*phase;
   sky.globalAlpha=Math.sin(phase*Math.PI)*intensity*.96;
   sky.beginPath();sky.arc(nx,ny,(.58+.21*k)*size,0,Math.PI*2);sky.fill()
 }
 sky.restore()
}
const dust=Array.from({length:230},(_,i)=>[(i*.618034)%1,(i*.27791)%1,1+i%5]);
function atmosphere(t,night,conflict){
 sky.clearRect(0,0,w,h);
 if(reduced.matches)return;
 const rain=smooth((night-.48)*3);
 sky.fillStyle='#fff1b4';sky.strokeStyle='#c5d9ef';sky.lineWidth=.9;
 for(let i=0;i<(rain>0?230:60);i++){
   const [a,b,s]=dust[i];
   let x=((a+(t*.009*s))%1)*w,y=(b+.016*Math.sin(t*.8+s+i))*h;
   if(rain>0){
     y=((b+t*(.65+s*.053))%1)*h;
     sky.globalAlpha=rain*(.08+.05*s);sky.beginPath();sky.moveTo(x,y);sky.lineTo(x-4,y+s*3);sky.stroke()
   }else{
     sky.globalAlpha=.17+.12*Math.sin(t*1.5+i);sky.beginPath();sky.arc(x,y,s*.36,0,Math.PI*2);sky.fill()
   }
 }
 if(conflict>0){
   for(let i=0;i<19;i++){
     const [a,b,s]=dust[i],x=X(1020+Math.sin(a*20+t*.85)*58),y=Y(457+b*70-38);
     const grad=sky.createRadialGradient(x,y,0,x,y,24+s*9);
     grad.addColorStop(0,'#ffe5b7');grad.addColorStop(1,'#e4ac6e00');sky.globalAlpha=conflict*(mobile.matches ? .085 : .15);sky.fillStyle=grad;sky.fillRect(x-76,y-76,152,152)
   }
 }
}
const dusk=world.querySelector('.twilight'), paths=world.querySelector('.roads');
function drawValley(storyTime,seconds){
 const t=storyTime<28?storyTime/2:storyTime<56?storyTime-14:storyTime<70?42:storyTime-28;
 const light=smooth((storyTime-53)/3)*(1-smooth((storyTime-68)/6));
 const [,mx,my,qx,qy,zoom,cx,cy,night]=sceneAt(t),small=mobile.matches;
 manual=lerp(manual,goal,reduced.matches?1:.18);
 const camera=manual*(small?1+(zoom-1)*.55:zoom);
 const W=baseW*camera,H=baseH*camera;
 sx=W/1672;sy=H/941;
 const startX=w*(small?.5:.654)-cx*sx,startY=h*(small?.565:.477)-cy*sy;
 panX=clamp(panX,w-W-startX,-startX);panY=clamp(panY,h-H-startY,-startY);
 tx=startX+panX;ty=startY+panY;
 world.style.transform='translate3d('+tx+'px,'+ty+'px,0) scale('+camera+')';
 dusk.style.opacity=night+light*.19;
 land.classList.toggle('late',night>.52);
 const pathOpacity=1-smooth((t-11)/6)+smooth((t-70)/5);
 paths.style.opacity=pathOpacity*.93*(1-smooth((t-79)/5));
 if(pathOpacity>0){
   const back=t>70;
   $('greenPath').setAttribute('d',back?'M'+mx+' '+my+' Q1378 288 1520 198':'M'+mx+' '+my+' Q'+(mx-134)+' '+(my-28)+' 1090 356');
   $('redPath').setAttribute('d',back?'M'+qx+' '+qy+' Q733 673 582 713':'M'+qx+' '+qy+' Q'+(qx+115)+' '+(qy+26)+' 1001 528');
 }
 const scale=(small?clamp(w/710,.45,.87):clamp(Math.min(w/1320,h/800),.7,1.4))*Math.pow(camera,.62);
 const duel=smooth((storyTime-68)/3)*(1-smooth((storyTime-81)/3)),clash=smooth((t-54)/7)*(1-smooth((t-65)/6));
 const fade=1-smooth((t-77)/6.7);
 const time=reduced.matches?0:seconds;
 ctx.clearRect(0,0,w,h);
 if(storyTime>=14&&storyTime<42){
   const counsel=storyTime<28;
   const fx=counsel?X(mx):X(1131),fy=counsel?Y(my):Y(500);
   const brightness=smooth((storyTime%14+.45)/1.5)*(1-smooth((storyTime%14-11)/3));
   ctx.save();ctx.translate(fx,fy);
   for(let k=0;k<3;k++){
     const phase=(time*.33+k/3)%1,rad=(counsel?69:24)*(1+phase*.8)*scale;
     ctx.globalAlpha=brightness*(1-phase)*.72;ctx.lineWidth=1+scale;
     ctx.beginPath();ctx.ellipse(0,0,rad,rad*.65,.15,0,Math.PI*2);ctx.strokeStyle='#fffad4';ctx.stroke();
   }
   ctx.restore()
 }
 group(X(mx),Y(my),true,time,scale,clash,fade,duel);
 group(X(qx),Y(qy),false,time,scale,clash,fade,duel);
 place(pins.well,X(1131),Y(500));
 place(pins.valley,X(935),Y(267));
 pins.well.hidden=(small&&t>38&&t<74)||(!small&&w<1120&&t>54&&t<69);
 pins.valley.hidden=t>38&&t<72;
 const lifted=(t>53&&t<71)||(small&&t>18&&t<76);
 pins.muslim.classList.toggle('raised',lifted);
 if(lifted){place(pins.muslim,small?clamp(X(mx),68,w-68):X(mx),Math.max(small?85:90,Y(my)-118*scale-(small?27:36)))}
 if(pins.muslim.querySelector('strong').hidden!==(storyTime>=98)){
   for(const el of document.querySelectorAll('.army strong'))el.hidden=storyTime>=98;
 }
 atmosphere(time,night,clash);
 divineLight(time,light,mx,my,scale);
 return night
}
