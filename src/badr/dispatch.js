// The warning. All blocking is a function of film time, including individual
// steps and puffs, so a backward seek reconstructs the same motion.
import * as T from 'three';
import {torso,neckAndHead,tailFor,legFor,rings} from './caravan.js';
import {Workshop} from './scenery.js';
const {sin,cos,PI}=Math, tau=PI*2;
const blend=(a,b,t)=>a+(b-a)*t;
const limit=x=>Math.max(0,Math.min(1,x));
function smooth(x,a,b){const p=limit((x-a)/(b-a));return p*p*(3-2*p)}
const group=(parent,...p)=>{
 const obj=new T.Group();parent.add(obj);if(p.length)obj.position.set(...p);return obj
};
const sides=[-1,1],wood='#673823',leather='#51291d',wheat='#f8dab0',ochre='#cf702c',brick='#933521';
const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.96,side:T.DoubleSide});
function shape(parent,draw,mat=material){const s=new Workshop();draw(s);return s.finish(parent,mat)}
function fabric(s,rows){
 const base=s.p.length/3,n=32;
 rings(s.ix,base,n,rows.length);
 for(const [y,d,w,tone,tilt=0] of rows){
  const c=new T.Color(tone);
  for(let j=0;j<n;j++){
   const a=-j*tau/n,fold=sin(8*a+y*5),r=1+fold*.042;
   s.put(d*r*cos(a),y+tilt*sin(a),w*r*sin(a),c,1+.113*fold)
  }
 }
}
// The same sash and ochre tunic carry through the cut from foot to camel.
function courier(root,grip){
 const torso=group(root),head=group(torso,0,.508,0);
 shape(torso,s=>{
  fabric(s,[[0,.15,.17,brick],[.1,.149,.177,ochre],[.3,.145,.216,ochre],[.397,.122,.207,ochre],[.433,.091,.093,brick]]);
  for(const k of sides){
   s.cord([[.068,.431,.071*k],[.147,.324,.024*k],[.155,.126,.016*k]],.008,wheat);
   s.cord([[-.084,.37,.16*k],[.025,.274,.216*k],[.14,.12,.048*k]],.018,leather)
  }
  fabric(s,[[-.034,.174,.185,brick],[.015,.17,.188,'#a2381d'],[.036,.166,.19,leather],[.081,.16,.19,leather],[.09,.163,.185,'#f3bb69']]);
  s.oval(-.056,.014,-.184,.1,.104,.04,leather);
  s.oval(-.052,.055,-.204,.093,.054,.035,'#92532a');
  s.oval(-.052,.027,-.24,.012,.012,.006,'#ffce71')
 });
 shape(head,s=>{
  s.oval(.02,.064,0,.123,.148,.11,'#43291f');
  fabric(s,[[-.152,.186,.208,'#bfa070',.035],[-.128,.214,.224,wheat,.042],[-.072,.177,.188,'#cfa677',-.028],[-.028,.15,.153,wheat,.012],[.018,.148,.135,'#e2b883',-.012]]);
  s.oval(-.066,.052,0,.122,.182,.137,wheat);
  fabric(s,[[.098,.154,.149,'#b27941',.024],[.119,.176,.158,wheat,.016],[.16,.169,.165,'#ffeac9',-.022],[.186,.175,.157,'#c39053',-.022],[.205,.157,.156,wheat,.012],[.233,.118,.13,'#f5c98e'],[.246,.003,.003,wheat]]);
  s.cord([[-.159,.116,0],[-.068,.165,-.15],[.082,.191,-.149],[.157,.18,0],[.078,.152,.142],[-.066,.136,.15]],.016,'#f5cd8d',true)
 });
 const scarf=shape(head,s=>{
  for(let i=0;i<=22;i++){
   const j=s.p.length/3;
   for(let k=0;k<5;k++){
    s.put(0,0,0,new T.Color(i===20||i===22?brick:wheat),1-.08*k);
    if(i&&k){const a=j+k;s.ix.push(a-6,a-1,a,a,a-5,a-6)}
   }
  }
 });
 scarf.frustumCulled=false;
 const arms=sides.map(k=>{
  const upper=group(torso,0,.352,.195*k),lower=group(upper,0,-.262,0);
  if(k===1){lower.add(grip);grip.position.set(0,-.286,0)}
  shape(upper,s=>{
   s.oval(0,-.03,0,.101,.116,.083,ochre);
   s.bar([0,-.025,0],[0,-.268,0],.098,ochre,.074,14);
   s.oval(0,-.253,0,.077,.082,.076,ochre)
  });
  shape(lower,s=>{
   s.bar([0,0,0],[0,-.208,0],.076,ochre,.065,12);
   s.bar([0,-.19,0],[0,-.224,0],.069,brick);
   s.bar([0,-.198,0],[0,-.204,0],.07,wheat);
   s.oval(0,-.27,0,.048,.078,.044,'#9f5a31');
   s.oval(.042,-.25,.012*k,.021,.044,.02,'#ad693a',.46)
  });
  return (a,b)=>{upper.rotation.z=a;upper.rotation.x=-.15*k;lower.rotation.z=b}
 });
 const legs=sides.map(k=>{
  const thigh=group(root,0,0,k*.095),shin=group(thigh,0,-.41,0),foot=group(shin,0,-.409,0);
  shape(thigh,s=>{
   fabric(s,[[-.458,.14,.12,brick],[-.437,.145,.123,wheat],[-.43,.145,.124,brick],[-.394,.142,.127,ochre],[-.13,.141,.104,ochre],[.032,.159,.087,brick]]);
   s.oval(0,-.404,0,.097,.1,.098,brick)
  });
  shape(shin,s=>{
   s.bar([0,.01,0],[0,-.359,0],.084,'#6e3723',.051,12);
   s.bar([0,-.295,0],[0,-.419,0],.064,leather,.056,12);
   for(let j=0;j<3;j++)s.loop(0,-.311-j*.023,0,.061,.008,'#b77948')
  });
  shape(foot,s=>{
   s.oval(.043,-.038,0,.129,.048,.066,leather);
   s.oval(.046,-.069,0,.135,.021,.069,'#392217');
   s.oval(.067,-.027,0,.029,.055,.069,'#995b35')
  });
  return (phase,speed,riding,drop)=>{
   if(riding){
    thigh.position.z=.198*k;thigh.rotation.x=-.82*k;thigh.rotation.z=.85;
    shin.rotation.z=-1.18;foot.rotation.z=.12;return
   }
   thigh.position.z=.095*k;thigh.rotation.x=0;
   // Solve hip and knee from the planted foot, followed by a high recovery.
   const f=(phase%1+1)%1,swing=limit((f-.35)/.65),lift=sin(PI*swing)**2;
   const dx=blend(.075*k,(.175-f+smooth(swing,0,1))*2.12-.277*lift,speed);
   const dy=.806+drop-.355*lift*speed;
   const angle=Math.acos(limit(Math.hypot(dx,dy)/.82));
   const hip=Math.atan2(dx,dy)+angle;
   thigh.rotation.z=hip;shin.rotation.z=-2*angle;
   foot.rotation.z=-hip+2*angle-1.02*speed*lift
  }
 });
 return (s,d,speed,riding,call)=>{
  const phase=d/2.12,wave=sin(tau*(phase-.172)),bounce=speed*(-.067*cos(2*tau*(phase-.175))-.002);
  const lean=riding?.39*speed+.045:.33*speed;
  if(!riding)root.position.y+=.897+bounce;
  torso.rotation.z=-lean+.025*sin(5*s);torso.rotation.y=riding?.37*call:.182*wave*speed;
  head.rotation.z=lean*.64+.047*sin(s*4)+.145*call;
  head.rotation.y=riding?.56*call+.29*sin(s*3):.053*sin(s*4);
  const p=scarf.geometry.attributes.position;
  for(let i=0;i<=22;i++){
   const a=i/22;
   for(let k=0;k<5;k++){
    const b=k/4;
    p.setXYZ(i*5+k,-.129-a*(.23+.65*speed)+.013*sin(a*9+k),
     .15-.11*b-a*(.73-.46*speed)+.065*a*sin(9*a-s*13+b*2),
     -.084-.139*a+.043*sin(8*a-10*s)*a+.054*b)
   }
  }
  p.needsUpdate=true;scarf.geometry.computeVertexNormals();
  sides.forEach((k,i)=>{
   legs[i](phase+i*.5,speed,riding,bounce);
   if(riding){
    const up=i===0?call:0;
    arms[i](blend(.69+speed*.27,1.99+.24*sin(s*5),up),blend(.58,.86+.24*cos(4*s),up))
   }else arms[i](.085+speed*(.093+(i?-.99:.99)*wave),.266+speed*(1.08+.137*k*wave))
  })
 }
}
// Both lines follow the bridle and the gripping hand, including during
// deceleration. While the mount waits, the loop rests on the saddle.
function reins(body,head,grip){
 const segments=16,up=new T.Vector3(0,1,0),q=new T.Quaternion(),m=new T.Matrix4();
 const a=new T.Vector3(),b=new T.Vector3(),v=new T.Vector3(),mid=new T.Vector3(),scale=new T.Vector3();
 const p=new T.Vector3(),last=new T.Vector3();
 const cord=new T.InstancedMesh(new T.CylinderGeometry(.011,.011,1,6),new T.MeshLambertMaterial({color:leather}),2*segments);
 cord.frustumCulled=false;body.add(cord);
 return mounted=>{
  if(mounted)body.worldToLocal(grip.getWorldPosition(b));
  else b.set(.062,2.419,0);
  let index=0;
  for(const k of sides){
   body.worldToLocal(head.localToWorld(a.set(.301,-.092,k*.091)));
   last.copy(a);
   for(let j=1;j<=segments;j++){
    const f=j/segments,slack=4*f*(1-f);
    p.lerpVectors(a,b,f);
    p.y-=(mounted?.39:.53)*slack;
    p.z+=k*(.23*slack+.018*f);
    v.subVectors(p,last);scale.set(1,v.length()+.006,1);
    m.compose(mid.lerpVectors(last,p,.5),q.setFromUnitVectors(up,v.normalize()),scale);
    cord.setMatrixAt(index++,m);last.copy(p)
   }
  }
  cord.instanceMatrix.needsUpdate=true
 }
}
function mount(root,puff){
 const body=group(root),coat='#ddae70';
 torso(body,material,coat,-.047);
 const {neck,head}=neckAndHead(body,material,coat,brick,false),tail=tailFor(body,material,coat);
 const shade=new T.MeshBasicMaterial({map:puff,color:'#311b10',transparent:true,depthWrite:false,opacity:.49});
 const legs=sides.flatMap(k=>[true,false].map(front=>legFor(root,material,coat,front,k,shade)));
 const shadow=new T.Mesh(new T.PlaneGeometry(2.68,1.33),shade);shadow.rotation.x=-PI/2;root.add(shadow);
 shape(body,s=>{
  for(const k of sides){
   const side=(x,y,z)=>[x,y,k*z];
   const rows=[[1.36,.427,brick],[1.39,.433,wheat],[1.416,.436,brick],[1.45,.44,brick],[1.476,.443,wheat],[1.51,.447,brick],[1.57,.45,'#693322'],[1.93,.412,brick],[2.21,.315,brick],[2.36,.161,leather],[2.39,0,leather]];
   for(let j=1;j<rows.length;j++){
    const [y,z,c]=rows[j],[a,b]=rows[j-1],w=.455-.118*smooth(y,1.72,2.42),v=.455-.118*smooth(a,1.72,2.42);
    s.fabric(side(-v,a,b),side(v,a,b),side(-w,y,z),side(w,y,z),c)
   }
   for(let j=0;j<14;j++)s.bar(side(-.42+.064*j,1.38,.426),side(-.415+.064*j,1.292,.424),.012,j%3?brick:wheat,.006);
   s.cord([side(.235,1.54,.455),side(.25,1.19,.328),side(.245,1.031,.196),side(.241,1.009,0)],.026,leather);
  }
  s.oval(-.16,2.358,0,.35,.105,.236,leather)
 });
 const rider=group(body,-.126,2.404,0);
 const grip=new T.Object3D(),drawReins=reins(body,head,grip);
 return {rider,grip,drawReins,step(d,speed,ground,s){
  const stride=2.3,phase=30+d/stride,angle=tau*phase;
  const pitch=(ground(.65,0)-ground(-.65,0))/1.3+.021*speed*sin(2*angle+.34);
  const bob=.043*speed*cos(angle*2-.66),sway=.047*speed*sin(angle-.65),roll=.03*speed*sin(angle-.8);
  body.position.set(1.54*pitch,bob,sway-1.54*roll);body.rotation.set(roll,0,pitch);
  neck.rotation.z=-.16*speed+.058*speed*sin(angle*2-.8)+.05*cos(2*s);
  head.rotation.z=-.46*neck.rotation.z+.072*sin(s*2.34);
  head.rotation.y=.155*sin(s*1.72);tail.rotation.x=.28*sin(1.9*s);tail.rotation.z=-.16-.37*speed+.1*sin(3*s);
  shadow.position.y=.022;shadow.rotation.y=pitch;
  for(const leg of legs)leg(phase,stride,ground,bob,sway,pitch)
 }}
}

