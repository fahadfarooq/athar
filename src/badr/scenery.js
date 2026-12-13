// Hand-shaped scenery for Madinah and the valley. Independent random streams
// keep the caravan and the other animated subjects stable when props change.
import * as T from 'three';
import {Surface,rings} from './caravan.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const {sin,cos,PI}=Math, tau=PI*2,V=(...p)=>new T.Vector3(...p);
const wheat='#dcb375',wood='#78482a',earth='#563622',chalk='#ffde9e';
const standard=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.94});
const matte=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
const dye=(colour,v=1)=>new T.Color(colour).multiplyScalar(v);
function leafMaterial(clock){
 const m=matte.clone();
 m.onBeforeCompile=shader=>{
  shader.uniforms.wind=clock;
  shader.vertexShader='uniform float wind;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float y=smoothstep(3.9,6.7,position.y);
   float phase=wind*1.26+position.x*.81+position.z*.9+modelMatrix[3].x;
   transformed.x+=y*(.048*sin(phase)+.021*sin(phase*1.84));
   transformed.y+=y*.038*sin(phase*1.22);
  `)
 };
 return m
}
function rng(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
export class Workshop extends Surface{
 box(x,y,z,w,h,d,c,rad=0,a=0){
  const g=rad?new RoundedBoxGeometry(w,h,d,1,rad):new T.BoxGeometry(w,h,d);
  this.add(g.rotateY(a).translate(x,y,z),c)
 }
 bar(a,b,r,tone,r2=r,n=8){
  const p=V(...a),end=V(...b),d=end.clone().sub(p);
  const q=new T.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize());
  const g=new T.CylinderGeometry(r2,r,d.length(),n);
  this.add(g.applyQuaternion(q).translate(...p.lerp(end,.5).toArray()),tone)
 }
 loop(x,y,z,r,width,c,n=22){
  this.add(new T.TorusGeometry(r,width,5,n).rotateX(PI/2).translate(x,y,z),c)
 }
 fabric(a,b,c,d,tone){
  const j=this.p.length/3,col=dye(tone);
  for(const p of [a,b,c,d])this.put(...p,col);
  this.ix.push(j,j+1,j+2,j+1,j+3,j+2)
 }
 jar(x,y,z,k,c='#b26a44',handle=true){
  const profile=[[.13,0],[.17,.033],[.225,.18],[.25,.31],[.24,.39],[.197,.456],[.118,.501],[.096,.536],[.1,.58],[.12,.599],[.121,.625],[.088,.631],[.078,.61],[.079,.54],[.143,.464],[0,.458]];
  const base=this.p.length/3,n=18;
  rings(this.ix,base,n,profile.length);
  for(let i=0;i<profile.length;i++){
   const [r,h]=profile[i];
   for(let j=0;j<n;j++){
    const a=tau*j/n;
    this.put(x+k*r*sin(a),y+k*h,z+k*r*cos(a),dye(c),i>11?.16:i===10?1.34:1+.035*sin(7*a))
   }
  }
  for(const [h,r,t] of [[.317,.249,earth],[.34,.249,wheat],[.39,.238,earth],[.413,.222,wheat]])this.loop(x,y+k*h,z,k*r,.009*k,t);
  if(handle)for(const side of [-1,1]){
   this.cord([[.083,.557],[.19,.568],[.228,.517],[.214,.452],[.18,.419]].map(([a,b])=>[x+k*side*a,y+k*b,z]),.019*k,c)
  }
 }
}
function grass(s,x,y,z,k,rnd){
 for(let i=0;i<18;i++){
  const a=i*2.37,t=.4+rnd()*.72,b=.16+rnd()*.72;
  const v=(r,h,w)=>[x+k*(cos(a)*r-sin(a)*w),y+k*h,z+k*(sin(a)*r+cos(a)*w)];
  const base=s.p.length/3,c=dye(i%3===0?'#8f893e':'#c1a057',.68+.5*rnd());
  for(const [r,h,w] of [[.05,-.054,-.028],[.05,-.054,.028],[b*.4,t*.53,-.017],[b*.4,t*.53,.017],[b,t*.65,0]]){
   s.put(...v(r,h,w),c,.66+.78*h)
  }
  s.ix.push(base,base+1,base+2,base+1,base+3,base+2,base+2,base+3,base+4)
 }
}
function tree(index,mat){
 const p=new T.Group(),s=new Workshop(),rnd=rng(988+index);
 const dx=(rnd()-.5)*1.52,dz=(rnd()-.5)*1.42;
 const centre=t=>[dx*t*t,6.18*t-.19,dz*t*t];
 const base=s.p.length/3,n=13;
 const levels=37;
 rings(s.ix,base,n,levels);
 for(let j=0;j<levels;j++){
  const t=j/(levels-1),[x,y,z]=centre(t);
  for(let i=0;i<n;i++){
   const a=i*tau/n+.17*j,r=.153-.023*t+.057*(1-t)**5+.024*sin(3*a+j*.2);
   s.put(x+sin(a)*r,y+.045*sin(a*3),z+cos(a)*r,dye('#856046'),.72+rnd()*.46);
  }
 }
 // Staggered leaf scars run in spirals around the rough trunk.
 for(let i=0;i<203;i++){
  const t=.015+.982*i/203,[x,y,z]=centre(t),a=i*2.39996;
  const pt=(r,h,w)=>[x+r*cos(a)-w*sin(a),y+h,z+r*sin(a)+w*cos(a)];
  const r=.17+.04*(1-t)**6+.047*t**8,l=.09+.054*t**11;
  const left=pt(r,0,-l),right=pt(r,0,l),lo=pt(.122,-.17,0),hi=pt(r+.02,.052,0);
  const q=s.p.length/3,c=dye('#8a603b',.61+rnd()*.54);
  for(const [point,f] of [[left,.94],[right,.81],[lo,.67],[hi,1.32],[pt(.11,.046,0),.39]])s.put(...point,c,f);
  s.ix.push(q,q+2,q+3,q+2,q+1,q+3,q,q+3,q+4,q+3,q+1,q+4)
 }
 const origin=V(...centre(1));
 for(let f=0;f<23;f++){
  const a=f*2.4+.17*rnd(),tier=f/23,up=.25+tier*1.17;
  const len=2.19+rnd()*.94,reach=len*(1-.47*tier**4),sag=.85+.23*rnd();
  const u=V(cos(a),0,sin(a)),v=V(-sin(a),0,cos(a));
  const spine=t=>origin.clone().addScaledVector(u,t*reach).addScaledVector(v,.19*t*t*sin(21*f)).add(V(0,len*(up*t-sag*t*t),0));
  const c=dye(['#7b8034','#8e944c','#60783b','#9a9b48','#516531'][f%5],.74+.4*rnd());
  for(let j=0;j<13;j++){
   const t=j/13,x=spine(t),b=spine((j+1)/13);
   const w=.033-.024*t;
   s.fabric(x.clone().addScaledVector(v,w).toArray(),x.clone().addScaledVector(v,-w).toArray(),b.clone().addScaledVector(v,w).toArray(),b.clone().addScaledVector(v,-w).toArray(),'#958444')
  }
  for(let j=1;j<=25;j++)for(const k of [-1,1]){
   const t=(j+.27*k)/27,A=spine(t),B=spine(t+.036);
   const width=(.031+.37*sin(t*PI)**.68)*(.78+.46*rnd());
   const end=A.clone().addScaledVector(v,k*width).addScaledVector(u,.1+.47*width);
   end.y+=width*(.54*up-1.45*t-.34*rnd());
   const mid=A.clone().lerp(end,.47);mid.y+=.061;
   const b=s.p.length/3;
   for(const [p,m] of [[A,.65],[B,.88],[mid,1.13],[mid.clone().lerp(B,.16).addScaledVector(u,.05),.98],[end,1.27]])s.put(...p.toArray(),c,m);
   s.ix.push(b,b+1,b+2,b+1,b+3,b+2,b+2,b+3,b+4)
  }
 }
 for(let i=0;i<6;i++){
  const pt=origin.clone().add(V(.32*cos(i),-.35-.17*rnd(),.31*sin(i)));
  s.bar(origin.toArray(),pt.toArray(),.017,'#8f7428',.009,5);
  for(let j=0;j<8;j++)s.oval(pt.x+.077*sin(j*2.4),pt.y-.034*j,pt.z+.07*cos(j*2.4),.062,.095,.059,j%2?'#ac6828':'#c48439',0,5)
 }
 return s.finish(p,mat)
}
export function groves(clock){
 const mat=leafMaterial(clock);
 const stems=[0,1,2].map(i=>tree(i,mat));
 return (parent,x,y,z,h,a,i)=>{
  const g=stems[i%3].clone();g.position.set(x,y,z);g.rotation.y=a;g.scale.setScalar(h/6);parent.add(g)
 }
}
export function valleyEdges(parent,floor){
 const s=new Workshop(),rnd=rng(71245);
 for(let i=0;i<290;i++){
  const a=i*2.3999,r=29+rnd()*29,x=r*cos(a)*1.29,z=r*sin(a);
  if(Math.abs(z)<2.6||Math.abs(x)<20&&Math.abs(z)<42)continue;
  const k=.076+.47*rnd()**2;
  grass(s,x,floor(x,z),z,k,rnd);
  if(i%3===0)s.oval(x+.18,floor(x,z)-.07,z,k*1.2,k*.79,k*.84,'#997650',.19,7)
 }
 for(let i=0;i<55;i++){
  const a=rnd()*tau,d=3+rnd()*8,x=31+d*cos(a),z=6+d*sin(a);
  if(z>6&&x>31&&x<36)continue;
  grass(s,x,floor(x,z),z,.1+.32*rnd(),rnd)
 }
 s.finish(parent,matte)
}

// The well is built in offset courses. Each stone is a bevelled, tapered
// wedge, keeping the joints narrow on both surfaces of the ring.
export function well(parent,bucket,floor,wx,wz,clock){
 const s=new Workshop(),rnd=rng(224);
 const hub=new T.Group();parent.add(hub);hub.position.set(wx,floor(wx,wz)-.034,wz);
 const palette=['#bf946b','#b98d61','#a8825f','#ca9c69','#c8a47f','#967251'];
 for(let row=0;row<6;row++)for(let j=0;j<19;j++){
  const n=19,a=(j+row*.49)*tau/n,hh=row===5?.223:.202;
  const y=-.08+row*.205,x=.012*rnd();
  const g=new RoundedBoxGeometry(.986,hh,row===5?.438:.365,2,.031);
  const p=g.attributes.position;
  for(let k=0;k<p.count;k++){
   const b=a+p.getX(k)*tau/n,r=1.278+p.getZ(k)+x;
   p.setXYZ(k,r*cos(b),p.getY(k)+y+.007*sin(55*b+4*j),r*sin(b))
  }
  g.computeVertexNormals();
  s.add(g,palette[Math.floor(rnd()*palette.length)])
 }
 for(const sign of [-1,1]){
  const x=sign*1.54;
  s.bar([x,-.33,0],[x,3.48,0],.112,wood,.094,13);
  for(let j=0;j<14;j++){
   const a=j*tau/14;
   s.bar([x+.108*cos(a),.14,.108*sin(a)],[x+.096*cos(a),3.44,.096*sin(a)],.007,j%2?'#543326':'#9c693d',.004,5)
  }
  s.bar([x,2.56,0],[sign*1.06,3.158,0],.053,earth,.051);
  for(let j=0;j<6;j++)s.loop(x,2.91+j*.038,0,.111,.021,wheat);
  for(let j=0;j<3;j++)s.loop(x,3.288+j*.037,0,.102,.02,'#c69a5d');
  for(let i=-1;i<=1;i++)s.cord([[x-.1,3+i*.03,-.04],[x,3.14+i*.025,.133],[x+.096,3.31+i*.04,.03]],.014,'#d7b37c');
 }
 s.bar([-1.83,3.155,0],[1.94,3.155,0],.095,earth,.11,15);
 for(let i=0;i<16;i++)s.add(new T.TorusGeometry(.127+.008*sin(i*4),.02,7,24).rotateY(PI/2).translate(-.21+.038*i,3.16,0),i%2?'#bb8c55':wheat);
 // Loose coil resting on the sand, handled jars and a low water bowl.
 const base=floor(wx,wz)-.034;
 for(let j=0;j<6;j++){
  const x=-1.45+.013*j,z=1.36-.013*j;
  s.loop(x,floor(wx+x,wz+z)-base+.018*j,z,.232+.026*sin(j),.019,wheat,26)
 }
 for(const [x,z,k,c] of [[-1.07,1.56,1.16,'#ad5936'],[-.55,1.86,.91,'#c47a49'],[-1.21,2,.64,'#a26236'],[1.84,-.21,1.04,'#ba7541']]){
  s.jar(x,floor(wx+x,wz+z)-base-.017,z,k,c)
 }
 s.finish(hub,standard);
 const water=new T.Mesh(new T.CircleGeometry(1.14,64),new T.MeshStandardMaterial({color:'#356362',roughness:.24,emissive:'#0c2424'}));
 water.rotation.x=-PI/2;water.position.y=.52;hub.add(water);
 const ripples=Array.from({length:4},()=>{
  const r=new T.Mesh(new T.RingGeometry(.965,1,56),new T.MeshBasicMaterial({color:'#b6e5cd',transparent:true,depthWrite:false}));
  r.rotation.x=-PI/2;hub.add(r);return r
 });
 const b=new Workshop();
 for(let i=0;i<18;i++){
  const a=tau*i/18;
  const g=new T.CylinderGeometry(.204,.157,.348,2,1,true,a,.341);
  b.add(g.translate(0,.151,0),i%2?'#835332':'#9c653a')
 }
 for(const [y,r] of [[0,.164],[.267,.201],[.327,.203]])b.loop(0,y,0,r,.013,y===.327?wheat:'#4b2b1b');
 b.bar([0,.222,0],[0,.241,0],.187,'#4e7972',.187,22);
 for(const k of [-1,1]){
  b.bar([k*.202,.265,0],[0,.59,0],.0125,wheat);
  b.oval(k*.202,.266,0,.021,.025,.025,'#dfb974',0,8)
 }
 b.loop(0,.581,0,.028,.012,earth);b.finish(bucket,standard);
 return (time,by,rope)=>{
  const f=clock.value,top=hub.position.y+3.16;
  for(let j=0;j<4;j++){
   const age=(f*.58+j*.25)%1;
   const r=ripples[j];r.scale.setScalar(.095+.82*age);r.position.set(.14,.528+j*.001,.13);
   r.material.opacity=(1-age)*(.23+.27*by)
  }
  const sway=.042*sin(f*1.7);
  bucket.position.set(wx+.14+sway,hub.position.y+by,wz+.13+.032*cos(f*1.27));
  bucket.rotation.y=.22*sin(f*.87);
  const a=V(wx+.14,top,wz+.13),b=bucket.position.clone().add(V(0,.59,0));
  rope.position.copy(a).lerp(b,.5);rope.scale.y=b.distanceTo(a);
  rope.quaternion.setFromUnitVectors(V(0,1,0),a.sub(b).normalize())
 }
}
export function market(parent,floor,houses){
 const s=new Workshop(),rnd=rng(7848);
 for(const [x,z,w,h,d,y] of houses){
  const face=z+d/2;
  // Slender timber jambs, battened shutters, woven shades and roof timbers.
  for(const k of [-1,1]){
   s.box(x-.38+.675*k,y+1.09,face+.118,.106,2.145,.16,wood);
   const wall=x+k*(w/2+.035);
   for(const t of [-1,1]){
    const windowZ=z+t*d*.345;
    s.box(wall,y+h*.69-.326,windowZ,.188,.073,.64,wood);
    for(const yoff of [-.24,-.09,.06,.21])s.box(wall,y+h*.69+yoff,windowZ,.072,.034,.436,'#95603d')
   }
   for(let j=0;j<8;j++)s.bar([wall-k*.052,y+h-.25,z-2.27+j*.64],[wall+k*.211,y+h-.25,z-2.27+j*.64],.064,wood,.054,6);
   for(let j=0;j<3;j++)s.box(wall,y+h-.81,z+.32*(j-1),.036,.14,.146,earth)
  }
  const open=rnd()>.57;
  for(let i=0;i<(open?3:8);i++)s.box(x-1.002+i*.155+.078,y+1.07,face+.134,.149,2.03,.041,i%3?wood:'#8b5634');
  for(const a of [.46,1.59])s.box(x-.38-(open?.386:0),y+a,face+.159,open?.46:1.26,.106,.066,'#573520');
  s.box(x-.38,y+.13,face+.34,1.46,.24,.47,'#a77a51',.026);
  if(Math.abs(x)<10){
   const ix=x-Math.sign(x)*(w/2+.09),iz=z+.28;
   for(let j=0;j<10;j++){
    const d=iz-.64+.149*j;
    s.box(ix,y+1.12,d,.054,2.24,.143,j%2?'#704327':'#815036')
   }
   for(const a of [.48,1.67,2.23])s.box(ix-.05*Math.sign(x),y+a,iz,.17,.108,1.58,earth);
   s.box(ix,y+.18,iz,.66,.26,1.84,'#c28e62',.035);
   for(let i=0;i<3;i++){
    const xx=ix-.35*Math.sign(x),zz=iz-1.41-.46*i;
    s.jar(xx,floor(xx,zz)-.03,zz,.68+.58*rnd(),i?'#c47c48':'#a95331',false)
   }
  }
 }
 s.finish(parent,matte);
 const m=new Workshop();
 for(const [x,z] of [[-6.7,5],[6.6,-3.6],[-7.6,-12.2],[6.6,-20.8]]){
  for(const sign of [-1,1]){
   const a=x+sign*2.78;
   m.bar([a,-.18,z+3],[a,2.73,z+3],.057,wood,.047);
   m.bar([a,2.58,z+3],[a,2.86,z-.1],.041,wood);
   for(let i=0;i<5;i++)m.loop(a,2.35+i*.039,z+3,.059,.018,wheat,12);
  }
  const pt=(f,t)=>[x-2.8+5.6*f,2.9-.35*t-.22*sin(PI*t)-.21*sin(PI*f)*t+.036*cos(12*PI*f),z+t*3];
  const trim=(f,t)=>{const a=pt(f,1);a[1]-=(.217+.046*cos(f*PI*12))*t;a[2]+=.045*t*cos(20*f);return a};
  for(let j=0;j<72;j++){
   const l=j/72,r=(j+1)/72,tone=['#903621','#c47041','#f1c087','#ae4f30'][Math.floor(j/6)%4];
   for(let a=0;a<9;a++)m.fabric(pt(l,a/9),pt(r,a/9),pt(l,(a+1)/9),pt(r,(a+1)/9),tone);
   m.fabric(trim(l,0),trim(r,0),trim(l,.78),trim(r,.78),tone);
   m.fabric(trim(l,.78),trim(r,.78),trim(l,.91),trim(r,.91),wheat);
   m.fabric(trim(l,.91),trim(r,.91),trim(l,1),trim(r,1),earth)
  }
  const marketY=floor(x,z+2.4);
  m.box(x,marketY+.4,z+2.17,4.47,.8,.96,wood,.055);
  m.box(x,marketY+.8,z+2.17,4.68,.08,1.12,wheat,.024);
  for(let j=0;j<6;j++){
   const xx=x-1.85+.74*j;
   m.bar([xx,marketY+.84,z+2.25],[xx,marketY+1.058,z+2.25],.21,'#b47942',.337,17);
   for(let a=0;a<6;a++)m.loop(xx,marketY+.877+.037*a,z+2.25,.235+.021*a,.012,a%2?wood:wheat,18);
   for(let a=0;a<37;a++){
    const rr=.044*Math.sqrt(a),angle=a*2.398;
    m.oval(xx+rr*cos(angle),marketY+1.18-rr*.42,z+2.25+rr*sin(angle),.054,.054,.063,dye(['#c36526','#d59843','#773419'][j%3],.7+.51*rnd()),.42*a,6)
   }
  }
  for(const k of [-1,1]){
   const xx=x+k*2.44;
   m.jar(xx,floor(xx,z+2.61)-.01,z+2.61,1.47,'#ac6542')
  }
 }
 m.finish(parent,matte)
}

// Bowed fabric panels, ridge ropes, rolled bedding and an open entrance.
// These props move together as camp is relocated.
export function shelter(parent,scale,index,clock){
 const s=new Workshop(),rnd=rng(index*134+48);
 const cloth=[['#85442c','#8f4c36','#51271d'],['#6a4a35','#74503c','#432d25'],['#6b392e','#603227','#41221b']][index%3];
 const pt=(k,a,t)=>{
  const x=2.56*a+.024*sin(8*t)*a,z=t*1.71;
  const h=2.41-1.59*a-.26*sin(PI*a)-.22*(1-t*t)*(.67+.36*a)+.034*sin(t*18+a);
  return [k*x,h,z]
 };
 for(const k of [-1,1]){
  for(let j=0;j<36;j++){
   const a=j/18-1,b=(j+1)/18-1,edge=Math.min(j,35-j),c=edge===2||edge===6?wheat:edge<=1||edge===4?cloth[2]:cloth[Math.floor(edge/2)%2];
   for(let m=0;m<11;m++){
    s.fabric(pt(k,m/11,a),pt(k,m/11,b),pt(k,(m+1)/11,a),pt(k,(m+1)/11,b),c)
   }
   const bottom=t=>[2.58*k,-.18,t*1.71];
   s.fabric(pt(k,1,a),pt(k,1,b),bottom(a),bottom(b),c);
   const e=j/36,f=(j+1)/36;
   s.fabric(pt(k,e,-1),pt(k,f,-1),[k*e*2.56,-.18,-1.71],[k*f*2.56,-.18,-1.71],cloth[1]);
   const flap=(t,v)=>[k*(2.56*t+(1-t)*(.66+.64*sin(v*PI*.74)+.37*v)),(1-v)*(2-.98*t)-.16*v,1.69+.06*cos(t*42)+.032*sin(v*4)];
   for(let i=0;i<5;i++)s.fabric(flap(e,i/5),flap(f,i/5),flap(e,(i+1)/5),flap(f,(i+1)/5),j<2?wheat:cloth[Math.floor(j/6)%2]);
  }
  s.cord(Array.from({length:13},(_,j)=>pt(k,j/12,1)),.031,wheat);
  s.bar([0,-.14,1.66*k],[0,2.58,1.66*k],.06,wood,.044);
  for(let i=0;i<6;i++)s.loop(0,2.26+.039*i,1.66*k,.063,.02,wheat,10);
  for(const z of [-1.71,0,1.71]){
   const end=[3.05*k,.08,z*1.18];
   s.cord([pt(k,1,z/1.71),[k*2.8,.35,z*1.09],end],.016,wheat);
   s.bar([3*k,-.16,z*1.18],[3.08*k,.17,z*1.18],.04,earth,.041)
  }
 }
 for(let i=0;i<27;i++)s.box(.3,.031,1.09+i*.072,1.98,.028,.076,[0,2,20,23].includes(i)?wheat:cloth[i%3]);
 for(const k of [-1,1]){
  s.jar(1.91*k,-.02,2.06,.8+.55*rnd(),k===1?'#9e5536':'#c48343');
  s.bar([-.98,k*.15+.42,.61],[.38,k*.15+.42,.61],.165,k>0?earth:wheat,.153,16);
 }
 parent.scale.setScalar(scale);
 const mat=matte.clone();
 mat.onBeforeCompile=shader=>{
  shader.uniforms.wind=clock;
  shader.vertexShader='uniform float wind;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float weight=smoothstep(1.61,1.72,position.z)*(1.-smoothstep(1.75,1.91,position.z));
   transformed.z+=.057*weight*sin(2.*wind+3.*position.x+2.*position.y)*smoothstep(0.,.45,position.y);
  `)
 };
 s.finish(parent,mat);
 parent.userData.scale=scale
}
export function hearth(parent,puff){
 const s=new Workshop(),rnd=rng(988);
 for(let i=0;i<15;i++){
  const a=tau*i/15;
  s.oval(.54*cos(a),.076,.54*sin(a),.105+.067*rnd(),.08+.091*rnd(),.119,dye('#796148',.7+.5*rnd()),a*.26,8)
 }
 for(let j=0;j<10;j++){
  const a=j*2.4;
  s.bar([.42*cos(a),.08,.42*sin(a)],[-.12*cos(a),.27,-.12*sin(a)],.051,earth,.068)
 }
 s.finish(parent,matte);
 const flames=[];
 for(let j=0;j<13;j++){
  const f=new T.Mesh(new T.SphereGeometry(1,9,8),new T.MeshBasicMaterial({color:j%2?'#ffb029':'#ffe78f',transparent:true,opacity:.88,depthWrite:false,blending:T.AdditiveBlending}));
  const p=f.geometry.attributes.position;
  for(let i=0;i<p.count;i++){
   const y=p.getY(i),r=1-.67*y;
   p.setXYZ(i,p.getX(i)*r+.48*y*y,y,p.getZ(i)*r)
  }
  parent.add(f);flames.push(f)
 }
 const glow=new T.Sprite(new T.SpriteMaterial({map:puff,color:'#ff842b',transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
 glow.scale.set(2.87,2.2,1);glow.position.y=.49;parent.add(glow);
 const count=42,geo=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(count*3),3);
 geo.setAttribute('position',pos);
 const embers=new T.Points(geo,new T.PointsMaterial({color:'#ffbc52',size:.053,transparent:true,map:puff,depthWrite:false,blending:T.AdditiveBlending}));embers.frustumCulled=false;parent.add(embers);
 return (t,rain,alpha)=>{
  const intensity=1-rain*.49;
  glow.material.opacity=(.53+.08*sin(t*10.2))*intensity*alpha;
  flames.forEach((f,j)=>{
   const a=j*2.3999,r=.26*(j/13),h=(.31+.065*sin(t*8.29+j*9)+.05*sin(t*12+j)-r*.48)*intensity;
   f.scale.set(.082,h,.11);f.position.set(r*cos(a),.11+h,r*sin(a));
   f.rotation.z=-.17+.31*sin(t*6.3+3*j);f.material.opacity=.81*alpha
  });
  for(let j=0;j<count;j++){
   const p=(t*.54+j*.684)%1;
   pos.setXYZ(j,.29*sin(j*53+p*6)+p*p*.61,.24+p*1.83,.26*cos(j*19+p*3))
  }
  pos.needsUpdate=true;embers.material.opacity=alpha*intensity*.84
 }
}
// Lashings and stitched selvage. Wind deforms the banner itself in valley.src.
export function standardDetails(root,canvas){
 const s=new Workshop(),g=canvas.getContext('2d');
 for(let i=0;i<3;i++){
  for(let j=0;j<5;j++)s.loop(0,3.29+i*.784+.02*j,0,.059,.012,wheat,14)
 }
 s.oval(0,5.09,0,.071,.075,.071,wood,0,10);
 s.cord([[.02,4.91,0],[-.07,4.88,.01],[-.19,4.68,.025],[-.16,4.45,.057]],.014,wheat);
 s.finish(root,matte);
 g.save();
 g.fillStyle='#f4d69e';g.fillRect(2,0,11,256);
 g.strokeStyle='#926c46';g.setLineDash([4,4]);g.lineWidth=1.6;g.strokeRect(21,21,470,214);
 for(let j=0;j<256;j+=3){g.fillStyle='#361a0c17';g.fillRect(0,j,512,1)}
 g.restore()
}
// Sculpt the longitudinal furrow into a continuous seed coat.
export function pit(parent,x,z,angle,scale){
 const s=new Workshop(),n=64,m=53;
 rings(s.ix,0,n,m);
 const base=dye('#be6c33');
 for(let i=0;i<m;i++)for(let j=0;j<n;j++){
  const p=(i/(m-1)-.5)*PI,a=j*tau/n,f=sin(p),w=cos(p)**.82*(1-.1*f+.038*sin(4*p+.2));
  const furrow=Math.exp(-((sin(a)*8+.2*sin(4*p))**2))*Math.max(cos(a),0);
  const grain=.025*cos(17*a+3*p)+.021*sin(22*a+sin(6*p))+.018*sin(140*p+17*a);
  const Y=.00625+w*(.005* cos(a)-.0024*furrow+.00045*sin(3*p)+.0002*cos(a*8));
  const Z=.00765*w*sin(a)*(1+grain)+.0005*cos(3*p);
  s.put(.021*f,Y,Z,base,(1+grain-.8*furrow+.25*cos(a)+.054*sin(25*a))*(.8+.22*w))
 }
 for(const side of [-1,1]){
  const points=Array.from({length:15},(_,j)=>{
   const p=(j/14-.5)*2.52,w=cos(p)**.82*(1-.1*sin(p)+.038*sin(4*p+.2));
   return [.021*sin(p),.0062+w*(.005+.00042*sin(3*p)),.0005*cos(3*p)+side*.0015*w]
  });
  s.cord(points,.000108,'#e8ae62')
 }
 const g=s.finish(parent,standard);g.position.set(x,-.0015,z);g.rotation.y=angle;g.scale.setScalar(scale)
}
