// Dromedaries for the caravan. All dimensions are in local scene units.
import * as T from 'three';
const {sin,cos,PI,hypot}=Math, TAU=PI*2, sides=[-1,1];
const clamp=v=>Math.max(0,Math.min(1,v)),mix=(a,b,t)=>a+(b-a)*t;
const ease=x=>(x=clamp(x),x*x*(3-2*x));
const vec=(...v)=>new T.Vector3(...v);
const tint=(col,k)=>new T.Color(col).multiplyScalar(k);
function group(parent,x=0,y=0,z=0){
 const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
}

// Profiles are interpolated across the actual surface. The changing section
// makes the back, hump and flanks a single silhouette even from above.
function interpolate(rows,steps){
 const out=[];
 for(let i=0;i<rows.length-1;i++){
  const a=rows[i-1]||rows[i],b=rows[i],c=rows[i+1],d=rows[i+2]||c;
  for(let j=0;j<steps;j++){
   const t=j/steps;
   out.push(b.map((v,k)=>v+.5*t*((c[k]-a[k])+t*((2*a[k]-5*v+4*c[k]-d[k])+t*(3*(v-c[k])+d[k]-a[k])))))
  }
 }
 out.push(rows.at(-1));return out
}
export function rings(indices,base,n,m){
 for(let i=0;i<m-1;i++)for(let j=0;j<n;j++){
  const a=base+i*n+j,b=base+i*n+(j+1)%n;
  indices.push(a,b,a+n,b,b+n,a+n)
 }
}
function mesh(parent,geo,mat){
 const o=new T.Mesh(geo,mat);o.castShadow=o.receiveShadow=true;parent.add(o);return o
}
export class Surface{
 constructor(){this.p=[];this.c=[];this.ix=[]}
 put(x,y,z,col,shade=1){
  this.p.push(x,y,z);this.c.push(col.r*shade,col.g*shade,col.b*shade)
 }
 section(rows,tone,n=16,steps=2,bend=false){
  const path=interpolate(rows,steps),col=new T.Color(tone);
  const base=this.p.length/3;
  rings(this.ix,base,n,path.length);
  path.forEach(([x,y,ry,rz,z=0,k=1],i)=>{
   const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)];
   const angle=bend?Math.atan2(b[1]-a[1],b[0]-a[0]):0;
   for(let j=0;j<n;j++){
    const t=j*TAU/n,f=cos(t),r=Math.max(ry,.0002)*f;
    this.put(x-sin(angle)*r,y+cos(angle)*r,z+Math.max(.0002,rz)*sin(t),col,k*(.94+.11*f+.024*cos(j*3.5+i*.75)))
   }
  });
  // Give the ends a separate rim so they stay flat when normals are smoothed.
  for(const k of [0,path.length-1]){
   const [x,y,,,z=0]=path[k],center=this.p.length/3;
   this.put(x,y,z,col,.92);
   for(let j=0;j<n;j++){
    const v=(base+k*n+j)*3;
    this.put(this.p[v],this.p[v+1],this.p[v+2],col,.94);
    const a=center+1+j,b=center+1+(j+1)%n;
    this.ix.push(center,k?a:b,k?b:a)
   }
  }
 }
 oval(x,y,z,rx,ry,rz,col,rzAngle=0,n=12){
  const g=new T.SphereGeometry(1,n,Math.max(5,n>>1));
  g.scale(rx,ry,rz).rotateZ(rzAngle).translate(x,y,z);this.add(g,col)
 }
 add(g,tone){
  const col=new T.Color(tone),base=this.p.length/3,p=g.attributes.position;
  for(let i=0;i<p.count;i++)this.put(p.getX(i),p.getY(i),p.getZ(i),col);
  if(g.index)for(let j=0;j<g.index.count;j++)this.ix.push(base+g.index.getX(j));
  else for(let j=0;j<p.count;j++)this.ix.push(base+j);
  g.dispose()
 }
 cord(points,r,tone,closed=false){
  const line=new T.CatmullRomCurve3(points.map(p=>vec(...p)),closed);
  this.add(new T.TubeGeometry(line,Math.max(6,points.length*2),r,6,closed),tone)
 }
 finish(parent,mat){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));
  g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));
  g.setIndex(this.ix);g.computeVertexNormals();g.computeBoundingSphere();
  return mesh(parent,g,mat)
 }
}

