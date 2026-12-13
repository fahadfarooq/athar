// A continuous journey. Each line gives its chapter, reading time, heading and narration.
const passages=[
 [0,12,'A scout returned to Madinah.','Busaisah brought news to the Prophet ﷺ. Abu Sufyan was leading a Quraysh caravan home from Syria to Makkah.'],
 [0,12,'The roads met at Badr.','Near the wells of Badr, the road from Madinah joined the trade route from Syria. If the Muslims arrived in time, they could intercept the caravan.'],
 [1,12,'A rich cargo, a small escort.','Many Quraysh families had invested in the goods these camels carried. Only a few men guarded the caravan on its journey south.'],
 [1,14,'Why intercept the caravan?','Many Muslims forced out of Makkah had lost their homes and wealth. Seizing the cargo could put pressure on the Quraysh merchants who depended on this trade.'],
 [1,14,'They left without delay.','The Prophet ﷺ set out with {n} companions, including the Ansar of Madinah and those who had migrated from Makkah.'],
 [2,11,'Word reached Abu Sufyan.','As the caravan approached the Hejaz, Abu Sufyan questioned passing travellers. They told him the Muslims were setting out to intercept his caravan.'],
 [2,12,'A messenger hurried to Makkah.','Abu Sufyan sent Damdam ibn Amr to warn Quraysh that their caravan was in danger.'],
 [2,12,'Two riders had stopped at Badr.','Meanwhile, Abu Sufyan rode ahead to the wells. A local man, Majdi ibn Amr, told him two riders had stopped for water and ridden away.'],
 [2,13,'Date stones gave them away.','Abu Sufyan found date stones in the camels’ droppings. He knew people in Madinah fed these stones to camels. The two riders were Muslim scouts.'],
 [2,12,'The caravan turned towards the sea.','Abu Sufyan hurried back and led the caravan along the coast, bypassing Badr. Once safe, he sent word that the men from Makkah could turn back.'],
 [3,11,'Some turned back.','The men of Banu Zuhrah headed home. With their goods safe, what reason was there to go on?'],
 [3,12,'Abu Jahl wanted a show of strength.','He wanted the surrounding tribes to see the power of Quraysh. Most of the Meccan force continued north towards Badr.'],
 [4,12,'Should they go on?','The companions had set out expecting a caravan. Now they heard that an army was on the way. The Prophet ﷺ asked them what they thought they should do.'],
 [4,13,'The Ansar gave their answer.','Speaking for them, Sa‘d ibn Ubadah promised they would follow the Prophet ﷺ wherever he led.'],
 [5,12,'A water carrier at Badr.','At the wells, some companions caught a man fetching water for Quraysh. They asked where Abu Sufyan’s caravan was. He said he knew nothing about it.'],
 [5,14,'Quraysh were beyond the ridge.','He named Abu Jahl and other Meccan leaders. Some companions doubted him and struck him. The Prophet ﷺ rebuked them. The water carrier had told the truth.'],
 [5,12,'Where should they camp?','With the Meccan army so close, the choice of campsite mattered. Al-Bayhaqi relates that the Prophet ﷺ accepted al-Hubab’s advice to move closer to water.'],
 [6,11,'The rain gave the Muslims firm footing.','That night, rain packed down the loose sand so the men could walk more easily. They drank and washed, and Allah steadied their hearts.'],
 [6,12,'The same rain slowed Quraysh.','Beyond the ridge, the wet ground made each step harder.'],
 [7,12,'The Prophet ﷺ prayed for help.','Umar recalled that the Prophet ﷺ prayed so earnestly his cloak slipped from his shoulders. Abu Bakr placed it back and reassured him.'],
 [7,12,'A thousand angels, coming in succession.','Surah Al-Anfal describes Allah’s answer to that prayer. The promise brought reassurance to the believers. Light represents that assistance here.'],
 [8,13,'{n} facing 1,000.','Each marker represents one person. Drag the slider to line up the two groups at the same scale. You can compare the reported totals in the scene menu.'],
 [8,10,'Six stepped out of the ranks.','From the Muslim side came Hamzah, Ali and Ubaydah. Opposite them stood Utbah, Shaybah and al-Walid.'],
 [8,12,'Three Meccans fell.','When Ubaydah was badly wounded, Hamzah and Ali carried him back to the Muslim ranks. He later attained martyrdom.'],
 [9,10,'The Quraysh advanced.','Across the narrowing gap, the Muslims waited. Anas recalled that the Prophet ﷺ had asked them to wait for his lead.'],
 [9,10,'Then the Muslims moved together.','The gap closed. A party that had left Madinah expecting to intercept a caravan was now face to face with the army of Makkah.'],
 [9,12,'The Quraysh ranks broke apart.','Abu Jahl was among the Meccan leaders killed in the fighting. The falling banner marks the loss of leadership.'],
 [10,12,'The retreat began.','Most of the surviving Quraysh headed back towards Makkah. Others remained in the valley as captives.'],
 [10,14,'The cost of the encounter.','Fourteen Muslims were martyred. Reports record seventy Quraysh dead and seventy taken captive. The Prophet ﷺ consulted his companions about the captives.'],
 [11,15,'How did the smaller force prevail?','The Ansar kept their pledge. The Muslims arrived first, gained firm footing in the rain and held together. The Meccans had disagreed over continuing, then lost several of their leaders.'],
 [11,15,'Remembering Badr.','In Surah Ali ‘Imran, Allah reminds the believers of His help at Badr when they were few. The verse ends with a call to gratitude.']
];
// In step mode hold a composed frame, before the transition to the next passage begins.
const holds=[.81,1.88,2.85,3.82,4.87,5.8,6.86,7.8,8.86,9.95,10.79,11.67,12.77,13.66,14.68,15.69,16.81,17.78,18.94,19.84,20.8,21.78,22.9,23.77,24.94,25.94,26.85,27.87,28.86,29.85,30.99];
// Keep the original camera positions after the five passages about the warning.
function stageClock(v){
 if(v<5)return v;
 if(v<10)return 5+(v-5)*.4;
 const p=v-3;
 return p<=11?p:p<13?11+(p-11)/2:p-1
}
// Hold the chart off screen during the warning, then pick up the coastal route.
function chartClock(v){return v<5?v:v<9?5:v-3}
const periods=[
 ['624 CE','Madinah · 2 AH'],['624 CE','The wells of Badr'],['624 CE','The caravan from Syria'],['624 CE','Quraysh trade'],['Ramadan','The road from Madinah'],
 ['Ramadan','On the caravan road'],['Ramadan','A call to Makkah'],['Badr','At the wells'],['Badr','Where the camels rested'],['Ramadan','The coastal road'],['Ramadan','The road divides'],['2 AH','North towards Badr'],
 ['2 AH','On the road to Badr'],['2 AH','On the road to Badr'],['Badr','The wells'],['Badr','At the wells'],['Badr','Choosing a campsite'],['Night','The Muslim camp'],['Night','The Quraysh camp'],
 ['17 Ramadan','A prayer for help'],['17 Ramadan','Al-Anfal · 8:9–10'],['Badr','The reported numbers'],['Badr','The opening encounter'],['Badr','The opening encounter'],
 ['Badr','The advance'],['Badr','The encounter'],['Badr','The loss of leaders'],['Badr','The withdrawal'],['Badr','After the battle'],['2 AH','The victory'],['Badr','Ali ‘Imran · 3:123']
];
const first=chapters.map((_,i)=>passages.findIndex(p=>p[0]===i));
const comparisonKey=first[8],battleStart=first[9],withdrawal=first[10];
const discoveryKey=first[2]+3,coastKey=first[3]-1;
const messengerKey=first[2]+1;
const gatheringCaption=['Quraysh gathered in Makkah.','Damdam called out from his camel. Men from across the clans rushed to protect their goods.'];
const testimonyKey=first[5]+1,dawnKey=first[6]+1;
const dawnCaption=['Quraysh came over the ridge.','That morning, the Prophet ﷺ saw the Meccans descending from al-‘Aqanqal into the valley of Badr.'];
// Each change of viewpoint is tied to story time, including on replay and manual seeks.
const acrossAt=testimonyKey+.46,daybreakAt=dawnKey+.4;
const shotChanges=[
 [messengerKey+.28,320],[messengerKey+1,620],
 [first[4],670],[first[5],700],[acrossAt,480],[testimonyKey+1,600],
 [dawnKey,540],[daybreakAt,680]
];
const scenes=chapters.map((c,i)=>[...periods[first[i]],passages.filter(p=>p[0]===i).map(p=>p.slice(2))]);
const lengthSeconds=passages.reduce((s,p)=>s+p[1],0);
const at=(x,a,b)=>ease((x-a)/(b-a));
const keyAt=x=>Math.min(passages.length-1,Math.max(Math.floor(x+1e-7),0));
const paperMix=x=>x<0?1:Math.max(1-at(x,0,.17),at(x,.92,1.16)*(1-at(x,1.90,2.17)),
 at(x,3.90,4.17)*(1-at(x,4.92,5.14)),at(x,9,9.14)*(1-at(x,10.91,11.2)));
