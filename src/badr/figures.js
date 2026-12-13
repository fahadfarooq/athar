// The street, caravan road and valley use the same anonymous cloth figures.
// The simulation owns each participant's index. The renderer only chooses a
// level of detail for that index, even while the camera is moving or seeking.
import * as T from 'three';
import {Surface,rings} from './caravan.js';
const {cos,sin,PI}=Math, tau=2*PI;
const tones=[
 ['#22826b','#11463f','#88c39b','#115444'],
 ['#b64329','#702219','#efa064','#912e20'],
 ['#f6e8ce','#b0987b','#ffe2b6','#c4ac91']
];
function figure(palette,detail){
 const s=new Surface(),[robe,dark,edge,cloak]=tones[palette],bones=[];
 const hide='#683823',sand='#f4dfb1',shade='#c6a073',skin='#965836';
 const tag=(id,tint=0)=>{while(bones.length<s.p.length/3*2)bones.push(id,tint)};
 // Tubular folds, open at the hem. The shoulders taper into a wrapped collar.
 function tube(profile,colour,n=detail?24:9,fold=.024,tx=0){
  const base=s.p.length/3;
  rings(s.ix,base,n,profile.length);
  profile.forEach(([y,w,d,z=0,dx=0,angle=0],i)=>{
   const col=new T.Color(Array.isArray(colour)?colour[i]:colour);
   for(let j=0;j<n;j++){
    const a=-j*tau/n,b=cos(7*a+.65+1.6*y),m=1+fold*(b+.38*sin(4*a));
    s.put(tx+dx+w*cos(a)*m,y+angle*cos(a)+fold*.031*b,z+d*sin(a)*m,col,.93+fold*1.74*b+.04*sin(a))
   }
  })
 }
 tube([[-.365,.129,.102,-.009],[-.344,.127,.099,-.008],[-.23,.11,.079],[-.096,.094,.072],[-.018,.082,.06],[.04,.084,.064],[.134,.11,.071],[.192,.128,.068],[.213,.094,.061],[.224,.054,.047]], [dark,robe,robe,robe,dark,robe,robe,robe,cloak,dark],detail?32:10,.082);
 if(detail){
  tube([[-.347,.129,.102,-.008],[-.34,.128,.101,-.008]],edge,32,.081);
  tube([[-.331,.127,.1,-.007],[-.328,.127,.1,-.007]],dark,32,.081);
  for(const k of [-1,1])s.cord([[.048*k,.193,.058],[.023*k,.12,.071],[.006*k,.036,.066]],.0036,edge);
 }
 tag(0,1);
 // A mantle rests on the shoulders and hangs clear of the back.
 const m=detail?22:8,base=s.p.length/3;
 const mantle=[[-.303,.162,-.119],[-.286,.161,-.12],[-.17,.135,-.106],[.005,.128,-.091],[.143,.162,-.08],[.195,.141,-.056],[.214,.087,-.044]];
 // Leave the two side edges open.
 for(let i=0;i<mantle.length;i++){
  const [y,rx,z]=mantle[i],col=new T.Color(i===0?edge:cloak);
  for(let j=0;j<=m;j++){
   const x=2*j/m-1,a=sin(13*x+y*2);
   s.put(x*rx,y+.016*x*x,z+x*x*.054+.009*a,col,.91+.14*a);
   if(i&&j){const a=base+i*(m+1)+j;s.ix.push(a-m-2,a-1,a,a-m-2,a,a-m-1)}
  }
 }
 tag(1,1);
 tube([[-.024,.094,.075],[.014,.096,.074],[.025,.092,.075]],hide,detail?20:9,0);
 if(detail){
  tube([[.021,.096,.078],[.034,.095,.077]],'#a97848',20,.01);
  s.oval(.056,-.016,.068,.035,.042,.019,hide);
  s.oval(.056,-.001,.078,.036,.017,.016,'#905b37');
  s.oval(.056,-.011,.094,.005,.005,.003,'#e4b568',0,6);
  s.oval(-.01,.003,.076,.014,.013,.004,'#cd9953',0,8);
  s.cord([[-.072,.197,.059],[-.021,.11,.081],[.05,.017,.068]],.007,hide);
 }
 tag(0);
 for(const k of [-1,1]){
  const n=detail?12:6;
  tube([[-.295,.033,.034,.002],[-.375,.029,.032,-.004],[-.414,.031,.036,.002]],dark,n,0,k*.058);
  s.oval(.058*k,-.408,.024,.036,.02,.066,hide,0,detail?10:6);
  if(detail)s.oval(.058*k,-.396,.035,.035,.013,.026,'#a16a44',0,8);
  tag(2*k);
  tube([[.041,.038,.04,.016,.033*k],[.092,.039,.045,0,.03*k],[.162,.044,.044,0,.015*k],[.19,.04,.04],[.21,.022,.031,0,-.011*k]],robe,n,.045,k*.107);
  tag(k*3,1);
  tube([[-.047,.033,.031,.078,.027*k],[-.034,.034,.033,.069,.03*k],[.019,.035,.039,.038,.04*k],[.063,.038,.041,.012,.034*k]], [edge,robe,robe,robe],n,.05,.107*k);
  tag(4*k,1);
  s.oval(.129*k,-.06,.092,.022,.033,.022,skin,0,detail?10:6);
  if(detail)s.oval(.113*k,-.056,.106,.011,.021,.009,skin,-.31*k,8);
  tag(4*k)
 }
 // Deep shadow under the head wrap. No portraits or facial features.
 tube([[.212,.048,.045],[.25,.059,.058,.01],[.288,.064,.065,.012],[.341,.066,.065],[.379,.043,.048]],'#412c23',detail?18:8,0);
 tag(5);
 const p=detail?22:9;
 tube([[.184,.098,.091,.002,0,.006],[.204,.119,.088,.007,0,.014],[.236,.093,.081,0,0,-.012],[.256,.077,.077,.003,0,-.002],[.269,.064,.073,.004,0,.004]],[shade,sand,shade,sand,shade],p);
 if(detail){
  tube([[.19,.103,.092,0,0,.013],[.212,.116,.096,0,0,.014],[.23,.096,.085,0,0,.026]],['#ad875b',sand,sand],p,.02);
  // Wrap the sides and nape, leaving a short opening at the front.
  const at=s.p.length/3;
  for(let j=0;j<=18;j++){
   const a=.84+j*(tau-1.68)/18;
   for(const y of [.21,.336])s.put(.076*sin(a),y,.077*cos(a),new T.Color(sand),.93+.07*cos(a*7));
   if(j){const k=at+2*j;s.ix.push(k-2,k-1,k,k,k-1,k+1)}
  }
  const tail=[[-.072,.343,-.032],[.067,.343,-.048],[-.088,.2,-.079],[.07,.209,-.077],[-.062,.077,-.101],[.041,.116,-.099],[-.085,-.012,-.115],[.021,.021,-.111]];
  for(let j=0;j<tail.length;j++){
   s.put(...tail[j],new T.Color(j>5?shade:sand));
   if(j>=2){const q=s.p.length/3-1;s.ix.push(q-2,q-1,q)}
  }
 }
 tag(1,2);
 tube([[.309,.072,.082,.002,0,.005],[.328,.084,.088,0,0,.008],[.366,.082,.084],[.398,.066,.066],[.413,.037,.04],[.419,.0006,.0006]],[shade,sand,sand,shade,sand,sand],p,.013);
 if(detail){
  tube([[.324,.084,.09,0,0,-.007],[.347,.088,.09,0,0,-.011],[.359,.086,.088,0,0,-.011]],['#b89773',sand,'#e1c494'],p,.014);
  tube([[.351,.085,.087,0,0,.019],[.365,.086,.087,0,0,.019],[.384,.076,.078,0,0,.018]],[shade,sand,sand],p,.01);
 }
 tag(5,2);
 const geo=new T.BufferGeometry();
 for(const [name,data,stride] of [['position',s.p,3],['color',s.c,3],['part',bones,2]])geo.setAttribute(name,new T.Float32BufferAttribute(data,stride));
 geo.setIndex(s.ix);geo.computeVertexNormals();geo.computeBoundingSphere();
 return geo
}
const moveShader=`
 attribute vec2 part;
 attribute vec4 pace;
 uniform float breeze;
 mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
 float foot(float p){return .28-p+smoothstep(.56,1.,p);}
`;
const deform=`
 #include <begin_vertex>
 float side=sign(part.x),id=abs(part.x),seed=pace.x;
 float cycle=fract(pace.y+step(side,0.)*.5),walking=pace.z;
 float wave=sin(6.283185*(cycle-.03)),breath=sin(breeze*1.65+seed);
 float raise=pace.w*(side>0.?1.:.11);
 float lift=sin(3.14159*clamp((cycle-.56)/.44,0.,1.));
 float fold=1.-smoothstep(-.4,.01,position.y);
 float flutter=sin(breeze*2.43+position.y*9.+seed);
 if(id==2.){
   transformed.z+=foot(cycle)*.65*walking;
   transformed.y+=.077*walking*lift*lift;
 }else if(id==3.||id==4.){
   if(id==4.)transformed.yz=turn(-raise*.87-.078*breath)*(transformed.yz-vec2(.052,.014))+vec2(.052,.014);
   transformed.yz=turn(-.09-.21*walking*wave-.44*raise)*(transformed.yz-vec2(.175,.004))+vec2(.175,.004);
   transformed.x+=side*(.02*raise+.007*breath);
 }else{
   if(id==5.)transformed.xz=turn(.088*sin(1.37*breeze+seed)+.15*pace.w)*(transformed.xz);
   float trail=fold+(id==1.?1.-smoothstep(-.23,.2,position.y):0.);
   transformed.x+=.009*trail*flutter;
   transformed.z+=.006*trail*flutter-.022*walking*trail;
   if(id==0.)transformed.z+=fold*walking*(.043+.129*sin(pace.y*6.283185+1.)*clamp(position.x*12.,-1.,1.));
 }
 if(id!=2.){
   transformed.x+=walking*.012*sin(pace.y*6.283185);
   transformed.y+=.011*walking*wave*wave+.003*breath*smoothstep(-.04,.2,position.y);
   transformed.z+=.012*breath*smoothstep(-.09,.2,position.y);
 }
`;
function material(clock,depth=false){
 const mat=depth?new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide}):new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 mat.onBeforeCompile=shader=>{
  shader.uniforms.breeze=clock;
  shader.vertexShader=moveShader+shader.vertexShader.replace('#include <begin_vertex>',deform);
  if(!depth)shader.vertexShader=shader.vertexShader.replace('#include <color_vertex>',`
   #include <color_vertex>
   float hue=fract(pace.x*.741);
   if(part.y==2.)vColor.rgb=color.rgb*mix(vec3(1.,.98,.9),vec3(.36,.285,.25),hue*hue);
   if(part.y==1.)vColor.rgb*=vec3(.86+.33*hue,1.15-.34*hue,1.2-.44*hue);
  `)
 };
 return mat
}
export function figureBatches(camera,texture){
 const clock={value:0},mat=material(clock),depth=material(clock,true);
 const shadowMaterial=new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,color:'#271207',opacity:.82});
 const ground=new T.PlaneGeometry(.67,.47).rotateX(-PI/2),base=new T.Matrix4();
 const models=new Map();
 function batch(parent,total,palette){
  const levels=[0,1].map(level=>{
   const key=2*palette+level;
   if(!models.has(key))models.set(key,figure(palette,level));
   const geo=models.get(key).clone();
   const pace=new T.InstancedBufferAttribute(new Float32Array(total*4),4).setUsage(T.DynamicDrawUsage);
   geo.setAttribute('pace',pace);
   const obj=new T.InstancedMesh(geo,mat,total);
   obj.setColorAt(0,new T.Color());obj.customDepthMaterial=depth;
   obj.frustumCulled=false;obj.castShadow=obj.receiveShadow=true;parent.add(obj);return obj
  });
  const shadow=new T.InstancedMesh(ground,shadowMaterial,total);shadow.frustumCulled=false;parent.add(shadow);
  const all=[...levels,shadow];
  function start(t){clock.value=t;for(const obj of all)obj.count=0}
  function put(j,matrix,colour,size,y,distance=0,walk=0,gesture=0,tilt=0){
   const m=matrix.elements,c=camera.position;
   const d=(m[12]-c.x)**2+(m[13]-c.y)**2+(m[14]-c.z)**2;
   const obj=levels[d<(10*size)**2?1:0],index=obj.count++;
   obj.setMatrixAt(index,matrix);obj.setColorAt(index,colour);
   const seed=(j*22.417+palette*34.3)%113.11;
   obj.geometry.attributes.pace.setXYZW(index,seed,distance/(size*.65)+seed,walk*(1-tilt),gesture*(1-tilt));
   base.makeScale(size*(1+tilt),1,size*(1+tilt)).setPosition(m[12],y+.016,m[14]);
   shadow.setMatrixAt(shadow.count++,base)
  }
  function finish(){
   for(const o of all){
    o.visible=o.count!==0;
    if(!o.visible)continue;
    o.instanceMatrix.needsUpdate=true;
    if(o!==shadow){o.instanceColor.needsUpdate=true;o.geometry.attributes.pace.needsUpdate=true}
   }
  }
  return {start,put,finish}
 }
 return batch
}