// Sample the very triangles that the renderer draws, including the displacement
// of the sand grid. The analytic terrain alone leaves a small gap under the pads.
export function floorSampler(geo,estimate){
 const p=geo.attributes.position,idx=geo.index.array;
 const {width,height,widthSegments:n,heightSegments:m}=geo.parameters;
 return (x,z)=>{
  const ix=Math.floor((x/width+.5)*n),iz=Math.floor((z/height+.5)*m);
  for(let j=iz-1;j<=iz+1;j++)for(let i=ix-1;i<=ix+1;i++)for(let k=0;k<2;k++){
   const offset=(j*n+i)*6+3*k,a=idx[offset],b=idx[offset+1],c=idx[offset+2];
   const dx=x-p.getX(a),dz=z-p.getZ(a),bx=p.getX(b)-p.getX(a),bz=p.getZ(b)-p.getZ(a),cx=p.getX(c)-p.getX(a),cz=p.getZ(c)-p.getZ(a);
   const det=bx*cz-bz*cx,u=(dx*cz-dz*cx)/det,v=(bx*dz-bz*dx)/det;
   if(u>=-1e-6&&v>=-1e-6&&u+v<=1.000001)return (1-u-v)*p.getY(a)+u*p.getY(b)+v*p.getY(c)
  }
  return estimate(x,z)
 }
}
export function torso(parent,mat,coat,rise){
 const s=new Surface();
 // longitudinal section at each station: lower edge, upper edge, half-width
 const outline=[
  [-.977,1.546,1.568,.014],[-.945,1.36,1.685,.106],[-.87,1.22,1.786,.21],
  [-.73,1.17,1.858,.29],[-.57,1.13,1.89,.32],[-.45,1.06,1.97,.36],
  [-.29,1.008,2.125,.412],[-.155,.984,2.315+rise,.43],[-.03,.971,2.395+rise,.435],
  [.105,.979,2.348+rise,.427],[.255,1.007,2.154,.394],[.41,1.04,1.995,.366],
  [.56,1.084,1.932,.342],[.72,1.126,1.87,.317],[.854,1.23,1.75,.259],[.94,1.38,1.618,.16],[.97,1.477,1.52,.02]
 ];
 // Flatten the upper flanks into a narrower, rounded crest.
 const rows=interpolate(outline,3),n=26;
 rings(s.ix,0,n,rows.length);
 const c=new T.Color(coat);
 rows.forEach(([x,lo,hi,w],i)=>{
  for(let j=0;j<n;j++){
   const t=j*TAU/n,a=cos(t),z=w*sin(t)*(1-.39*Math.max(a,0)*ease((hi-1.91)/.32));
   const y=mix(lo,hi,.5+.5*a);
   const shade=.94+.09*a-.19*ease((y-1.93)/.31)+.026*sin(i*3+j*9);
   s.put(x,y,z,c,shade)
  }
 });
 s.finish(parent,mat)
}
const chestX=.645,chestY=1.54;
export function neckAndHead(body,mat,coat,accent,pack=true){
 const neck=group(body,chestX,chestY,0),s=new Surface();
 // Wide base, a low sweep forward and a recurve just below the jaw.
 s.section([[-.19,.056,.204,.211],[-.045,-.004,.316,.285],[.14,-.048,.292,.256],
  [.305,-.042,.246,.211],[.45,.025,.212,.183],[.537,.164,.188,.164],[.563,.361,.166,.143],
  [.554,.56,.149,.136],[.571,.719,.134,.125],[.637,.863,.129,.113],
  [.72,.975,.128,.115],[.816,1.011,.077,.088]],coat,20,3,true);
 const mane=tint(coat,.65);
 for(let j=0;j<13;j++){
  const f=j/12;
  s.oval(.397+.142*f*f*f,.39+.532*f,0,.041+.011*sin(j*2),.061,.042,mane,-.42,7)
 }
 s.finish(neck,mat);
 const head=group(neck,.705,.948,0),h=new Surface(),light=new T.Color(coat).lerp(new T.Color('#f2d299'),.48);
 h.section([[-.107,.065,.028,.043,0,.87],[-.074,.058,.119,.106,0,.95],
  [.014,.051,.169,.141,0,1],[.115,.042,.177,.148,0,1.14],[.21,.024,.153,.134,0,1.08],
  [.303,-.002,.121,.111,0,1.03],[.397,-.035,.099,.103,0,1.12],[.474,-.06,.068,.093,0,1.03],[.493,-.072,.039,.047,0,.92]],coat,18,3);
 h.oval(.414,-.104,0,.137,.089,.114,light,-.03);
 h.oval(.354,-.143,0,.146,.067,.094,light,-.14);
 h.oval(.496,-.091,0,.071,.065,.096,tint(coat,.61),-.04,16);
 h.oval(.278,-.113,0,.138,.069,.084,light,-.33);
 const ears=[];
 for(const side of sides){
  const z=a=>side*a;
  h.oval(.168,.082,z(.136),.046,.033,.015,tint(coat,.46),.1);
  h.oval(.172,.082,z(.147),.029,.022,.013,'#1b100b',.08);
  h.oval(.181,.089,z(.16),.0065,.005,.003,'#ffedc7',0,8);
  h.cord([[.128,.095,z(.146)],[.167,.11,z(.16)],[.204,.101,z(.145)],[.219,.092,z(.142)]],.006,'#44261a');
  h.oval(.152,.131,z(.127),.071,.026,.022,light,-.11);
  h.oval(.51,-.065,z(.085),.036,.009,.009,'#36221a',-.44);
  h.cord([[.342,-.144,z(.096)],[.404,-.153,z(.105)],[.48,-.143,z(.098)],[.529,-.148,z(.059)],[.544,-.15,0]],.006,'#4d2719');
  const ear=group(head,-.025,.152,z(.082)),e=new Surface();
  e.oval(-.028,.054,0,.051,.097,.038,coat,.45);
  e.oval(-.025,.06,z(.021),.031,.065,.022,tint(coat,.44),.46);
  e.finish(ear,mat);ear.rotation.x=side*.47;ears.push(ear);
  h.cord([[.333,-.118,z(.108)],[.205,-.064,z(.14)],[.072,-.023,z(.15)],[-.066,.088,z(.111)],[-.083,.122,0]],.013,accent);
  h.oval(.104,-.017,z(.154),.018,.018,.01,'#e0a951',0,8)
 }
 h.cord(Array.from({length:18},(_,j)=>{
  const a=TAU*j/18;return [.319+.018*cos(a),-.052+.164*cos(a),.12*sin(a)]
 }),.014,accent,true);
 h.cord([[.535,-.14,0],[.553,-.105,0],[.556,-.078,0]],.005,'#562f21');
 h.finish(head,mat);
 if(!pack)return {neck,head,ears};
 const rein=new Surface();
 for(const side of sides){
  const z=a=>side*a;
  rein.cord([[1.016,.889,z(.058)],[.943,.53,z(.126)],[.801,.217,z(.194)],[.64,.115,z(.234)],[.41,.043,z(.242)],[.155,.075,z(.284)],[-.084,.171,z(.35)],[-.2,.21,z(.4)]],.008,'#63412c')
 }
 rein.finish(neck,mat);
 return {neck,head,ears}
}
export function tailFor(parent,mat,coat){
 const tail=group(parent,-.883,1.682),h=new Surface();
 h.section([[0,0,.055,.045],[-.108,-.13,.037,.034],[-.145,-.38,.023,.026],[-.157,-.616,.024,.026]],coat,9,3,true);
 h.section([[-.151,-.495,.023,.017],[-.166,-.68,.047,.04],[-.19,-.81,.041,.038],[-.16,-.96,.004,.007]],tint(coat,.33),10,3,true);
 for(let i=0;i<6;i++){
  const a=i*1.047;
  h.cord([[-.16,-.61,0],[-.18+.038*cos(a),-.75,.032*sin(a)],[-.18+.039*cos(a),-.86,.029*sin(a)],[-.167+.032*cos(a),-.93+.03*sin(a),.012*sin(a)]],.008,tint(coat,.23+.018*i))
 }
 h.finish(tail,mat);
 return tail
}