// Market fronts border the open street. Keep a clear approach on the right.
function street(parent,X,Z,floor,clay){
 const houses=new Workshop(),trim=new Workshop();
 const stone=['#bc855f','#b8714c','#ddb184','#e1ac71','#cb8e5c'];
 const spots=[[-9,-8,5.4,3.7],[-1.2,-9.4,5.8,5.35],[6.6,-8.45,5.65,4.05],
  [13,-8.6,6.4,4.7],[19.7,-8.9,5.1,3.7],[-12.4,-2.3,5.7,4.31],[-11.2,4.7,6.9,3.65],
  [-7,-15,7.4,6.9],[3,-16,8.1,6.7],[14,-16,6.6,7.85],[-16,-9,5.3,5.2]];
 spots.forEach(([dx,dz,w,h],id)=>{
  const x=X+dx,z=Z+dz,y=floor(x,z)-.26,d=4.6,f=z+d/2,c=stone[id%stone.length];
  houses.box(x,y+h/2,z,w,h,d,c,.077);
  for(const k of sides){
   houses.box(x,y+h+.067,z+k*(d/2-.125),w,.36,.25,c,.045);
   houses.box(x+k*(w/2-.133),y+h+.075,z,.25,.36,d,c,.052);
   const a=x+k*w*.331;
   trim.box(a,y+h-.96,f,.56,.84,.09,'#301a13');
   for(let j=0;j<4;j++)trim.box(a-.223+j*.144,y+h-.96,f+.067,.061,.852,.085,wood);
   trim.box(a,y+h-1.38,f+.098,.74,.127,.27,wood);
   for(let j=0;j<3;j++)trim.box(x+k*w*.5,y+h-1,z+j*.36,.02,.51,.147,'#492e21')
  }
  for(let j=.3;j<w;j+=.62)trim.bar([x-w/2+j,y+h-.293,f-.11],[x-w/2+j,y+h-.32,f+.38],.081,wood);
  trim.box(x,y+1.193,f+.011,1.47,2.4,.094,'#2a1712');
  trim.box(x,y+2.395,f+.084,1.91,.163,.246,wood);
  trim.box(x,y+.22,f+.183,1.72,.235,.58,'#b37c4a',.04);
  for(let j=0;j<(id%3===1?2:8);j++)trim.box(x-.635+.18*j,y+1.31,f+.09,.169,2.08,.05,j%3?wood:'#855337');
  for(const h of [.63,1.93])trim.box(x-(id%3===1?.53:0),y+h,f+.123,id%3===1?.35:1.44,.095,.028,'#482717');
  if(id>6)return;
  const a=x+(id%2?1:-1)*w*.353;
  for(let j=0;j<3;j++){
   const xx=a+.417*(j-1),zz=f+.57+.39*(j%2);
   trim.jar(xx,floor(xx,zz),zz,.91+.28*cos(j*3+id),j===2?'#ac5834':'#d39861')
  }
  if(![0,2,4,6].includes(id))return;
  const span=w*.41;
  for(const k of sides){
   const p=x+k*span;
   trim.bar([p,y,f+1.97],[p,y+2.83,f+1.97],.055,wood);
   trim.bar([p,y+2.72,f+1.97],[p,y+3.13,f],.045,wood);
   for(let j=0;j<4;j++)trim.loop(p,y+2.56+j*.039,f+1.97,.064,.017,wheat)
  }
  const pt=(r,q,dip=0)=>[x+r*span,y+3.12-.416*q-.212*sin(q*PI)-.25*q*(1-r*r)+.028*cos(19*r)-dip,f+q*1.97];
  for(let j=0;j<48;j++){
   const a=j/24-1,b=a+1/24,tone=[brick,brick,'#cb6f38','#f4c489'][Math.floor(j/3)%4];
   for(let t=0;t<7;t++)trim.fabric(pt(a,t/7),pt(b,t/7),pt(a,(t+1)/7),pt(b,(t+1)/7),tone);
   trim.fabric(pt(a,1),pt(b,1),pt(a,1,.17),pt(b,1,.17),tone)
  }
 });
 houses.finish(parent,clay);trim.finish(parent,material)
}
function gathering(parent,batch,X,Z,floor){
 const people=[],colours=['#bf4327','#893526','#b66d48','#e9ba79','#c04d27','#aa8664','#783221','#dfa26c','#ba3d26'];
 let seed=33;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 // Converging arcs leave space for the mount. The lanes are staggered
 // both in radius and in time, with an opening on the camera side.
 for(let ring=0;ring<3;ring++){
  const count=[10,13,16][ring];
  for(let j=0;j<count;j++){
   const a=1.12+4.72*(j+.44*ring+.2*random())/count;
   const r=2.54+1.01*ring+random()*.34;
   const x=Math.cos(a)*r,z=Math.sin(a)*r*.85;
   const start=5.4+ring*.78+random()*.96;
   const sx=x+(x<-1?-3.65-random()*1.59:x>1?3.52+random()*1.6:random()-1);
   const sz=z>0?z+3.37+random()*1.45:z<-1?Math.max(-5.7,z-3.5):z-1.61;
   // Some people are already talking at the stalls when the call comes.
   const streetZ=sx>3.85||sx<-6.15?Math.max(sz,-3.49+1.43*(.5+.5*sin(j*7+ring*4))):sz;
   people.push({x,z,sx,sz:streetZ,start,duration:1.86+random()*1.49,size:1.8+random()*.25,
    colour:new T.Color(colours[Math.floor(random()*colours.length)]),delay:random()*1.4})
  }
 }
 const crowd=batch(parent,people.length,2),m=new T.Matrix4(),q=new T.Quaternion(),axis=new T.Vector3(0,1,0);
 const pos=new T.Vector3(),scale=new T.Vector3();
 return (s,t)=>{
  crowd.start(t);
  for(const man of people){
   const {x,z,sx,sz,start,duration}=man;
   const f=limit((s-start)/duration),p=f-sin(tau*f)*.083;
   man.u=blend(sx,x,p);man.v=blend(sz,z,p);man.walk=f;man.progress=p
  }
  // Resolve personal space from the same initial state on every seek.
  for(let pass=0;pass<8;pass++)for(let i=0;i<people.length;i++){
   const a=people[i];
   for(let j=0;j<i;j++){
    const b=people[j],dx=a.u-b.u,dz=a.v-b.v,dd=dx*dx+dz*dz;
    if(dd>.81*.81)continue;
    const h=.5*(.81/Math.sqrt(dd+.000001)-1);
    a.u+=dx*h;b.u-=dx*h;a.v+=dz*h;b.v-=dz*h
   }
   a.u=Math.max(-7.23,a.u);
   a.v=Math.max(a.v,a.u>3.85||a.u<-6.15?-3.59:-5.88);
  }
  people.forEach(({x,z,sx,sz,start,duration,size,colour,delay,u,v,walk:f,progress:p},j)=>{
   const a=X+u,b=Z+v,y=floor(a,b);
   const walk=smooth(f,0,.16)*(1-smooth(f,.76,1));
   const heading=Math.atan2(x-sx,z-sz),turn=Math.atan2(-x,-z)-heading;
   const listen=smooth(s,4.42+delay,5.47+delay);
   const yaw=heading+(1-listen)*2.38*sin(j*5.12)+Math.atan2(sin(turn),cos(turn))*smooth(f,.47,1)+.151*sin(t*1.5+4*j);
   m.compose(pos.set(a,y+size*.427,b),q.setFromAxisAngle(axis,yaw),scale.setScalar(size));
   const respond=j%3===1?smooth(s,start+duration+delay-.56,start+duration+delay)*(.77+.46*sin(s*3+j)):0;
   crowd.put(j,m,colour,size,y,Math.hypot(sx-x,sz-z)*p,walk,respond)
  });
  crowd.finish()
 }
}
const mountX=-5.86,roadZ=2.1,cityX=mountX-13.8;
const run=s=>3.84*(Math.max(s,0)-.19*(1-Math.exp(-Math.max(s,0)/.19)));
function ride(s){
 const travel=Math.max(0,s-3.36),end=Math.min(1.6,Math.max(0,travel-2.2));
 return 4.6*(Math.min(travel,2.2)+end-end*end/3.2)
}
export function createDispatch(scene,batch,puff,floor,clay){
 const root=group(scene),streetSet=group(root),camel=group(root),runner=group(root);
 const {rider,grip,step,drawReins}=mount(camel,puff),figure=group(runner),move=courier(figure,grip);
 const shadow=new T.Mesh(new T.PlaneGeometry(1.3,.69),new T.MeshBasicMaterial({color:'#321805',transparent:true,opacity:.73,map:puff,depthWrite:false}));
 shadow.rotation.x=-PI/2;runner.add(shadow);shadow.position.y=.019;
 street(streetSet,cityX,roadZ,floor,clay);
 const gather=gathering(streetSet,batch,cityX,roadZ,floor);
 const dust=Array.from({length:18},()=>{
  const obj=new T.Sprite(new T.SpriteMaterial({map:puff,color:'#efc587',transparent:true,depthWrite:false}));
  root.add(obj);return obj
 });
 return (u,t,normal)=>{
  root.visible=u>4.78&&u<5.8-1e-8;
  if(!root.visible)return normal;
  const s=(u-5.4)*30,d=run(s),mounted=s>=3.36-1e-8,dist=ride(s);
  const x=6.36-d,z=1.67+smooth(s,-1,2.8)*1.04,mx=mountX-dist,base=floor(mx,roadZ);
  const speed=mounted?1-limit((s-5.56)/1.6):1-Math.exp(-Math.max(s,0)/.19);
  const call=smooth(s,5.48,6.19)*(1-.58*smooth(s,7.08,7.89)+.58*smooth(s,8.27,8.88))*(1-.85*smooth(s,10.29,11.59));
  streetSet.visible=mounted;runner.visible=!mounted;
  if(mounted)gather(s,t);
  runner.position.set(x,floor(x,z),z);
  runner.rotation.y=blend(-.43,-PI,smooth(s,-1.34,.06));
  camel.rotation.y=PI;camel.position.set(mx,base,roadZ);
  step(dist, mounted?speed:0,(a,b)=>floor(mx-a,roadZ-b)-base,s);
  const parent=mounted?rider:runner;
  if(figure.parent!==parent)parent.add(figure);
  figure.position.set(0,0,0);move(s,d,speed,mounted,call);
  drawReins(mounted);
  dust.forEach((obj,i)=>{
   const age=(s*1.16+i/18+10)%1,when=s-age*.86;
   obj.visible=when>.05&&when<7.1;
   if(!obj.visible)return;
   const riding=when>=3.36;
   const a=(riding?mountX-ride(when):6.36-run(when))+(riding?.72:.19)+age*.45;
   const b=(riding?roadZ:z)+.28*sin(i*34)+age*.19;
   obj.position.set(a,floor(a,b)+.044+age*.32,b);
   obj.scale.set(.38+age*1.23,.17+age*.68,1);
   obj.material.opacity=(riding?.23:.18)*sin(PI*age)*(1-age)
  });
  if(mounted){
   const open=smooth(s,5.49,10.72),arc=smooth(s,4.55,13.3);
   return [mx-.26-.57*open,base+1.81-.79*open,roadZ,7.34+6.29*open,-.205+.67*arc,.066+.351*open]
  }
  const focus=smooth(s,-2.44,.32),wide=smooth(s,1.84,3.47);
  const shot=[x-.39-.28*wide,runner.position.y+.94+.28*wide,z,4.14+1.48*wide,-.22+.36*wide,.088+.024*wide];
  return normal.map((value,i)=>blend(value,shot[i],focus))
 }
}
