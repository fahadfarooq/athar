import {groves,valleyEdges,market,well,shelter,hearth,standardDetails,pit} from './scenery.js';
import {figureBatches} from './figures.js';
import {createCaravan,floorSampler} from './caravan.js';
import {createDispatch} from './dispatch.js';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
// Original stage geometry. The two groups are anonymous markers at one common scale.
window.createValley=function(canvas){
 const texture=new T.TextureLoader();
 function plate(key,x,y){
  const img=texture.load(window.filmAssets?.[key]||'assets/'+key+'.jpg');
  img.wrapS=img.wrapT=T.RepeatWrapping;img.repeat.set(x,y);img.anisotropy=4;return img
 }
 const render=new T.WebGLRenderer({canvas,alpha:false,antialias:true,powerPreference:'high-performance'});
 const v3=(x,y,z)=>new T.Vector3(x,y,z),color=c=>new T.Color(c);
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(43,1,.06,650),rn=makeRandom(357);
 const pick=a=>a[Math.floor(rn()*a.length)],span=(a,b)=>mix(a,b,rn()),pi=Math.PI,cos=Math.cos,sin=Math.sin;
 const light=new T.DirectionalLight('#ffe1ae',2.6),fill=new T.HemisphereLight('#ffeadd','#987054',1.25);
 light.position.set(34,44,-30);light.castShadow=true;
 const sc=light.shadow.camera;Object.assign(sc,{top:64,bottom:-64,left:-64,right:64,far:175,near:.2});sc.updateProjectionMatrix();
 light.shadow.mapSize.set(2048,2048);light.shadow.normalBias=.023;light.shadow.bias=-.00018;
 scene.add(light,fill);render.shadowMap.enabled=true;render.shadowMap.type=T.PCFSoftShadowMap;
 scene.fog=new T.FogExp2('#e4bb8d',.0105);
 const sun=v3(.47,.22,-.87).normalize();
 const sky=new T.Mesh(new T.SphereGeometry(550,48,32),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{sun:{value:sun},night:{value:0},storm:{value:0},skyTime:{value:0}},
  vertexShader:'varying vec3 pos; void main(){ pos=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader:`uniform vec3 sun; uniform float night; uniform float storm; varying vec3 pos;
   uniform float skyTime;
   float hashPoint(vec2 p){return fract(sin(dot(p,vec2(39.93,82.23)))*8149.21);}
   float cloud(vec2 p){
    vec2 i=floor(p),q=fract(p); q=q*q*(3.-2.*q);
    return mix(mix(hashPoint(i),hashPoint(i+vec2(1.,0.)),q.x),mix(hashPoint(i+vec2(0.,1.)),hashPoint(i+vec2(1.,1.)),q.x),q.y);
   }
   void main(){vec3 v=normalize(pos); float h=max(0.,v.y);float a=distance(v,sun);
   vec3 sky=mix(vec3(1.,.61,.33),vec3(.135,.265,.36),smoothstep(0.,.67,pow(h,.75)));
   vec2 p=v.xz/max(.12,h)*vec2(1.3,3.7)+vec2(skyTime*.008,1.);
   float haze=.52*cloud(p)+.29*cloud(p*2.14)+.13*cloud(p*5.2)+.06*cloud(p*11.17);
   sky=mix(sky,vec3(1.,.75,.58),.45*smoothstep(.37,.78,haze));
   sky+=vec3(.9,.65,.29)*exp(-a*3.3)+vec3(1.,.83,.34)*exp(-a*16.)+vec3(1.)*(1.-smoothstep(.029,.032,a));
   vec3 dusk=mix(vec3(.133,.156,.173),vec3(.003,.012,.04),smoothstep(0.,.43,h));
   vec3 cell=floor(v*310.);float seed=fract(sin(dot(cell,vec3(23.34,54.79,788.4)))*924.51);
   float s=step(.9982,seed)*smoothstep(.03,.38,h)*(1.-smoothstep(.03,.4,length(fract(v*310.)-.5)));
   dusk+=vec3(.6,.77,.84)*s*(1.-storm);
   sky=mix(sky,dusk,night);
   gl_FragColor=vec4(sky,1.);
   #include <colorspace_fragment>
  }`
 }));sky.frustumCulled=false;scene.add(sky);
 // Wind-shaped sand and folded ridges, with a flat valley floor.
 function height(x,z){
  const r=Math.hypot(x*.88,z),m=Math.max(0,(r-43)*.021);
  const ridge=.48+.26*cos(x*.098+sin(z*.07))+.17*sin(z*.12-x*.06)+.18*sin(z*.08+x*.16)+.07*sin(z*.43+x*.37);
  return .12*sin(.26*x+.8*sin(.16*z))+.075*cos(z*.51+.1*x)+Math.min(1,m)*Math.max(2,14+21*ridge+5*sin(.43*z)*cos(.26*x))*(.55+.45*lim(m)) +Math.max(0,r-133)*.13
 }
 const geo=new T.PlaneGeometry(436,436,225,225);geo.rotateX(-pi/2);
 const a=geo.attributes.position,cols=[];
 for(let i=0;i<a.count;i++){
  let x=a.getX(i)+span(-.68,.68),z=a.getZ(i)+span(-.68,.68);const y=height(x,z);
  a.setXYZ(i,x,y,z);
  const c=color('#d8b581').lerp(color('#8f6246'),lim(y/10)).multiplyScalar(.97+.035*rn()+.044*sin(z*2.8+x*.23)+.01*sin(x));
  cols.push(c.r,c.g,c.b)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.computeVertexNormals();
 // The road, Madinah and the valley share a stage. Give Badr its own ground
 // from the wells onwards. The shape and distances are illustrative.
 const badr=geo.clone(),bank=badr.attributes.position,ochre=badr.attributes.color;
 const crest=x=>-42+1.25*sin(x*.17)+.73*cos(x*.36);
 function dune(x,z){
  const across=1-at(Math.abs(x),29,52),lee=at(z,-94,-74);
  const s=z-crest(x),front=s>0;
  const slope=1-at(Math.abs(s),0,front?16:10);
  const shoulder=1.83*sin(.12*x+.2)+1.02*cos(.27*x)-.38*sin(.57*x);
  const folds=.38*cos(.69*x+.34*s)+.22*sin(.54*x-.47*s);
  const height=6.87+.84*shoulder+.8*folds+3.4*at(Math.abs(x),11,27);
  const base=.087*sin(x*.41+.17*z)+.05*cos(z*.48);
  return [base+slope*height,across*lee*(1-at(s,14.3,16.6)),slope]
 }
 for(let i=0;i<bank.count;i++){
  const x=bank.getX(i),z=bank.getZ(i),[y,blend,steep]=dune(x,z);
  if(!blend)continue;
  bank.setY(i,mix(bank.getY(i),y,blend));
  const tint=color('#c29a6b').lerp(color('#e0b579'),steep).multiplyScalar(.978+.041*sin(.643*x+z*.32)+.025*cos(i*1.63));
  ochre.setXYZ(i,mix(ochre.getX(i),tint.r,blend),mix(ochre.getY(i),tint.g,blend),mix(ochre.getZ(i),tint.b,blend))
 }
 badr.computeVertexNormals();
 const tex=document.createElement('canvas');tex.width=tex.height=512;
 const cx=tex.getContext('2d'),noise=cx.createImageData(512,512);
 for(let i=0;i<noise.data.length;i+=4){
  const x=i/4%512,y=Math.floor(i/2048),f=224+span(-11,11)+Math.sin(y*.393+Math.sin(x*.0245+Math.cos(y*.0245))*1.6)*4;
  noise.data[i]=noise.data[i+1]=noise.data[i+2]=f;noise.data[i+3]=255
 }
 cx.putImageData(noise,0,0);const dust=new T.CanvasTexture(tex);dust.wrapS=dust.wrapT=T.RepeatWrapping;dust.repeat.set(34,34);dust.anisotropy=4;
 const field=new T.MeshStandardMaterial({vertexColors:true,map:plate('sand_01',62,62),normalMap:plate('sand_01-n',62,62),normalScale:new T.Vector2(.77,.77),roughness:1,flatShading:true});
 field.color.setRGB(1.26,1.23,1.24);
 // Moisture follows the shape of the valley. The two camps and wet patches
 // illustrate the report in Ibn Kathir, without assigning measured depths.
 const wet={value:0},shower={value:0},weatherTime={value:0};
 field.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{wet,shower,weatherTime});
  shader.vertexShader='varying vec3 groundPos;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n groundPos=position;');
  shader.fragmentShader=`
   varying vec3 groundPos;
   uniform float wet,shower,weatherTime;
   float grainAt(vec2 p){
    vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
   }
   float patchAt(vec2 p){
    vec2 i=floor(p),a=fract(p);a=a*a*(3.-2.*a);
    return mix(mix(grainAt(i),grainAt(i+vec2(1.,0.)),a.x),
               mix(grainAt(i+vec2(0.,1.)),grainAt(i+vec2(1.)),a.x),a.y);
   }
  `+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   float pools=0.;
   if(wet>0.){
    vec2 p=groundPos.xz;
    float farBank=1.-smoothstep(-11.,3.,p.y);
    float sand=.52*patchAt(p*.38)+.31*patchAt(p*1.3)+.17*patchAt(p*4.9);
    float damp=wet*(1.-smoothstep(35.,54.,min(length(p),length(p+vec2(0.,60.)))));
    float level=sand-.92*groundPos.y+.145*farBank;
    pools=smoothstep(.78,.83,level-(1.-damp)*.48)*damp;
    diffuseColor.rgb*=mix(vec3(1.),vec3(.49,.51,.55),damp*(.45+.4*sand+.32*farBank));
    roughnessFactor=mix(1.,.76,damp)-pools*.39;
    float shine=.69+.31*sin(24.*p.y+12.*sand+weatherTime*1.8);
    if(shower>0.){
     vec2 tile=p*1.5;
     float s=grainAt(floor(tile)),age=fract(weatherTime*(1.3+.5*s)+s*47.);
     float radius=length(fract(tile)-.5-.3*(vec2(s,fract(s*19.))-.5));
     float ring=(1.-smoothstep(.004,.027,abs(radius-.32*age)))*(1.-age);
     shine+=3.5*ring*shower;
     totalEmissiveRadiance+=vec3(.13,.17,.21)*ring*shower*damp;
    }
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.075,.074,.065),pools*.87);
    totalEmissiveRadiance+=vec3(.067,.096,.126)*pools*shine;
   }
  `).replace('#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   normal=normalize(mix(normal,viewMatrix[1].xyz,pools*.83));
  `);
 };
 const earth=new T.Mesh(geo,field);
 earth.receiveShadow=true;scene.add(earth);
 const group=()=>{const g=new T.Group();scene.add(g);return g},camp=group(),oasis=group(),camelTrain=group(),flags=[];
 const baked=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true});
 const chunks=[];
 function place(g,c,x,y,z,rx=0,ry=0,rz=0){
  if(g.index)g=g.toNonIndexed();g.deleteAttribute('uv');g.computeVertexNormals();
  g.rotateX(rx);g.rotateZ(rz);g.rotateY(ry);g.translate(x,y,z);
  const colors=[],col=color(c);for(let j=0;j<g.attributes.position.count;j++)colors.push(col.r,col.g,col.b);
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));chunks.push(g)
 }
 const claySurface=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,map:plate('clay_plaster',.45,.45),normalMap:plate('clay_plaster-n',.45,.45),normalScale:new T.Vector2(.85,.85),roughness:.98});
 claySurface.color.setRGB(1.48,1.51,1.55);
 const boards=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,map:plate('wooden_planks',.7,.5),roughness:.85});
 boards.color.setRGB(1.6,1.43,1.28);
 function finish(parent,cast=true,mat=baked){
  const geometry=mergeGeometries(chunks);
  if(mat!==baked){
   const uv=[],p=geometry.attributes.position,n=geometry.attributes.normal;
   for(let i=0;i<p.count;i++){
    const top=Math.abs(n.getY(i))>.73,side=Math.abs(n.getX(i))>.65;
    uv.push(side?p.getZ(i):p.getX(i),top?p.getZ(i):p.getY(i))
   }
   geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  }
  const obj=new T.Mesh(geometry,mat);obj.castShadow=cast;obj.receiveShadow=true;parent.add(obj);
  for(const g of chunks)g.dispose();chunks.length=0;return obj
 }
 const block=(x,y,z,w,h,d,c,ang=0,rz=0)=>place(new T.BoxGeometry(w,h,d),c,x,y,z,0,ang,rz);
 function segment(a,b,r,c,tip=r,sides=7){
   const d=b.clone().sub(a),mid=a.clone().lerp(b,.5);
   const cyl=new T.CylinderGeometry(tip,r,d.length(),sides);cyl.applyQuaternion(new T.Quaternion().setFromUnitVectors(v3(0,1,0),d.normalize()));
   place(cyl,c,mid.x,mid.y,mid.z)
 }
 function stone(x,y,z,w,h,d,c){
  const rock=new T.IcosahedronGeometry(1,w<.035?2:1),p=rock.attributes.position;
  for(let i=0;i<p.count;i++){
   const a=p.getX(i),b=p.getY(i),e=p.getZ(i);
   const r=1+.11*cos(5*a+3*e)*sin(7*b+3*z)+.055*sin(4*a+11*e);
   p.setXYZ(i,w*a*r,h*b*r,d*e*r)
  }
  place(rock,c,x,y,z,.05,span(0,6.2),.1)
 }
 const roadFloor=floorSampler(geo,height),valleyFloor=floorSampler(badr,height);
 const floor=(x,z)=>earth.geometry===badr?valleyFloor(x,z):roadFloor(x,z);
 // Rock outcrops and sparse tufts at the edge of the valley.
 const bankRocks=[];
 for(let j=0;j<470;j++){
  const angle=rn()*6.28,r=span(9,71),x=cos(angle)*r,z=sin(angle)*r,k=span(.03,.43)*(r>46?3.6:.31);
  stone(x,height(x,z)-.04,z,k,k*span(.5,1.3),k*.69,pick(['#93724d','#be9a70','#7d6045','#c1a072']));
  if(z<-25&&Math.abs(x)<55)bankRocks.push([chunks.pop(),x,z])
 }
 finish(group());
 const trackStones=group(),valleyStones=group();
 for(const [g,x,z] of bankRocks){
  if(z<-48&&Math.abs(x)<24)continue;
  chunks.push(g.clone().translate(0,valleyFloor(x,z)-height(x,z),0))
 }
 finish(valleyStones);
 for(const [g] of bankRocks)chunks.push(g);
 finish(trackStones);
 const west=group();
 const bark=['#6c4a30','#825d3a','#957348'];
 const plant=groves(weatherTime);
 let treeIndex=0;
 function palm(parent,x,z,h){
  const angle=rn()*2*pi;
  // Retain the established layout of the trees and the caravan.
  for(let i=0;i<59;i++)rn();
  plant(parent,x,floor(x,z),z,h,angle,treeIndex++)
 }
 for(const [x,z,h] of [[11,-7,5.4],[13,-8,6.3],[16,-6,4.8],[14,-12,7],[25,-20,4],[-18,-25,5],[-21,-27,4.5],[30.4,9.1,5.5],[27.2,11,4],[27.7,8.7,5.5],[-34,10,5],[-31,8,7],[-34,7,5.3]]){palm(x<0?west:oasis,x>0&&x<23?x+21:x<0?x-14:x,z+(x>0&&x<23?10:0),h)}
 const wx=31,wz=6;
 for(let i=0;i<170;i++)rn();
 valleyEdges(oasis,floor);
 for(let j=0;j<58;j++){
  const a=rn()*6.28,r=span(1.7,5.4),x=wx+cos(a)*r,z=wz+sin(a)*r,k=span(.04,.21);
  stone(x,height(x,z),z,k,k*.85,k*.78,pick(['#7d6044','#a48b61','#906845']))
 }
 finish(oasis,true,claySurface);
 const lodges=[];
 for(let i=0;i<9;i++){
   const hut=new T.Group();camp.add(hut);
   shelter(hut,span(.73,.97),Math.floor(rn()*3),weatherTime);
   hut.rotation.y=-pi*.47+span(-.19,.19);lodges.push(hut)
 }
 // Keep the random stream for the town and the rest of the film stable.
 const caravanSamples=Array.from({length:12*13},()=>rn());
 // One equal-sized marker per reported participant, with three from each side moving forward.
 const dustMap=document.createElement('canvas');dustMap.width=dustMap.height=96;
 const da=dustMap.getContext('2d'),sg=da.createRadialGradient(48,48,1,48,48,47);
 sg.addColorStop(0,'#ffffffe0');sg.addColorStop(.5,'#ffffff55');sg.addColorStop(1,'#ffffff00');da.fillStyle=sg;da.fillRect(0,0,96,96);
 const puff=new T.CanvasTexture(dustMap);

 const batch=figureBatches(cam,puff),tintFigure=new T.Color();
 const markers=[0,1].map(side=>{
  const obj=batch(scene,side?1000:319,side);
  const root=group(),mast=new T.Mesh(new T.CylinderGeometry(.042,.056,5.1,7),new T.MeshStandardMaterial({color:'#4b2a1b'}));mast.position.y=2.52;root.add(mast);
  const banner=new T.Mesh(new T.PlaneGeometry(2.85,1.7,40,16),new T.MeshStandardMaterial({color:side?'#ad4126':'#097967',side:T.DoubleSide}));
  const tint=document.createElement('canvas');tint.width=512;tint.height=256;
  const brush=tint.getContext('2d');brush.fillStyle='white';brush.fillRect(0,0,512,256);
  for(let j=0;j<512;j++){brush.fillStyle='rgba(0,0,0,'+(rn()*.19)+')';brush.fillRect(j,0,1,256)}
  brush.strokeStyle='#d0b277';brush.lineWidth=4;brush.strokeRect(12,11,488,234);brush.lineWidth=1;brush.strokeRect(17,16,478,224);
  standardDetails(root,tint);
  banner.material.map=new T.CanvasTexture(tint);banner.position.set(1.42,4.13,0);banner.castShadow=true;root.add(banner);flags.push([root,banner]);
  return obj
 });
 // Madinah. A palm-lined lane opens into an oasis as the view climbs towards the map.
 const town=group(),clay=['#c88e5c','#c8946b','#d6a373','#b77a52','#dbb17f'],wood='#714529';
 const houses=[];
 function house(x,z,w,h,d){
  const y=height(x,z)-.24,face=z+d/2,c=pick(clay);
  houses.push([x,z,w,h,d,y]);
  block(x,y+h/2,z,w,h,d,c);
  block(x,y+h+.11,face-.09,w,.35,.2,c);
  block(x,y+h+.11,z-d/2+.09,w,.35,.2,c);
  for(const sign of [-1,1])block(x+sign*(w-.2)/2,y+h+.11,z,.2,.35,d,c);
  for(let j=-w/2+.33;j<w/2;j+=.58)block(x+j,y+h-.32,face+.085,.1,.115,.32,wood);
  block(x-.38,y+1.055,face+.04,1.27,2.16,.14,'#271914');
  block(x-.38,y+2.17,face+.09,1.61,.13,.29,wood);
  for(const side of [-1,1]){
   const wx=x+side*w*.34;
   block(wx,y+h*.68,face+.03,.53,.72,.08,'#35251b');
   for(let m=0;m<4;m++)block(wx-.21+.14*m,y+h*.68,face+.09,.041,.76,.06,wood);
   for(const sign of [-1,1])block(x+sign*w/2,y+h*.69,z+side*d*.345,.09,.59,.39,'#4a3222')
  }
 }
 for(const sign of [-1,1]){
  for(let j=0;j<5;j++){
   const z=2.4-j*8.6;
   house(sign*span(6.5,8.2),z,span(5.5,6.9),span(3.4,5.1),5.2);
   house(sign*span(15.6,17),z-2,span(6,8),span(3.2,5.1),5.8);
   if(j>0)house(sign*25,z+2,span(6,8),span(3.2,5.1),6.5)
  }
 }
 house(-1,-40,9,3.8,6.1);
 for(let i=0;i<12;i++){
  const x=3.7+rn()*2.6,z=5.3+rn()*1.35,h=span(.52,.94);
  place(new T.LatheGeometry([new T.Vector2(.14,0),new T.Vector2(.24,h*.5),new T.Vector2(.21,h*.77),new T.Vector2(.11,h*.89),new T.Vector2(.13,h)],12),pick(['#966442','#9b6c47','#b98056']),x,height(x,z),z)
 }
 finish(town,true,claySurface);
 market(town,floor,houses);
 for(let j=0;j<12;j++)rn();
 for(const sign of [-1,1])for(let j=0;j<10;j++){
  const z=9-j*4.8;
  for(let i=0;i<3;i++)block(sign*(4.4+i*.65),height(4.4,z)+.27,z,.638,.55,.86,pick(bark))
 }
 finish(town,true,boards);
 // Reuse a few palm meshes across the groves to keep the scene light.
 for(const [x,z,h] of [[-4.3,11,6.1],[4.7,9.9,7.4],[3.4,6.8,5.9]])palm(town,x,z,h);
 function datePalm(x,z,s){
  const i=Math.floor(3*rn());
  plant(town,x,floor(x,z),z,[6.1,7.4,5.9][i]*s,span(0,2*pi),i)
 }
 for(const side of [-1,1]){
  for(let j=0;j<6;j++){
   datePalm(side*span(2.9,3.6),-1.7-j*6.5,span(.86,1.29));
   datePalm(side*span(10.5,12.3),7-j*7,span(.8,1.45))
  }
  for(let j=0;j<33;j++)datePalm(side*span(4,37),j<18?span(-56,-35):span(10,17),span(.68,1.47))
 }
 // All figures in the town are anonymous. No house or person is identified.
 const streetFolk=[[.1,10.6,pi,1.96],[-3.74,6.1,1.25,1.79],[-2.7,5.6,-1.2,1.89],[3.55,5.7,1.9,1.87],[1.3,-12.2,.11,1.87],[-2.6,-7.9,1.08,1.84],[-1.6,-7,-1.98,2],[-1,-22,.44,1.81],[2.2,-17.5,-1.4,1.89]];
 const walkers=batch(town,streetFolk.length,2);
 const clothes=['#449d8e','#b78b69','#ebc59c','#c57342','#cd8864','#ffebd0','#8e9ca9','#a65948','#e1af7d'].map(color);
 function madinah(u,t){
  town.visible=u<1.36;
  oasis.visible=west.visible=bucket.visible=rope.visible=!town.visible;
  if(!town.visible)return;
  // Light across the palms, with the first stretch of road still in shade.
  light.position.set(23,28,-47);light.intensity=3.17;
  fill.intensity=1.44;scene.fog.density=.0185;
  sun.set(.063,.31,-1).normalize();
  walkers.start(t);
  for(let j=0;j<streetFolk.length;j++){
   let [x,z,heading,s]=streetFolk[j];
   const progress=lim(u/1.2);
   if(j===0){x+=.2*sin(8*progress);z-=15.4*progress;heading=pi-.106*cos(8*progress)}
   if(j===4)z+=8*progress;
   const moving=j===0||j===4;
   if(!moving)heading+=.096*sin(1.24*t+2.9*j);
   const y=floor(x,z);
   loc.set(x,y+s*.427,z);
   matrix.compose(loc,spin.setFromAxisAngle(axis,heading),scaleV.setScalar(s));
   walkers.put(j,matrix,clothes[j],s,y,progress*(j===0?15.4:8),moving?(j===0?.92:.67):0,!moving&&j%2?.42+.25*sin(1.66*t+j):0)
  }
  walkers.finish()
 }
 const lamp=new T.PointLight('#ff9736',4,7);lamp.position.set(17,1,19);scene.add(lamp);
 const fire=group(),flicker=hearth(fire,puff);
 const bucket=group(),rope=new T.Mesh(new T.CylinderGeometry(.018,.018,1,7),new T.MeshStandardMaterial({color:'#e5c383'}));scene.add(rope);
 const drawWell=well(oasis,bucket,floor,wx,wz,weatherTime);
 const starsGeo=new T.BufferGeometry(),starsPos=[];
 for(let i=0;i<1000;i++)starsPos.push(span(-15,15),span(0,34),span(-8,20));
 starsGeo.setAttribute('position',new T.Float32BufferAttribute(starsPos,3));
 const stars=new T.Points(starsGeo,new T.PointsMaterial({color:'#fff7c7',size:.091,blending:T.AdditiveBlending,transparent:true,opacity:.95,depthWrite:false}));scene.add(stars);
 // Windblown sand in perspective. Keep the gaps between the groups readable.
 const clouds=Array.from({length:36},(_,j)=>{
  const c=new T.Sprite(new T.SpriteMaterial({map:puff,color:'#edcf96',transparent:true,depthWrite:false}));c.scale.set(8,3.5,1);scene.add(c);return c
 });

 const advanceCaravan=createCaravan(camelTrain,geo,height,()=>caravanSamples.shift(),puff);
 const dispatch=createDispatch(scene,batch,puff,floor,claySurface);
 const matrix=new T.Matrix4(),labels=[],spin=new T.Quaternion(),axis=v3(0,1,0),fall=new T.Quaternion(),rightAxis=v3(1,0,0),loc=v3(0,0,0),scaleV=v3(1,1,1);
 const label=(text,x,y,z,tone='light',alpha=1)=>{if(alpha>.02)labels.push([text,v3(x,y,z),tone,alpha])};
 // A meeting beside the caravan, then a separate conversation by the wells.
 // These are anonymous figures. The two visiting scouts have already left.
 const roadParty=batch(scene,4,2);
 const roadColors=['#bc542c','#ffdda9','#8096a5','#c09161'].map(color);
 const px=34,pz=10.25,py=height(px,pz)+.062,trace=group();
 trace.position.set(px,py,pz);
 // A low patch of sand carries the close-up. Fine grit and the long grooves
 // of the pits stay in world space while the viewer zooms or orbits.
 const ridge=new T.SphereGeometry(1,80,60).scale(.89,.178,.89);
 const grains=ridge.attributes.position;
 for(let i=0;i<grains.count;i++)ridge.attributes.uv.setXY(i,grains.getX(i),grains.getZ(i));
 const sandPatch=new T.Mesh(ridge,new T.MeshStandardMaterial({
  color:'#e4b67e',map:plate('sand_01',4,4),roughness:1
 }));
 sandPatch.position.y=-.178;sandPatch.receiveShadow=true;trace.add(sandPatch);
 const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const earthTones=['#583222','#744127','#4d3224','#835433','#8b6143'];
 const imprint=new T.MeshBasicMaterial({map:puff,color:'#291406',transparent:true,opacity:.97,depthWrite:false});
 const shadeAt=(x,z,w,d,angle=0)=>{
  const s=new T.Mesh(new T.PlaneGeometry(w,d),imprint);
  s.rotation.set(-pi/2,0,angle);s.position.set(x,.00045-.108*(x*x+z*z),z);
  trace.add(s);return s
 };
 for(let j=0;j<106;j++){
  const a=span(0,pi*2),d=span(.018,.31),x=cos(a)*d,z=sin(a)*d;
  const k=span(.001,.006)*(d>.092?2.3:1);
  stone(x,k*.13-.11*d*d,z,k,.65*k,.89*k,pick(earthTones))
 }
 for(let j=0;j<165;j++){
  const x=span(-.16,.16),z=span(-.16,.16),k=span(.00028,.00195);
  stone(x,-.11*(x*x+z*z),z,k,.64*k,.7*k,pick(['#a67b49','#e0b982','#f8d197','#967448']))
 }
 for(let j=0;j<10;j++){
  const ang=j*2.39,d=span(.066,.125),k=span(.009,.018);
  stone(d*cos(ang),.004,d*sin(ang),k*1.3,k*.75,k,pick(earthTones))
  shadeAt(d*cos(ang),d*sin(ang),k*4.6,k*3.4)
 }
 finish(trace,true,material);
 const bits=[];
 for(let j=0;j<17;j++){
  const ang=j*2.399,k=span(.0065,.015);
  const g=new T.Mesh(new T.DodecahedronGeometry(k,2),new T.MeshLambertMaterial({color:pick(earthTones),flatShading:false}));
  g.castShadow=true;g.receiveShadow=true;trace.add(g);
  bits.push({g,ang,k,d:.008+.018*rn(),end:.054+rn()*.04,shadow:shadeAt(0,0,4*k,3.8*k)})
 }
 function dateStone(x,z,angle,scale){
  pit(trace,x,z,angle,scale);
  shadeAt(x-.0015,z+.002,.071*scale,.031*scale,angle)
 }
 dateStone(-.019,-.011,.65,1);dateStone(.022,-.006,-.32,.86);dateStone(.002,.022,1.28,.83);
 // Two sets of shallow, paired impressions lead away from the resting place.
 const hoof=new T.MeshBasicMaterial({map:puff,color:'#482611',transparent:true,opacity:.74,depthWrite:false});
 const prints=group();
 for(let row=0;row<2;row++)for(let j=0;j<14;j++){
  const x=px+.44+row*1.4+j*.26+(j%2?.28:-.28),z=pz-.67+j*.52;
  for(const s of [-1,1]){
   const mark=new T.Mesh(new T.PlaneGeometry(.26,.43),hoof);
   mark.rotation.set(-pi/2,0,-.48);mark.position.set(x+s*.055,height(x,z)+.032,z);
   prints.add(mark)
  }
 }
 function onRoad(u,t){
  const travellers=u>4.78&&u<5.512,well=u>=5.8-1e-8&&u<6.78;
  trace.visible=prints.visible=well;
  roadParty.start(t);
  if(!travellers&&!well){roadParty.finish();return}
  const person=(i,x,z,yaw,size=1.9,dist=0,step=0,explain=0)=>{
   const y=floor(x,z);
   loc.set(x,y+size*.427,z);
   matrix.compose(loc,spin.setFromAxisAngle(axis,yaw+.04*sin(t*2+i)),scaleV.setScalar(size));
   roadParty.put(i,matrix,roadColors[i],size,y,dist,step,explain)
  };
  if(travellers){
   const join=at(u,4.97,5.19);
   const talk=at(u,5.06,5.17)*(1-at(u,5.24,5.33)),answer=at(u,5.18,5.24)*(1-at(u,5.31,5.4));
   person(0,7.46,2.38,1.52,1.9,0,0,talk);
   person(1,12.4-3.14*join,2.18,-1.4,1.86,3.14*join,sin(pi*join),answer);
   person(2,13.2-3.17*join,3,-1.86,1.96,3.17*join,sin(pi*join));
   label('Travellers',12.7-3.15*join,2.05,2.5,'light',at(u,5.03,5.13)*(1-at(u,5.31,5.4)))
  }else{

   const walk=at(u,6.025,6.23),split=at(u,6.371,6.471);
   person(0,33.1+.48*walk,7.25+2.55*walk,-1.04+1.20*at(u,6.01,6.08)+.65*at(u,6.19,6.23),1.9,walk*2.6,sin(walk*pi),at(u,5.84,5.89)*(1-at(u,5.945,6.03)));
   person(1,31.76,8.21,2.2-.99*walk,1.82,0,0,at(u,5.935,6.01)*(1-at(u,6.1,6.24)));
   label('Local witness',31.58,1.84,8.21,'light',at(u,5.85,5.951)*(1-at(u,6.07,6.14)));
   label('Caravan leader',33.24+.48*walk,1.99,7.25+2.55*walk,'red',at(u,5.91,5.99)*(1-at(u,6.1,6.174)));
   for(const {g,ang,k,d,end,shadow} of bits){
    const r=mix(d,end,split);
    g.position.set(r*cos(ang),mix(.016+k*.5,k*.36,split)+.004*sin(pi*split),r*sin(ang));
    g.rotation.set(ang+split*1.83,ang*.71+split,ang*.83)
    shadow.position.set(g.position.x,.00046-.108*r*r,g.position.z)
   }
   label('Date stones',px,py+.021,pz-.035,'light',at(u,6.45,6.501)*(1-at(u,6.602,6.666)))
  }
  roadParty.finish()
 }
 // Show only the people present in a shot. A high orbit or zoom must never
 // turn the consultation or the night at the wells into a face-off.
 const roadEnd=stageClock(first[4]),wellsAt=stageClock(first[5]);
 const campAt=stageClock(acrossAt),returnAt=stageClock(testimonyKey+1);
 const rainCut=stageClock(dawnKey),morningCut=stageClock(daybreakAt);
 function locationAt(u){
  if(u<7.78)return 'opening';
  if(u<roadEnd)return 'march';
  if(u<wellsAt)return 'council';
  if(u<campAt)return 'well';
  if(u<returnAt)return 'far';
  if(u<rainCut)return 'near';
  if(u<morningCut)return 'far';
  return 'meeting'
 }
 function armies(n,u,t,compare,view){
  const gather=at(u,8.78,9.36),far=view==='far',well=view==='well';
  const marching=view==='march',day=view==='meeting';
  const descent=38.65,farMarch=at(u,morningCut-.075,15.37);
  const nearMarch=day?1:0;
  const emphasis=at(u,9.91,10.19)*(1-at(u,10.64,10.92));
  const visitors=well?1:0,carrier=visitors;
  const overhead=at(u,16.95,17.18)*(1-at(u,17.95,18.33));
  for(let side=0;side<2;side++){
   const red=side===1,N=red?1000:n,obj=markers[side], [root,banner]=flags[side];
   const march=red?farMarch:nearMarch;
   obj.start(t);
   root.visible=day||(red?far||marching:view==='council'||view==='near');
   if(!root.visible&&!well){obj.finish();continue}
   for(let j=0;j<N;j++){
    const water=red&&j===39,questioner=!red&&(j===86||j===107);
    if(well&&!water&&!questioner)continue;
    let [px,pz,tilt,size]=participant(u,side,j,N,compare);
    const a=Math.sin(j*84.85),d=Math.cos(j*37.38);
    let campWalk=0;
    if(red&&far){
     // Loose groups behind the shelters, with a few people crossing the wet foreground.
     if(j<24){
      const wetWalk=at(u,13.98+.025*d,14.43+.026*a);
      campWalk=(1.75+.32*a)*wetWalk;
      px=(j%12-5.5)*1.73+.41*d+.26*campWalk;
      pz=-53.25-Math.floor(j/12)*1.24+.29*a+campWalk
     }else{
      const cluster=Math.floor((j-24)/16),order=(j-24)%16;
      const angle=2.4*order+cluster,dist=.44*Math.sqrt(order+1);
      px=(cluster%13-6)*4.19+dist*cos(angle)+.29*cos(cluster);
      pz=-61.23-Math.floor(cluster/13)*3.91+dist*sin(angle)+.29*sin(cluster*3)
     }
    }else if(red&&marching){
     px+=a*.31;pz-=17+14*(1-at(u,7.81,9.18))+.25*d
    }else if(red&&day&&march<1){
     // The first rows crest al-‘Aqanqal before the rear of the column.
     const wave=sin(pi*march);
     const lag=.014*px*px+1.21*cos(px*.52)+.53*sin(px*.84)+.2*a+.18*d;
     pz-=descent*(1-march)+wave*lag;
     px+=.18*a*(1-march)+wave*(.72*sin(pz*.27)+.61*cos(px*.32))
    }else if(!red&&!day){
      const angle=j*2.3999632+.013*d,dist=1.65+Math.sqrt(j)*.31+.092*d;
      // Both groups left Madinah together. They are already around the same council fire.
      const g=at(u,12.06,12.86);
      const cx=17+cos(angle)*dist*(1+.18*(1-gather))+6.65*g;
      const cz=19+sin(angle)*dist*(1+.18*(1-gather))-6.25*g;
      px=cx;pz=cz;size*=.72
    }
    // Reuse members of the two existing groups at the well. No new people spawn here.
    if(water){
     px=mix(px,31.68,carrier);pz=mix(pz,8.02,carrier);size*=1+.35*carrier
    }
    if(questioner){
     px=mix(px,j===86?33.12:32.05,visitors);
     pz=mix(pz,j===86?7.46:9.21,visitors);size=mix(size,1.28,visitors)
    }
    // Light a few figures in the gathering, without inventing a numerical split.
    // Keep the count view regular. Away from it the ranks loosen slightly.
    const irregular=(1-overhead)*(1-tilt)*(water||questioner||u>18&&j<22?0:1);
    px+=.103*a*irregular;pz+=.084*d*irregular;
    const v=.75+.44*(.5+.5*cos(j*71.731));
    const lit=red?0:emphasis*(1-at(Math.hypot(px-18.6,pz-21.65),1.05,3.95));
    tintFigure.setRGB(v*(1+lit*19),v*(1+lit*2.95),v*(1+lit*.32));
    const role=outcomes[side][j],duel=role>0&&role<=3;
    const entry=marching?at(u,7.81,9.18):0;
    const shift=view==='near'?at(u,12.06,12.86):0;
    const close=duel?at(u,18.08+.03*a,18.81+.08*d):0;
    const advance=red?at(u,20+.09*(.5+.5*sin(j*3.517+1)),20.93+.05*(.5+.5*cos(j*38.727+1))):0;
    const surge=at(u,21+.16*(.5+.5*cos(j*38.727+side)),21.58+.14*(.5+.5*sin(j*3.517+side)));
    const withdrawn=red&&role!==5?at(u,22.21+.39*(1+d),24.72):0;
    const carrying=role===3?at(u,19.27,19.91):0;
    const after=role===5?at(u,23.28,24.95):0;
    const moving=lim(sin(pi*entry)+sin(pi*march)+sin(pi*shift)+sin(pi*close)+sin(pi*carrying)+sin(pi*advance)+sin(pi*surge)+sin(pi*withdrawn)+sin(pi*after)+sin(pi*campWalk/(1.75+.32*a)));
    let distance=0;
    if(u<15.37)distance=entry*14+shift*9.12+(red?descent*march:0)+campWalk;
    else distance=close*6.48+carrying*7.64+5.95*advance+(red?2.37:8.22)*surge+withdrawn*(28+6*d)+after*15;
    let gesture=water?at(u,11.18,11.26)*(1-at(u,11.41,11.54)):questioner&&j===86?at(u,10.96,11.11)*(1-at(u,11.21,11.34)):0;
    if(!red&&lit)gesture+=lit*(.56+.34*a);
    if(role===3)gesture+=at(u,19.24,19.53)*(1-at(u,19.89,20.18));
    const lean=tilt*1.548+(1-tilt)*(.05*withdrawn+.027*surge)*sin(pi*moving*.5);
    // Open a gap as the formation separates, so the descending cloth remains
    // visible at both the authored angle and an oblique viewing angle.
    if(u>21.8&&Math.abs(px-3.68)<5.2&&Math.abs(pz+6.25)<5.2){
     const q=(px-3.68)/2.36,r=(pz+6.25)/3.31;
     const radius=Math.max(.002,Math.hypot(q,r));
     const factor=(1-at(radius,.63,1.55))*at(u,21.85+.058*d,22.55)*(1-tilt);
     px+=q/radius*(2.34+.32*a)*factor;pz+=r/radius*(3.17+.49*d)*factor;
    }
    const turns=red?pi*at(u,22.11+.45*(.5+.5*d),22.77+.42*(.5+.5*d))*(1-tilt):0;
    let facing=(red?0:pi)+turns+a*.145;
    if(far)facing=j<24?.26+.21*d:1.5*pi-2.4*((j-24)%16)-Math.floor((j-24)/16);
    if(!red&&!day){
     facing=Math.atan2(17+6.65*shift-px,19-6.25*shift-pz)
    }
    if(role===3)facing+=(j===12?-1:1)*pi*at(u,19.25,19.57)*(1-at(u,19.9,20.46));
    if(water)facing=mix(facing,1.48,carrier);
    if(questioner)facing=mix(facing,j===86?-1.15:-2.86,visitors);
    if(red&&outcomes[side][j]===5)facing-=at(u,23.22,24.35)*pi*.62;
    spin.setFromAxisAngle(axis,facing).multiply(fall.setFromAxisAngle(rightAxis,-lean));
    const hh=.427*cos(lean)+.101*sin(lean);
    const k=size*(.963+.046*(1+a));
    const y=floor(px,pz);
    loc.set(px,y+k*hh,pz);
    if(!red&&outcomes[side][j]===2)loc.y+=.44*at(u,19.29,19.57)*(1-at(u,19.84,20.05));
    matrix.compose(loc,spin,scaleV.setScalar(k));
    obj.put(j,matrix,tintFigure,k,y,distance,moving,gesture,tilt)
   }
   obj.finish();
   if(!root.visible)continue;
   const attr=banner.geometry.attributes.position;
   for(let j=0;j<attr.count;j++){
    const s=attr.getX(j)+1.425;
    const row=.85-1.7*Math.floor(j/41)/16;
    attr.setZ(j,s*(.129*sin(3.25*s-t*3.4+side)+.073*cos(5*s-t*4.1+row)+.013*sin(13*s+3*row-t*4.5)));
    attr.setY(j,.85-1.7*Math.floor(j/41)/16+s*(.05*sin(t*3.2+side+s)-.114)+.007*sin(j*14+s))
   }
   let X=red?4:5,Z=red?-15:12;
   if(far){X=3.7;Z=-57}
   else if(marching)Z-=17+14*(1-at(u,7.81,9.18));
   else if(red)Z-=descent*(1-march);
   else{X=mix(17+at(u,12.06,12.86)*7,5,march);Z=mix(19-at(u,12.06,12.86)*6,12,march)}
   const hit=at(u,21,21.69);
   Z+=red?6*at(u,20,20.95)+6*hit:-9.5*hit;
   if(!red){X+=at(u,23,24)*2+5*at(u,20,21)*(1-at(u,23,24));Z+=at(u,23,24)*2}
   const council=red||day?0:1;
   X-=council*3.2;Z-=council*4.27;
   root.position.set(X,floor(X,Z),Z);root.scale.setScalar((1-overhead)*(1-.39*council));
   if(red){
    const drop=at(u,22.045,22.575);
    const yaw=mix(1.91,pi-.22,at(u,20.2,21.68)),across=cos(yaw),along=sin(yaw);
    const tip=floor(X+5*along,Z+5*across),slope=Math.atan2(tip-root.position.y,5);
    root.rotation.set((pi/2-slope)*drop,yaw,0,'YXZ');
    root.position.y+=.062*drop;
    // As the cloth lands, conform its folds to the sand and let the wind die out.
    if(drop>.84){
     const weight=at(drop,.84,1);
     for(let j=0;j<attr.count;j++){
      const x=attr.getX(j)+1.42,h=attr.getY(j)+4.13;
      const base=floor(X+across*x+along*h,Z-along*x+across*h);
      const offset=root.position.y+sin(slope)*h-base-.035-.017*cos(9*x+3*h);
      attr.setZ(j,mix(attr.getZ(j),offset,weight))
     }
    }
   }else root.rotation.y=-.3;
   attr.needsUpdate=true;banner.geometry.computeVertexNormals();
   if(u>=17&&u<18){
    const target=red?-28.5:6.6;
    label(red?'Quraysh · 1,000':'Muslims · '+n,(red?12:-16)*compare,1,mix(target,-10.7,compare),red?'red':'green',at(u,17.08,17.31)*(1-at(u,17.84,18)))
   }
  }
  if(u>11&&u<11.51)label('Quraysh water carrier',31.68,1.59,8.02,'red',at(u,11.04,11.15)*(1-at(u,11.39,11.5)));
  if(well&&u>11.5)label('Al-‘Aqanqal',6,valleyFloor(6,crest(6))+.6,crest(6),'light',at(u,11.51,11.56)*(1-at(u,11.69,campAt)));
  if(far&&u<12)label('Quraysh camp',3.7,5.3,-57,'red',at(u,campAt,11.79)*(1-at(u,11.94,12)));
  if(u>13.32&&u<14)label('Muslims · firm sand',21.4,1.18,8.4,'green',at(u,13.32,13.56)*(1-at(u,13.84,14)));
  if(far&&u>=14)label('Quraysh · difficult footing',.9,.13,-51.15,'red',at(u,14.02,14.12)*(1-at(u,14.32,morningCut)));
  if(u>=22&&u<24.12)label('Quraysh',-3,1.8,-7-13*at(u,22.58,23.79),'red',at(u,22.65,22.96)*(1-at(u,23.66,24)));
  if(u>=24&&u<25.2)label('70 captives',17,2,1,'light',at(u,24.03,24.4)*(1-at(u,24.85,25.2)));
 }
 // Continuous camera track. Each key describes the subject, distance, azimuth and elevation.
 // Slopes are zeroed at a change of direction so the camera cannot overshoot a close-up.
 const tracks=[[
 [0,.4,1.7,10.6,7.45,.13,.026],
 [.35,.15,1.77,6.15,8.64,.045,.112],
 [.72,.1,1.5,.3,16.2,-.09,.38],
 [1.23,0,1,-5,33,-.19,.91],
 [1.72,4,1.5,0,20,-.31,.35],
 [2.17,6,1.55,0,16,-.19,.098],
 [2.85,7,1.47,0,10,-.04,.078],
 [3.39,9.1,1.64,0,6.8,.12,.13],
 [3.88,12,1.47,0,13,.29,.26],
 [4.34,13,1.2,0,33,.39,.74],
 [4.93,8.2,1.37,2,15,.34,.29],
 [5.12,8.5,1.36,2.1,10,.27,.23],
 [5.32,8.46,1.2,2.1,7,.17,.17],
 [5.5,8,1.7,1.7,14,.11,.36],
 [5.77,31.4,1.24,6.7,17,.32,.48],
 [5.93,31.74,1.38,7.5,11,.39,.33],
 [6.08,32.56,1.14,8.3,7.6,.53,.325],
 [6.2,33.62,.67,9.6,6.3,.59,.57],
 [6.34,34,0,10.25,1.3,.65,.92],
 [6.52,34,0,10.25,.189,.71,1.11],
 [6.7,34,0,10.25,.189,.75,1.19],
 [7.79,3,.7,-39,47,.31,.89],
 [8.21,4,1.38,-38,25,.21,.43],
 [8.59,4,1.16,-33,17,.11,.206],
 [roadEnd,4,1.15,-27,21,.01,.32]
 ],[
 [roadEnd,17,1.22,19,24,-.27,.68],
 [9.45,17,1.25,19,19,-.18,.54],
 [9.91,17,.86,19,14,-.1,.39],
 [10.49,18.24,.65,20.67,9.2,.09,.344],
 [wellsAt,17.7,.81,20.02,11.7,.21,.36]
 ],[
 [wellsAt,31.4,1.3,7,12,.53,.47],
 [11.21,31.7,1.26,7.61,7.8,.69,.377],
 [11.42,31.85,1.04,7.74,6.57,.8,.345],
 [11.54,31.66,2.6,7.42,8.93,.65,.196],
 [11.65,30.7,4.73,6.46,12,.52,.128],
 [campAt,30.41,4.94,6.02,12.5,.47,.125]
 ],[
 [campAt,2.57,1.58,-56,14,1.11,.222],
 [11.88,2.4,1.53,-55.75,12.5,1.02,.19],
 [returnAt,2.2,1.39,-55.74,11.5,.96,.166]
 ],[
 [returnAt,29,1.43,6.9,15,-.31,.43],
 [12.38,26,1,8,33,-.05,.66],
 [12.84,27,1,11,28,.32,.79],
 [13.49,24.65,.83,11.77,9.42,.27,.334],
 [rainCut,22,1.31,8,18,.14,.426]
 ],[
 [rainCut,.5,.59,-54.1,10.8,-.48,.34],
 [morningCut,1,.44,-52.32,7.4,-.23,.239]
 ],[
 [morningCut,1.4,5.98,-32,43,-.09,.045],
 [14.59,1.35,5.91,-31,42,-.072,.042],
 [14.79,1.2,4.8,-23,41,-.044,.098],
 [15.03,.6,2.32,-6,42,-.061,.305],
 [15.22,.6,1.68,2,34,-.092,.323],
 [15.49,1,1.01,12,15,-.16,.176],
 [15.94,3,1.24,11,11.4,-.21,.096],
 [16.51,2,3.36,10,25,-.11,.147],
 [16.83,1,2,5,46,.015,.59],
 [17.27,0,.35,-4,86,.056,1.48],
 [17.87,0,.35,-4,86,.056,1.48],
 [18.34,0,1,0,33,.48,.91],
 [18.86,0,.84,0,9.7,.81,.28],
 [19.28,0,.67,0,9.6,.92,.35],
 [19.72,0,1,5.35,16,1.03,.53],
 [20.18,1,.9,-3,34,.78,.75],
 [20.81,0,1.2,0,29,.41,.4],
 [21.29,1,1.5,1,28,.14,.55],
 [21.93,3.88,1.89,-3.48,13.8,-.18,.327],
 [22.53,3.8,1.06,-5.6,13.3,-.2,.587],
 [22.99,2,1,-7,44,-.04,.77],
 [23.53,1,1,-15,38,.085,.491],
 [23.97,2,1,-16,78,.01,1.05],
 [24.48,7,1,0,52,-.16,.92],
 [24.99,8,1.5,3,33,-.23,.56],
 [25.63,7,1.87,4,15,-.14,.263],
 [26.16,7,3.36,4.5,13.6,-.028,.084],
 [27,8,9.1,4,31,.1,.025]
 ]];
 function poseAt(u){
  const keys=tracks.find(track=>u<track.at(-1)[0])||tracks.at(-1);
  const n=Math.max(1,keys.findIndex(k=>k[0]>=u)),a=keys[n-1],b=keys[n],left=keys[n-2]||a,right=keys[n+1]||b;
  const width=b[0]-a[0],p=lim((u-a[0])/width);
  function slope(a,b,c,k){
   if((b[k]-a[k])*(c[k]-b[k])<=0)return 0;
   const s=(b[k]-a[k])/(b[0]-a[0]),t=(c[k]-b[k])/(c[0]-b[0]);return 2*s*t/(s+t)
  }
  return [1,2,3,4,5,6].map(k=>mix(a[k],b[k],ease(p))+p*(1-p)*width*((1-p)*slope(left,a,b,k)-p*slope(a,b,right,k)))
 }
 let displayW,displayH;
 const look=v3(0,0,0);
 function renderScene(u,t,offset,headcount,alignment){
  const w=innerWidth,h=innerHeight,sm=narrow();labels.length=0;
  const view=locationAt(u),far=view==='far',inValley=u>=wellsAt;
  earth.geometry=inValley?badr:geo;
  trackStones.visible=!inValley;valleyStones.visible=inValley;
  if(w!==displayW||h!==displayH){
   render.setPixelRatio(Math.min(devicePixelRatio,1.45,Math.sqrt(2800000/(w*h))));
   render.setSize(w,h,false);displayW=w;displayH=h;
  }
  const n=at(u,12.37,13.35)*(1-at(u,14.06,14.67));
  const storm=rainAt(u),aid=aidAt(u);
  const dawn=at(u,14.25,14.57)*(1-at(u,14.82,15.62));
  wet.value=at(u,12.9,13.74)*(1-at(u,14.9,17.12));
  shower.value=storm;weatherTime.value=t;
  const closing=at(u,24.45,26.94);
  const low=lim(.84*(1-at(u,3.2,4.2))+.66*at(u,9,11.99)*(1-at(u,16.7,17.9))+.98*at(u,24,26.98));
  scene.fog.color.set('#f0cfa6').lerp(color('#eeb688'),low).lerp(color('#425978'),n);
  scene.fog.density=.0068+.0034*low+storm*.011-.0035*at(u,16.85,17.36)*(1-at(u,17.95,18.55));
  sky.material.uniforms.skyTime.value=t;sky.material.uniforms.night.value=n;sky.material.uniforms.storm.value=storm;
  fill.color.set('#fff0db').lerp(color('#91adce'),n);
  fill.intensity=1.46-.37*n+.65*storm;
  light.color.set('#ffe9c5').lerp(color('#ffd292'),low).lerp(color('#96b2dc'),n);
  light.position.set(31,47-31*low,-49);light.intensity=(2.62+.78*low)*(1-.78*n);
  sun.set(.49-.645*closing,.39-low*.222+.117*closing,-.9).normalize();
  light.color.lerp(color('#ffb573'),closing);
  scene.fog.color.lerp(color('#efaa78'),closing);
  fill.color.lerp(color('#c3bed7'),closing);
  light.position.x-=closing*44;
  light.position.y-=closing*6;
  // Grazing light on the crest, with the sky warming behind the approaching group.
  sun.lerp(v3(-.22,.115,-1).normalize(),dawn);
  scene.fog.color.lerp(color('#f5ba89'),dawn);
  light.color.lerp(color('#ffc080'),dawn);
  light.position.x-=51*dawn;
  light.position.y-=10*dawn;
  let [cx,cy,cz,r,az,el]=dispatch(u,t,poseAt(u));
  // A logarithmic push-in keeps the change of scale gradual, including during scrubbing.
  const macro=u>=6.2&&u<6.72;
  if(macro){
   const zoom=at(u,6.2,6.524);
   r=6.3*Math.pow(.03,zoom);cy+=at(u,6.2,6.34)*(py+.009)
  }
  cam.near=macro?.006:.06;
  const comparison=at(u,16.88,17.24)*(1-at(u,17.97,18.44));
  if(sm)r*=1.06+.15*comparison+.25*at(u,18,18.68)*(1-at(u,19.92,20.33));
  r=Math.max(r,alignment*(sm?54:97)/(w/h));
  const drift=reduced?0:.009*sin(t*.10);
  az+=offset.x+drift;el=lim(el+offset.y,.025,1.557);r*=offset.scale;
  look.set(cx,cy,cz);
  cam.position.set(cx+r*sin(az)*cos(el),cy+r*sin(el),cz+r*cos(az)*cos(el));
  cam.position.y=macro?Math.max(py+.038,cam.position.y):Math.max(1.24,cam.position.y,floor(cam.position.x,cam.position.z)+.6);
  cam.aspect=w/h;cam.fov=sm?57:43;
  cam.setViewOffset(w,h,-w*(sm?0:.157),h*(sm?.135:.041+.012*comparison),w,h);
  cam.lookAt(look);cam.updateProjectionMatrix();sky.position.copy(cam.position);
  madinah(u,t);
  camp.visible=far||view==='near'||view==='meeting';
  camelTrain.visible=u>1.4&&u<5.512;
  if(view==='march'||view==='council'||far){
   oasis.visible=west.visible=bucket.visible=rope.visible=false
  }
  if(u>=5.512&&u<5.8-1e-8){
   oasis.visible=west.visible=bucket.visible=rope.visible=false;
   light.position.set(36,39,11);light.intensity=3.08;
   fill.intensity=1.28;scene.fog.density=.019;
  }
  const site=at(u,12.06,12.86);
  for(let i=0;i<lodges.length;i++){
   const lodge=lodges[i];const f=at(u,12.03+(i%3)*.08,12.78+(i%3)*.08);
   const turn=sin(31.7*i);
   lodge.rotation.y=far?.16*turn:-pi*.47+.17*turn;
   lodge.position.z=far?-57.01+.43*turn:17+Math.floor(i/3)*6.85-f*5;
   lodge.position.x=far?(i-4)*6.46:26+i%3*6.6+f*5;
   lodge.scale.y=lodge.userData.scale*(far?1:1-.92*sin(pi*f));
   lodge.position.y=floor(lodge.position.x,lodge.position.z)-.03
  }
  const by=.61+at(u,11.07,11.34)*1.29-at(u,11.47,11.83)*1.29;
  drawWell(u,by,rope);
  fire.visible=lamp.visible=view==='council'||view==='near';
  if(fire.visible){
   const x=17+site*6.65,z=19-site*6.25,v=at(u,8.5,9.12)*(1-at(u,13.9,14.81));
   fire.position.set(x,floor(x,z),z);lamp.position.copy(fire.position);lamp.position.y+=1.16;
   fire.scale.setScalar(.8+.19*v);flicker(t,storm,v);
   lamp.intensity=(11+25*n)*(1+.085*cos(t*6.25))*v;
  }
  if(camelTrain.visible)advanceCaravan(u,t);
  stars.visible=aid>0;
  if(stars.visible){
   const pos=stars.geometry.attributes.position;
   for(let k=0;k<1000;k++)pos.setY(k,(starsPos[k*3+1]+36*1000-(u-16)*34)%36);
   pos.needsUpdate=true;stars.material.opacity=aid;
  }
  const haze=at(u,20.58,21.57)*(1-at(u,23.92,24.93));
  clouds.forEach((c,j)=>{
   c.visible=haze>0;
   if(c.visible){
    const v=(t*(.119+.04*sin(9*j))+j*.316)%1;
    c.position.set(14*sin(j*31)+v*2,.4+1.1*v,-1-3*cos(6.67*j)-at(u,22.37,24.55)*(12+8*sin(37*j)));
    c.scale.set(4+6*v,1.23+2.4*v,1);c.material.opacity=.19*haze*sin(v*pi)
   }
  });
  onRoad(u,t);
  armies(headcount,u,t,alignment,view);
  render.render(scene,cam);
  return labels.map(([name,v,tone,alpha])=>{v.project(cam);return [name,(1+v.x)*.5*w,(1-v.y)*.5*h,tone,alpha]}).filter(l=>l[1]>0&&l[1]<w&&l[2]>0&&l[2]<h)
 }
 return renderScene
}