const dyes=[
 ['#8f3323','#edc687','#3a2520','#c1603b'],
 ['#355455','#e5be7a','#212f33','#aa5c36'],
 ['#8a5130','#efd6a2','#4b2418','#c88344'],
 ['#763026','#ecd49d','#352a25','#be8250']
];
function weave(palette){
 const tex=document.createElement('canvas');tex.width=512;tex.height=256;
 const g=tex.getContext('2d'),[base,cream,dark,trim]=palette;
 const stripe=(y,h,c)=>{g.fillStyle=c;g.fillRect(0,y,512,h)};
 stripe(0,256,base);
 for(const y of [13,74,169,230]){
  stripe(y-5,17,dark);stripe(y-2,2,trim);stripe(y+3,5,cream);stripe(y+10,2,trim)
 }
 const diamond=(x,y,w,c)=>{
  g.fillStyle=c;g.beginPath();g.moveTo(x-w,y);g.lineTo(x,y-w);g.lineTo(x+w,y);g.lineTo(x,y+w);g.fill()
 };
 for(let j=0;j<=8;j++){
  const x=j*64;
  diamond(x,128,31,dark);diamond(x,128,24,cream);diamond(x,128,14,base);diamond(x,128,6,trim);
  for(const y of [44,213]){
   diamond(x,y,15,trim);diamond(x,y,7,dark);diamond(x+32,y,8,cream)
  }
 }
 for(let i=0;i<256;i+=3){stripe(i,1,'#200e0954');stripe(i+1,1,'#fff3c72b')}
 for(let j=0;j<512;j+=4){g.fillStyle='#331c1547';g.fillRect(j,0,1,256)}
 const map=new T.CanvasTexture(tex);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 return new T.MeshStandardMaterial({map,roughness:1,side:T.DoubleSide})
}
function packsFor(parent,mat,cloth,style){
 const load=group(parent),s=new Surface(),[dye,cream,dark,trim]=dyes[style];
 const hide='#613b23',cord='#ceae79',canvas=['#c89b65','#c19661','#9c6a3c','#d2ab71'][style];
 // The raised pads carry two suspended panniers. The central hump stays visible.
 for(const m of sides){
  const z=q=>q*m;
  s.cord([[-.6,1.345,z(.238)],[-.47,1.87,z(.254)],[-.24,2.021,z(.263)],[.102,2.07,z(.281)],[.4,1.88,z(.259)],[.58,1.444,z(.237)]],.051,hide);
  s.cord([[.361,1.82,z(.481)],[.56,1.76,z(.337)],[.786,1.495,z(.31)],[.963,1.28,z(.171)],[1.02,1.258,0]],.023,dye);
  for(let j=0;j<4;j++)s.oval(.857+j*.035,1.396-j*.025,z(.27-j*.021),.019,.026,.02,cream,0,8);
  const face=(u,v)=>{
   const a=2*u-1,b=2*v-1,bulge=1-.15*(a**6)-.12*(b**6);
   return [a*.5-.04,.67*v+1.19+.065*a*a+.02*cos(a*5)*v,z(.392+.095*bulge+.021*cos(a*5.1)+.027*(1-v)-.09*a**6)]
  };
  const fabric=new T.PlaneGeometry(1,1,24,14);
  const {position,uv}=fabric.attributes;
  for(let i=0;i<position.count;i++)position.setXYZ(i,...face(uv.getX(i),uv.getY(i)));
  fabric.computeVertexNormals();mesh(load,fabric,cloth);
  for(let j=0;j<23;j++){
   const [x,y,h]=face((j+.5)/23,0);
   const l=.063+.033*cos(j*2.5);
   s.cord([[x,y+.011,h],[x-.003,y-l*.5,h],[x-.014,y-l,h+z(.014)]],.008,[cream,dye,dark][j%3])
  }
  // Rounded packed goods, a tightly bound textile roll and crossed leather ties.
  const pouch=[[-.575,1.57,.06,.04],[-.525,1.56,.211,.138],[-.372,1.544,.252,.171],
   [-.161,1.542,.239,.166],[.009,1.541,.258,.185],[.205,1.547,.239,.16],[.37,1.551,.228,.164],[.467,1.571,.153,.134],[.496,1.58,.036,.057]];
  const bagZ=.587;
  s.section(pouch.map(([x,y,ry,rz])=>[x,y,ry,rz,z(bagZ)]),style===1?'#9f6940':style===0?'#b98451':canvas,16,2);
  // Patterned flap over the load, tucked behind the leather ties.
  const panel=new T.PlaneGeometry(1,1,24,12);
  const attr=panel.attributes,profile=interpolate(pouch,2);
  for(let i=0;i<attr.position.count;i++){
   const u=attr.uv.getX(i),v=attr.uv.getY(i),a=2*u-1;
   const x=.47*u-.29,y=1.398+.19*v+.016*a*a;
   const next=profile.findIndex(row=>row[0]>x),lo=profile[next-1],hi=profile[next];
   const [,cy,ry,rz]=lo.map((q,j)=>mix(q,hi[j],(x-lo[0])/(hi[0]-lo[0])));
   const h=bagZ+rz*Math.sqrt(1-((y-cy)/ry)**2)+.006;
   attr.position.setXYZ(i,x,y,z(h));
   attr.uv.setXY(i,.3125+u*.375,.18+.64*v)
  }
  attr.position.needsUpdate=true;panel.computeVertexNormals();mesh(load,panel,cloth);
  // The turned edge of the flap follows the curvature of the bag.
  const flap=pouch.map(([x,y,ry,rz])=>[x,y+.076,z(bagZ+rz*.954)]);
  s.cord(flap,.019,dark);
  s.cord(flap.map(([x,y,h])=>[x,y+.025,h]),.01,cord);
  const rollZ=.544,rollY=style===2?1.872:1.89;
  const roll=style%2===1?trim:cream;
  s.section([[-.61,rollY,.077,.075,z(rollZ)],[-.573,rollY,.137,.137,z(rollZ)],
   [-.39,rollY,.139,.134,z(rollZ)],[-.329,rollY,.111,.117,z(rollZ)],[-.07,rollY,.143,.139,z(rollZ)],
   [.215,rollY,.115,.112,z(rollZ)],[.348,rollY,.134,.132,z(rollZ)],[.465,rollY,.119,.122,z(rollZ)]],roll,18,2);
  for(const [x,r] of [[-.61,.078],[.465,.121]]){
   for(let j=1;j<=3;j++)s.cord(Array.from({length:12},(_,i)=>{
    const a=i*TAU/12;return [x+Math.sign(x)*.002,rollY+r*j*.31*cos(a),z(rollZ+r*j*.31*sin(a))]
   }),.005,j===3?dark:hide,true)
  }
  for(const x of [-.332,.223]){
   s.cord([[x,1.92,z(.17)],[x,rollY+.126,z(rollZ)],[x,1.95,z(.668)],[x,1.76,z(.739)],[x,1.555,z(.775)],[x,1.369,z(.735)],[x,1.3,z(.615)],[x,1.4,z(.36)]],.022,hide);
   s.oval(x,1.57,z(.788),.029,.041,.011,'#ddae56',0,10);
   s.oval(x,1.57,z(.799),.014,.022,.007,hide,0,8);
   s.cord([[x+.028,1.89,z(.17)],[x+.028,rollY+.116,z(rollZ)],[x+.028,1.941,z(.667)],[x+.028,1.78,z(.727)]],.008,cord)
  }
  if(style%2)for(const sign of sides)s.cord([[-.054+sign*.272,1.78,z(.734)],[-.054,1.67,z(.772)],[-.054-sign*.272,1.56,z(.764)]],.009,cord)
 }
 s.finish(load,mat);
 return load
}