const rainAt=x=>at(x,12.85,13.24)*(1-at(x,13.82,14.45));
const aidAt=x=>at(x,16,16.47)*(1-at(x,16.91,17.34));

// Each index always belongs to the same marker. Losses have illustrative positions and order.
// The totals follow the end-of-battle reports. The injured companion is counted separately
// until the closing account, which includes his later martyrdom.
const outcomes=[new Uint8Array(319),new Uint8Array(1000)];
for(const side of [0,1]){
 const slots=outcomes[side],mid=side?20:13;
 for(let j=mid-1;j<=mid+1;j++)slots[j]=side?1:j===mid?2:3;
 const rng=makeRandom(120+side);
 const draw=(n,max,role)=>{for(let k=0;k<n;){const j=Math.floor(rng()*max);if(!slots[j]){slots[j]=role;k++}}};
 draw(side?67:13,side?360:164,4);
 if(side)draw(70,730,5)
}
function participant(u,side,j,n,compare=0){
 const red=side===1,cols=red?40:26,col=j%cols,row=Math.floor(j/cols),sign=red?-1:1;
 const role=outcomes[side][j],middle=col-cols/2;
 const a=Math.sin(j*3.517+side)*.5+.5,d=Math.cos(j*38.727+side)*.5+.5;
 let X=(col-(Math.min(cols,n-row*cols)-1)/2)*.75,Z=sign*(8+row*.76);
 let tilt=0,scale=1;
 if(compare>.001){X+=(red?12:-16)*compare;Z=mix(Z,(row-12)*.76,compare)}
 if(u<18)return [X,Z,tilt,scale];
 const approach=at(u,20+.09*a,20.93+.05*d);
 const meet=at(u,21+.16*d,21.58+.14*a);
 const press=at(u,21.37,22.7);
 const dropped=role===4?at(u,21.34+.83*a,21.48+.83*a):0;

 const breakaway=at(u,22.15+.67*d,23.65+.5*a);
 const out=at(u,23+.14*d,24+.8*a);
 if(red){
  Z+=5.95*approach+(2.34+row*.12)*meet;
  X+=meet*(a-.5)*2.4;
 }else{
  Z-=(8.14+row*.13)*meet;
  X+=meet*(a-.5)*1.68;
 }
 Z+=meet*(d-.5)*2;
 if(role===4){
  const atRest=at(u,21.25,21.34+.83*a);
  Z=mix(Z,sign*(.2+row*.43)+d*.45,atRest);
  tilt=dropped;
 }else if(red&&role!==1){
  if(role===5){
   const escort=at(u,23.3+.23*a,24.95);
   X=mix(X,14+(j%19)*.34+a*1.8,escort);
   Z=mix(Z,-4+Math.floor(j/19)*.18+d*2,escort);
  }else{
   const direction=X<0?-1:1;
   X+=direction*breakaway*(1.5+7*d)+Math.sin(j*69.7+u*2)*breakaway*.86;
   Z-=(3+18*a)*breakaway+(22+22*d)*out+at(u,24,25.38)*(34+21*a);
  }
 }else if(!red&&role!==2){
  Z-=(.7+a*2)*press;
  const still=at(u,22.25,23.8);
  X+=(d-.5)*6*still;Z+=still*(1.5+d*3.8);
 }
 if(role===1||role===2||role===3){
  const forward=at(u,18.08+.03*a,18.81+.08*d);
  const join=at(u,18.76,19.15);
  const help=at(u,19.27,19.91);
  const converge=at(u,19.25,19.57);
  const rejoin=at(u,19.77,20.46);
  const posX=middle*mix(2.08,.78,red?0:converge);
  const posZ=sign*(mix(1.52,.48,join)+(red?0:help*7.64));
  const amount=forward*(role===3?1-rejoin:1);
  X=mix(X,posX,amount);Z=mix(Z,posZ,amount);
  scale=1+.72*forward*(1-at(u,19.65,20.4));
  if(role===1)tilt=at(u,19.04+.078*(middle+1),19.2+.078*(middle+1));
  if(role===2)tilt=.81*at(u,19.06,19.25)+.19*at(u,24.1,24.65);
 }
 return [X,Z,tilt,scale]
}
