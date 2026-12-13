// A hand-drawn chart of the western Hejaz. Positions are schematic.
const $=s=>document.getElementById(s);
const lim=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
const ease=t=>(t=lim(t),t*t*(3-2*t));
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const narrow=()=>innerWidth<761||innerWidth/innerHeight<.81;
const makeRandom=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
function grain(){
 const c=document.createElement('canvas');c.width=c.height=240;
 const cx=c.getContext('2d'),pix=cx.createImageData(240,240),rnd=makeRandom(338);
 for(let k=0;k<pix.data.length;k+=4){
  pix.data[k]=pix.data[k+1]=pix.data[k+2]=rnd()*255;pix.data[k+3]=255;
 }
 cx.putImageData(pix,0,0);$('grain').style.backgroundImage='url('+c.toDataURL()+')';
}
grain();
function chartArt(){
 const base=document.createElement('canvas');base.width=3200;base.height=2200;
 const g=base.getContext('2d'),rnd=makeRandom(62);
 g.translate(1880,1060);
 const sea=g.createRadialGradient(70,-170,50,0,0,1420);
 sea.addColorStop(0,'#acc3af');sea.addColorStop(.36,'#688f87');sea.addColorStop(.86,'#375c5c');sea.addColorStop(1,'#334645');
 g.fillStyle=sea;g.fillRect(-1900,-1070,3250,2250);
 const ink=makeRandom(6731);
 // Thin wavelets and banks of pigment around the outer coast.
 for(let j=0;j<930;j++){
  const x=ink()*2120-1780,y=ink()*2100-1000,r=12+ink()*110;
  const wash=g.createRadialGradient(x,y,0,x,y,r);
  wash.addColorStop(0,ink()<.5?'#1732351c':'#efdfa124');wash.addColorStop(1,'#ffc87e00');
  g.fillStyle=wash;g.fillRect(x-r,y-r,r*2,r*2)
 }
 for(let j=0;j<2850;j++){
  const x=ink()*1740-1400,y=ink()*2100-1000,n=3+ink()*12;
  g.strokeStyle=j%3?'#fbefc93b':'#1735362e';g.lineWidth=.75;
  g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+n*.5,y-1.6,x+n,y);
  g.quadraticCurveTo(x+n*1.48,y-1.4,x+n*2,y);g.stroke()
 }
 // The coast bends around Yanbu, Rabigh, Jeddah and the approaches to Makkah.
 const coast=[[-930,-1090],[-789,-928],[-718,-836],[-704,-762],[-655,-731],[-593,-640],[-526,-599],[-460,-488],[-419,-372],[-382,-306],[-342,-215],[-298,-185],[-246,-115],[-224,-75],[-150,-42],[-112,-19],[-83,1],[-74,20],[-49,53],[-28,123],[15,165],[42,225],[48,297],[74,362],[67,419],[103,468],[110,538],[91,581],[157,625],[214,757],[235,845],[268,906],[345,1150]];
 function shore(a,b,path,n){
  if(n===0){path.lineTo(...b);return}
  const r=Math.min(13,Math.hypot(b[0]-a[0],b[1]-a[1])*.27);
  const mid=[(a[0]+b[0])/2+(rnd()-.5)*r*2,(a[1]+b[1])/2+(rnd()-.5)*r*1.3];
  shore(a,mid,path,n-1);shore(mid,b,path,n-1)
 }
 const shorePath=new Path2D();shorePath.moveTo(...coast[0]);
 for(let i=1;i<coast.length;i++)shore(coast[i-1],coast[i],shorePath,5);
 g.save();g.lineJoin='round';g.shadowBlur=26;g.shadowColor='#f9ebacb8';
 g.strokeStyle='#e9d5998f';g.lineWidth=12;g.stroke(shorePath);g.shadowBlur=0;
 for(let k=0;k<10;k++){
   g.translate(-3-k*.91,1);g.strokeStyle='rgba(255,243,189,'+(.63/(1+.32*k))+')';g.lineWidth=1.2;g.stroke(shorePath)
 }g.restore();
 shorePath.lineTo(1400,1200);shorePath.lineTo(1400,-1110);shorePath.closePath();
 g.save();g.clip(shorePath);
 const land=g.createRadialGradient(40,-82,76,50,60,1110);
 land.addColorStop(0,'#efdcab');land.addColorStop(.53,'#d5b980');land.addColorStop(1,'#a98251');
 g.fillStyle=land;g.fillRect(-1000,-1100,2500,2300);
 for(let j=0;j<1950;j++){
  const x=rnd()*1910-761,y=rnd()*2150-1040,r=10+rnd()*132;
  const s=g.createRadialGradient(x,y,0,x,y,r);
  s.addColorStop(0,rnd()<.51?'#7f592714':'#fff6c818');s.addColorStop(1,'#f7e3b000');
  g.fillStyle=s;g.fillRect(x-r,y-r,2*r,2*r)
 }
 // Ink hachures follow the highlands inland from the coast.
 for(let k=0;k<73;k++){
  let x=-378+rnd()*960,y=-750+rnd()*1450,angle=.48+rnd()*.43;
  for(let j=0;j<110;j++){
   x+=Math.sin(angle)*3+(rnd()-.5)*11;y+=Math.cos(angle)*3;
   const r=4+rnd()*21;
   angle+=.07*Math.sin(j*.18+k);
   g.beginPath();g.moveTo(x-r*.66,y+r*.37);g.lineTo(x,y-r*.35);g.lineTo(x+r*.51,y+r*.4);
   g.strokeStyle='#412f1414';g.lineWidth=.88;g.stroke();
   g.lineTo(x-r*.2,y+r*.17);g.lineTo(x,y-r*.35);
   g.fillStyle='#68452409';g.fill();
  }
 }
 // Painted relief. The broken contours and shaded flanks follow the axis
 // of the highlands, with clear ground left around the labels.
 const peaks=[];
 for(let i=0;i<45;i++){
  let x=-531+ink()*1410,y=-886+ink()*1580;
  const n=8+ink()*14;
  for(let j=0;j<n;j++){
   x+=5+ink()*15;y+=6+ink()*12;
   if([[0,0],[179,-161],[214,455]].some(([a,b])=>Math.hypot(x-a,y-b)<47))continue;
   peaks.push([x+ink()*25,y,6+ink()*17])
  }
 }
 peaks.sort((a,b)=>a[1]-b[1]);
 for(const [x,y,h] of peaks){
  g.save();g.translate(x,y);g.scale(h,h);
  const fill=g.createLinearGradient(0,-1,0,.25);
  fill.addColorStop(0,'#8c582dba');fill.addColorStop(1,'#a96e3800');
  g.fillStyle=fill;g.beginPath();g.moveTo(-1.36,.18);g.lineTo(-.52,-.41);g.lineTo(-.39,-.42);g.lineTo(0,-1);
  g.lineTo(.29,-.63);g.lineTo(.48,-.53);g.lineTo(.61,-.34);g.lineTo(1.45,.27);
  g.fill();g.lineWidth=.041;g.strokeStyle='#5d3b1d77';g.stroke();
  g.lineTo(0,.1);g.lineTo(.16,-.29);g.lineTo(0,-1);g.lineTo(.29,-.63);g.lineTo(.61,-.34);g.fill();
  g.fillStyle='#ffedb767';g.beginPath();g.moveTo(-1,.06);g.lineTo(-.44,-.39);g.lineTo(0,-1);g.lineTo(-.22,-.34);g.fill();
  g.lineWidth=.033;g.strokeStyle='#60311856';
  for(let k=0;k<4;k++){
   g.beginPath();g.moveTo(.08+k*.18,-.74+k*.16);g.lineTo(.41+.22*k,.07*ink());g.stroke()
  }
  g.restore()
 }
 g.restore();g.strokeStyle='#5c4124bf';g.lineWidth=1.4;g.stroke(shorePath);
 for(let i=-37;i<29;i++){
  g.beginPath();g.moveTo(i*58,-1100);g.lineTo(i*58,1170);g.moveTo(-1930,i*58);g.lineTo(1400,i*58);
  g.strokeStyle=i%5?'#62462021':'#62462038';g.lineWidth=.85;g.stroke()
 }
 for(let i=0;i<64000;i++){
  g.fillStyle=rnd()>.5?'#6246190c':'#ffefb116';g.fillRect(rnd()*3150-1850,rnd()*2170-1050,rnd()*4,1)
 }
 g.save();g.translate(456,-67);g.rotate(.61);g.fillStyle='#60381963';g.font='24px Georgia';g.textAlign='center';g.fillText('H   E   J   A   Z',0,0);g.restore();
 g.save();g.translate(-561,-142);g.strokeStyle='#ffe1a89c';g.fillStyle='#ffe1a893';g.lineWidth=.85;
 for(let i=0;i<32;i++){
  g.rotate(Math.PI/16);g.beginPath();g.moveTo(-3,0);g.lineTo(0,i%8===0?-76:i%4===0?-49:-35);g.lineTo(3,0);g.closePath();g.stroke();if(i%4===0)g.fill()
 }
 for(let r of [7,40,43,50]){g.beginPath();g.arc(0,0,r,0,7);g.stroke()}g.restore();
 return base
}
const atlasBg=chartArt(), paper=$('paper'),ctx=paper.getContext('2d');
const med=[179,-161],badr=[0,0],mak=[214,455];
// Small ink landmarks echo the scenes at ground level. Draw in screen
// coordinates to keep the linework crisp through the map's camera moves.
function landmark(ctx,xx,yy,well,tone,zoom){
 ctx.save();ctx.translate(xx,yy);ctx.scale(zoom,zoom);
 ctx.lineCap=ctx.lineJoin='round';ctx.lineWidth=1.12;
 ctx.strokeStyle='#624327';ctx.fillStyle='#e7bd7b';
 const line=(...p)=>{ctx.beginPath();ctx.moveTo(...p[0]);for(const q of p.slice(1))ctx.lineTo(...q);ctx.stroke()};
 const palm=(x,y,h)=>{
  ctx.save();ctx.translate(x,y);ctx.scale(h,h);
  ctx.fillStyle='#825027';ctx.beginPath();ctx.moveTo(-1.6,0);ctx.quadraticCurveTo(.5,-6,-.7,-14);
  ctx.lineTo(.6,-14);ctx.quadraticCurveTo(2,-8,1.3,0);ctx.fill();
  ctx.translate(0,-14);ctx.fillStyle='#324d37';
  for(let i=-3;i<=3;i++){
   ctx.save();ctx.rotate(i*.7);ctx.beginPath();ctx.moveTo(0,0);
   ctx.quadraticCurveTo(1.6,-5,6,-7);ctx.quadraticCurveTo(.3,-7,0,0);ctx.fill();ctx.restore()
  }
  ctx.restore()
 };
 if(well){
  palm(-14,-1,1.01);palm(-19,-1,.73);
  ctx.fillRect(-6,-6,13,6);ctx.strokeRect(-6,-6,13,6);ctx.beginPath();
  ctx.ellipse(.5,-6,6.8,1.9,0,0,7);ctx.fillStyle='#49837a';ctx.fill();ctx.stroke();
  line([-7,-4],[-7,-16],[8,-16],[8,-4]);line([.4,-16],[.4,-8]);
 }else{
  palm(-19,0,.91);palm(15,0,1.08);palm(22,0,.68);
  for(const [x,y,w,h] of [[-10,-4,12,11],[0,-4,9,8],[-15,0,10,8],[3,0,12,7],[-5,0,10,11]]){
   ctx.fillStyle='#f1c584';ctx.fillRect(x,y-h,w,h);ctx.strokeRect(x,y-h,w,h);
   ctx.fillStyle='#9b633c';ctx.fillRect(x+w*.67,y-h+1,w*.29,h-1);
   ctx.fillStyle=tone;ctx.fillRect(x+w*.28,y-4,2.3,4);
   line([x-1,y-h],[x+w+1,y-h])
  }
 }
 ctx.restore()
}
const camelInk=new Path2D('M-9 1 Q-9 -3 -6 -3 C-3 -4 -3 -9 0 -6 L3 -2 Q5 0 6 -4 Q7 -9 9 -9 L12 -7 L11 -6 L9 -6 C9 -2 9 2 5 3 L6 8 L7 9 L4 9 L3 3 L-5 3 L-6 8 L-5 9 L-8 9 L-7 2 L-8 0 L-10 4 L-11 4Z');
function token(ctx,id,x,y,r,colour,clock){
 ctx.save();ctx.translate(x,y);ctx.scale(r,r);
 ctx.shadowColor='#30150057';ctx.shadowBlur=5;ctx.shadowOffsetY=2;
 ctx.beginPath();ctx.arc(0,0,14.5,0,7);ctx.fillStyle=colour;ctx.fill();
 ctx.shadowBlur=ctx.shadowOffsetY=0;ctx.lineWidth=1.4;ctx.strokeStyle=ctx.fillStyle='#ffebbf';ctx.stroke();
 if(id===1){
  ctx.scale(.89,.89);ctx.translate(0,.48*Math.sin(clock*5));ctx.fill(camelInk)
 }else if(id===5||id===6){
  ctx.strokeRect(-7,-4,14,9);ctx.beginPath();ctx.moveTo(-7,-4);ctx.lineTo(0,1);ctx.lineTo(7,-4);ctx.stroke()
 }else{
  ctx.translate(-4,0);ctx.beginPath();ctx.moveTo(0,8);ctx.lineTo(0,-8);ctx.stroke();
  ctx.beginPath();ctx.moveTo(0,-7);ctx.bezierCurveTo(4,-9,7,-4+Math.sin(clock*2),11,-6);
  ctx.lineTo(11,.6);ctx.bezierCurveTo(6,3,4,-2,0,0);ctx.fill()
 }
 ctx.restore()
}
const routes=[
 [[-245,-610],[-188,-493],[-114,-332],[-57,-201],[-12,-105],badr],
 [[-245,-610],[-188,-493],[-114,-332],[-57,-201],[-12,-105],[-26,-53],[-42,-22],[-30,32],[14,123],[70,205],[106,305],[132,380],mak],
 [med,[167,-133],[137,-111],[108,-72],[66,-55],[42,-39],badr],
 [mak,[180,393],[178,330],[129,242],[121,211],[108,150],[60,78],badr],
 [[121,211],[155,237],[197,300],[214,395],mak],
 [[-12,-105],[60,-26],[152,52],[221,180],[240,311],mak],
 [[70,205],[88,191],[105,193],[121,211]]
];
// Keep the subject of the narration in the lit portion of the chart.
const focuses=[
 [.91,156,-143,2.72],[1.47,67,-118,2.18],[1.96,30,-88,2.06],
 [3.86,35,-196,2.1],[4.72,58,-105,1.65],[5,47,-81,1.79],
 [5.47,201,365,1.81],[5.94,91,150,1.27],[6.28,30,28,1.85],
 [6.77,44,155,1.61],[7.11,100,203,1.87],[7.52,142,278,1.62],
 [7.82,121,200,1.61],[8.2,33,42,2.8]
];
function chartCamera(u){
 const i=focuses.findIndex(row=>row[0]>=u);
 if(i<0)return focuses.at(-1).slice(1);
 if(i===0)return focuses[0].slice(1);
 const a=focuses[i-1],b=focuses[i],progress=at(u,a[0],b[0]);
 return a.slice(1).map((value,j)=>mix(value,b[j+1],progress))
}
function drawChart(u,clock){
 const w=innerWidth,h=innerHeight,phone=narrow(),d=Math.min(devicePixelRatio,2);
 if(paper.width!==Math.round(w*d)||paper.height!==Math.round(h*d)){paper.width=w*d;paper.height=h*d}
 ctx.setTransform(d,0,0,d,0,0);
 const cover=u<.23,move=!phone&&!cover&&!reduced;
 const [fx,fy,zoom]=move?chartCamera(u):[0,0,cover?1:1+.15*at(u,6.96,7.95)];
 const k=(phone?Math.min(w/565,h/1440):Math.min(w/1240,h/980))*(cover&&!phone?1.37:zoom)*(1+(reduced?0:Math.sin(clock*.16)*.009));
 const x=w*(move?.666:phone?(cover?.46:.445):.697)-fx*k,y=h*(move?.431:phone?(cover?.225:.255):(cover?.41:.306))-fy*k;
 ctx.fillStyle='#ceac79';ctx.fillRect(0,0,w,h);
 ctx.drawImage(atlasBg,x-1880*k,y-1060*k,3200*k,2200*k);
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);
 if(!cover){
  ctx.save();ctx.translate(-255,188);ctx.rotate(.96);ctx.fillStyle='#fff3cebb';
  ctx.font='italic 31px Georgia, serif';ctx.textAlign='center';ctx.fillText('R  e  d    S  e  a',0,0);ctx.restore()
 }
 const pins=[];
 function route(id,f,color,ghost=false,highlight=false){
  const pts=routes[id],n=pts.length-1;
  if(f<=0)return;
  ctx.beginPath();ctx.moveTo(...pts[0]);let end=pts[0];
  for(let j=1;j<=n;j++){
   const a=pts[j-1],z=pts[j],r=lim(f*n-j+1);
   end=[mix(a[0],z[0],r),mix(a[1],z[1],r)];ctx.lineTo(...end);if(r<1)break;
  }
  if(highlight||!ghost){
   ctx.setLineDash([]);ctx.strokeStyle='#ffecc1bb';ctx.lineWidth=5.1/k;ctx.stroke()
  }
  ctx.setLineDash(highlight?[8/k,4/k]:ghost?[3/k,6/k]:[]);ctx.lineWidth=(highlight?2.65:ghost?1.2:2.6)/k;
  ctx.strokeStyle=color;ctx.lineJoin='round';ctx.stroke();ctx.setLineDash([]);
  if(!ghost&&f<.996){
   pins[id]=end;
   const pulse=reduced?.5:(clock*.54+id*.34)%1;
   ctx.save();
   ctx.globalAlpha*=.52*(1-pulse);ctx.strokeStyle=color;ctx.lineWidth=1.8/k;
   ctx.beginPath();ctx.arc(...end,(8+18*pulse)/k,0,7);ctx.stroke();ctx.restore();
   const open=at(f,0,.026)*(1-at(f,.94,.997));
   const handoff=id===6?at(f,0,.35)*(1-at(f,.65,1)):1;
   if(handoff>.01)token(ctx,id,...end,(phone?.71:1)*(.45+.55*open)*handoff/k,color,clock)
  }
 }
 const junction=u>.89&&u<2.25;
 if(!junction){route(1,.99,'#63411672',true);route(2,1,'#56361873',true);route(3,1,'#56361873',true)}
 const deep='#165647',rust='#8c281c',gold='#9e5c0b';
 const south=at(u,6,6.62),choice=at(u,7.06,7.83),safe=at(u,6.61,6.98);
 // At the junction show roads only. The two travelling groups appear later.
 if(junction){
  ctx.globalAlpha=.95;
  route(2,at(u,1.01,1.57),deep,true,true);
  route(0,.54+.46*at(u,1.12,1.78),gold,true,true);
  ctx.globalAlpha=1;
 }
 if(u>3.75){
   route(1,.235+.098*at(u,4,5)+.417*south+.244*at(u,6.96,7.91),gold);
   route(2,.48*at(u,4.15,5.7)+.4*at(u,5.7,7.99),deep);
   route(3,4/7*at(u,5.44,6.75)+.42*at(u,7.5,8.2),rust);
   route(4,choice,'#9b493c');ctx.globalAlpha=1-at(u,7,7.19);route(6,safe,'#804211');ctx.globalAlpha=1
 }
 ctx.restore();
 function point(pt,name,color,above=false,pin=false){
  const xx=x+pt[0]*k,yy=y+pt[1]*k;
  ctx.save();
  ctx.globalAlpha=at(yy,0,74)*(1-at(yy,h*.81,h*.92));
  if(!phone)landmark(ctx,xx,yy-(pin?19:10),pin,color,lim(.65+.2*k,.78,1.15));
  ctx.fillStyle=color;ctx.lineWidth=1.5;
  if(pin){
   const r=14+(reduced?0:2.4*Math.sin(clock*1.5));
   ctx.strokeStyle='#852e1b8c';ctx.beginPath();ctx.arc(xx,yy,r,0,7);ctx.stroke();
   ctx.beginPath();ctx.moveTo(xx-22,yy);ctx.lineTo(xx+22,yy);ctx.moveTo(xx,yy-22);ctx.lineTo(xx,yy+22);ctx.stroke()
  }
  ctx.strokeStyle='#f4dcb0';ctx.beginPath();ctx.arc(xx,yy,pin?5:4,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.font='600 '+(phone?12:14)+'px DM';ctx.textAlign=above?'center':'left';ctx.textBaseline='middle';
  if('letterSpacing' in ctx)ctx.letterSpacing='2px';
  const xt=xx+(above?0:pin?29:16),yt=yy+(above?(phone?-18:-44):0);
  ctx.lineWidth=4;ctx.strokeStyle='#efd5a2ed';ctx.strokeText(name,xt,yt);ctx.fillText(name,xt,yt);
  if('letterSpacing' in ctx)ctx.letterSpacing='0px';
  ctx.restore();
 }
 point(med,'MADINAH',deep,true);point(mak,'MAKKAH',rust,phone);point(badr,'BADR','#742b1c',false,true);
 if(junction){
  ctx.save();
  const [a,b]=routes[0][3],px=x+a*k,py=y+b*k;
  ctx.translate(px+17,py-4);
  ctx.globalAlpha=at(u,1.1,1.37);
  ctx.font='600 '+(phone?10:13)+'px DM';
  ctx.textAlign='left';ctx.fillStyle='#713d08';
  if('letterSpacing' in ctx)ctx.letterSpacing='1.6px';
  ctx.strokeStyle='#edd5a4b0';ctx.lineWidth=3;
  ctx.strokeText('FROM SYRIA',0,0);ctx.fillText('FROM SYRIA',0,0);
  ctx.restore()
 }
 if(u>3.75){
  const note=(name,id,right,up,color,opacity=1)=>{
   if(!pins[id]||opacity<=0)return;
   const [X,Y]=pins[id],ox=x+X*k,oy=y+Y*k;
   ctx.save();ctx.font='600 '+(phone?10:12)+'px DM';ctx.textAlign='left';ctx.textBaseline='middle';
   if('letterSpacing' in ctx)ctx.letterSpacing='1px';
   const W=ctx.measureText(name).width+17;
   const lift=typeof up==='number'?up:up?1:0;
   const px=lim(ox+(right?32:-32-W),8,w-8-W),py=oy+32-64*lift;
   ctx.globalAlpha=opacity*at(oy,20,76)*(1-at(oy,h*.81,h*.9))*at(ox,0,48)*(1-at(ox,w-48,w));
   const angle=Math.atan2(py-oy,(right?px:px+W)-ox);
   ctx.beginPath();ctx.moveTo(ox+15*Math.cos(angle),oy+15*Math.sin(angle));ctx.lineTo(right?px:px+W,py);
   ctx.lineWidth=1.1;ctx.strokeStyle=color;ctx.stroke();
   ctx.shadowBlur=6;ctx.shadowOffsetY=2;ctx.shadowColor='#28120640';ctx.fillStyle=color;ctx.fillRect(px,py-12,W,24);ctx.shadowBlur=ctx.shadowOffsetY=0;
   ctx.fillStyle='#fff4d9';ctx.fillText(name,px+8,py+.5);ctx.restore()
  };
  note('CARAVAN',1,false,true,'#75420f',1-at(u,6.49,6.62));
  note('MUSLIMS',2,true,false,deep,at(u,4.15,4.53)*(1-at(u,6.18,6.5)));
  note('QURAYSH',3,false,1-at(u,6.15,6.4)+at(u,7.05,7.23),rust,at(u,5.47,5.7));
  note('CARAVAN SAFE',6,true,true,'#75420f',at(u,6.61,6.74)*(1-at(u,6.95,7)));
  note('BANU ZUHRAH',4,true,true,'#7a4936',at(u,7.08,7.27)*(1-at(u,7.77,7.83)));
 }
}