// A moving leg is one continuous tapered skin through the stifle/elbow,
// carpus/hock and pastern. Its last ring follows a separate two-toed foot.
export function legFor(root,mat,coat,front,side,shade){
 const ankleY=.145,frontX=front?.669:-.68;
 const sections=front?
 [[0,.176,.139],[.14,.179,.13],[.26,.112,.094],[.42,.092,.072],[.57,.068,.059],[.63,.078,.067],[.69,.065,.052],[.8,.047,.044],[.895,.046,.041],[.94,.055,.047],[1,.042,.04]]:
 [[0,.193,.142],[.135,.193,.137],[.26,.136,.106],[.385,.134,.092],[.54,.079,.062],[.6,.077,.068],[.664,.058,.053],[.755,.045,.045],[.89,.049,.047],[.95,.058,.05],[1,.042,.041]];
 const n=12,r=interpolate(sections,2),g=new T.BufferGeometry(),p=new T.BufferAttribute(new Float32Array(r.length*n*3),3).setUsage(T.DynamicDrawUsage);
 const indices=[],col=[],base=new T.Color(coat);
 rings(indices,0,n,r.length);
 for(const [s] of r)for(let j=0;j<n;j++){
  const k=(.975-.36*ease((s-.83)*7))*(.96+.086*sin(j*TAU/n)*side);
  col.push(k*base.r,k*base.g,k*base.b)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(indices);g.setAttribute('position',p);
 const skin=mesh(root,g,mat);skin.frustumCulled=false;
 const pad=group(root),h=new Surface(),tan=tint(coat,.63);
 h.section([[-.062,.164,.033,.035],[-.025,.11,.061,.057],[.038,.078,.062,.07],[.074,.071,.034,.061]],tan,10,2,true);
 h.oval(.037,.043,0,.124,.041,.09,tint(coat,.34));
 for(const m of sides){
  h.oval(.104,.059,.041*m,.084,.05,.049,tan,-.18);
  h.oval(.169,.044,.04*m,.026,.026,.035,tint(coat,.284),-.32,10)
 }
 h.finish(pad,mat);
 const shadow=new T.Mesh(new T.PlaneGeometry(.57,.36),shade.clone());
 shadow.rotation.x=-PI/2;root.add(shadow);
 const dust=new T.Sprite(new T.SpriteMaterial({map:shade.map,color:'#e7bc83',transparent:true,depthWrite:false}));
 root.add(dust);
 const cosAng=Array.from({length:n},(_,i)=>cos(TAU*i/n)),sinAng=cosAng.map((_,i)=>sin(TAU*i/n));
 const offset=side*(front?.188:.182);
 return function placeLeg(cycle,stepLength,ground,bob,sway,pitch){
  // Each planted pad has a fixed world position. The advance of the body
  // cancels the local backward travel exactly until the pad lifts.
  const phase=(cycle+(side<0?.5:0)+(front?0:.083))%1;
  const swing=clamp((phase-.605)/.395),lift=sin(PI*swing)**2;
  const dx=stepLength*(.3025-phase+ease(swing));
  const footX=frontX+dx,footZ=offset+side*.029*lift;
  const floor=ground(footX,footZ),floorFront=ground(footX+.155,footZ);
  const y=floor-.006+lift*(front?.179:.165);
  pad.position.set(footX,y,footZ);
  pad.rotation.z=Math.atan2(floorFront-floor,.155)-.36*lift*cos(swing*PI);
  shadow.position.set(footX+.055,floor+.011,footZ);shadow.material.opacity=.72-.49*lift;
  // Leave a wisp behind the lifting pad, anchored to its last contact point.
  dust.visible=lift>.001;
  if(dust.visible){
   const takeoff=frontX+stepLength*(.3025-phase);
   dust.position.set(takeoff-.045,ground(takeoff,offset)+.048+.15*swing,offset);
   dust.scale.set(.21+.55*swing,.075+.29*swing,1);
   dust.material.opacity=.16*lift
  }
  const ax=footX-.041+.029*lift,ay=y+ankleY;
  const hipX=front?.588:-.641,hipY=1.576+bob+hipX*pitch;
  const elbowX=hipX+(front?-.083:.139)+.24*dx+.08*lift;
  const elbowY=hipY-.382+.045*lift;
  // The front knee folds forward and the hind hock folds back.
  const hingeX=mix(elbowX,ax,.49)+(front?.072+.197*lift:-.199-.122*lift);
  const hingeY=mix(elbowY,ay,.49)+.029*lift;
  const path=[[hipX,hipY],[elbowX,elbowY],[hingeX,hingeY],[ax,ay]];
  const joint=front?.63:.60;
  const at=(s,axis)=>{
   const part=s<.26?0:s<joint?1:2;
   const t=part===0?s/.26:part===1?(s-.26)/(joint-.26):(s-joint)/(1-joint);
   const a=path[Math.max(0,part-1)][axis],b=path[part][axis],c=path[part+1][axis],d=path[Math.min(3,part+2)][axis];
   return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))
  };
  let id=0;
  for(const [s,rx,rz] of r){
   const x=at(s,0),y=at(s,1),z=mix(offset+sway,footZ,s);
   for(let j=0;j<n;j++)p.setXYZ(id++,x+rx*cosAng[j],y,z+rz*sinAng[j])
  }
  p.needsUpdate=true;g.computeVertexNormals();
  if(!g.boundingSphere)g.boundingSphere=new T.Sphere(vec(0,.85,0),2.5)
 }
}
export function createCaravan(parent,terrain,height,random,shadowTexture){
 const floor=floorSampler(terrain,height);
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.93,side:T.DoubleSide});
 const rugs=dyes.map(weave);
 const shade=new T.MeshBasicMaterial({map:shadowTexture,color:'#351c0e',transparent:true,depthWrite:false});
 const tones=['#ce965e','#ac7242','#e5b777','#a26336','#d9a669','#c08550'];
 const camels=Array.from({length:12},(_,i)=>{
  const size=.9+random()*.14;
  const coat=tones[(i+Math.floor(random()*2))%tones.length],rise=random()*.105-.058;
  const phase=random(),tilt=(random()-.5)*.153,pitchOffset=(random()-.5)*.19;
  const stride=1.68+random()*.21,tailPhase=random()*TAU,earPhase=random()*TAU;
  const style=(i+Math.floor(random()*2))%4,x0=19-4.3*i+(random()-.5)*.29,z0=.46*sin(i*1.3)+(random()-.5)*.16;
  const bend=(random()-.5)*.068;
  const root=group(parent);root.scale.setScalar(size);
  const body=group(root);
  torso(body,mat,coat,rise);
  const {neck,head,ears}=neckAndHead(body,mat,coat,dyes[style][0]);
  const load=packsFor(body,mat,rugs[style],style),tail=tailFor(body,mat,coat);
  const legs=sides.flatMap(s=>[legFor(root,mat,coat,true,s,shade),legFor(root,mat,coat,false,s,shade)]);
  const bellyShade=new T.Mesh(new T.PlaneGeometry(2.6,1.52),shade.clone());
  bellyShade.material.opacity=.31;bellyShade.rotation.x=-PI/2;root.add(bellyShade);
  return function advance(distance,clock){
   const x=x0+distance,z=z0,base=floor(x,z);
   root.position.set(x,base,z);
   const ground=(a,b)=>(floor(x+a*size,z+b*size)-base)/size;
   const cycle=phase+distance/(stride*size)+30,angle=TAU*cycle;
   const front=ground(.65,0),rear=ground(-.65,0),slope=(front-rear)/1.3;
   const bob=.5*(front+rear)+.024*cos(angle*2-.66),sway=.046*sin(angle-.65);
   const pitch=slope+.018*sin(angle*2+.45),roll=.036*sin(angle-.8);
   body.position.set(1.54*pitch,bob,sway-1.54*roll);body.rotation.set(roll,0,pitch);
   neck.rotation.z=tilt+.046*sin(2*angle-.85)+.026*cos(.7*clock+earPhase)-pitch*.58;
   neck.rotation.y=bend+.036*cos(angle);
   head.rotation.z=pitchOffset-.42*neck.rotation.z+.039*sin(2*angle+.72);
   head.rotation.y=.063*sin(.73*clock+earPhase);
   for(let j=0;j<2;j++)ears[j].rotation.z=.11+.21*sin(earPhase+clock*3.1+j)*Math.pow(Math.max(0,cos(earPhase+clock*1.12+j*.58)),4);
   tail.rotation.x=.22*sin(angle+tailPhase)+.19*sin(clock*1.26+tailPhase);
   tail.rotation.z=-.088+.104*cos(clock*1.77+tailPhase);
   load.rotation.x=-.017*cos(angle-.6);load.rotation.z=.006*sin(2*angle-.4);
   bellyShade.position.y=.019;bellyShade.rotation.y=slope;
   for(const leg of legs)leg(cycle,stride,ground,bob,sway,pitch)
  }
 });
 return (u,t)=>{
  const distance=u<4.7?-4.5+10*(u-1.8):20.4+4*ease((u-4.85)/.61);
  for(const advance of camels)advance(distance,t)
 }
}
