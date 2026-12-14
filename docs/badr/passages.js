// A continuous journey. Each line gives its chapter, reading time, heading and narration.
const passages=[
 [0,12,'A scout returned to Madinah.','Busaisah brought news to the Prophet ﷺ. Abu Sufyan was leading a Quraysh caravan south from Syria, bound for Makkah.'],
 [0,12,'Two roads met at Badr.','Near the wells of Badr, the road from Madinah met the caravan route. If the Muslims reached the wells in time, they could intercept Abu Sufyan’s caravan.'],
 [1,12,'A few men guarded a rich cargo.','The caravan carried goods belonging to many Quraysh families in Makkah. A great deal of their wealth depended on those camels reaching home.'],
 [1,14,'Why intercept the caravan?','Many Muslims had lost their homes and wealth when they were forced out of Makkah. Taking the cargo could put pressure on the Quraysh merchants who relied on this trade.'],
 [1,14,'The Muslims set out from Madinah.','With little time to spare, the Prophet ﷺ left for Badr with {n} companions, including the Ansar of Madinah and those who had migrated from Makkah.'],
 [2,11,'Word reached Abu Sufyan.','As the caravan approached the Hejaz, Abu Sufyan questioned passing travellers. They warned him that the Muslims were setting out to intercept his caravan.'],
 [2,12,'Abu Sufyan sent for help.','Damdam ibn Amr hurried to warn Quraysh in Makkah.'],
 [2,12,'Two riders had stopped at Badr.','While Quraysh gathered in Makkah, Abu Sufyan rode ahead to Badr. Majdi ibn Amr, a local man, told him about two riders who had stopped for water.'],
 [2,13,'Date stones pointed to Madinah.','Abu Sufyan found the hard pits of dates in the camels’ droppings. He recognised the feed used in Madinah. The two riders were Muslim scouts.'],
 [2,12,'Abu Sufyan took the coastal road.','He led the caravan along the Red Sea, bypassing Badr. Once it was safe, he sent word that the Meccan army could turn back.'],
 [3,11,'Some Meccans turned back.','The men of Banu Zuhrah had come to protect the caravan. With their goods safe, they headed home to Makkah.'],
 [3,12,'Abu Jahl pressed on to Badr.','The Meccan leader wanted the surrounding tribes to see the strength of Quraysh. Most of the army continued north with him.'],
 [4,12,'Should the Muslims continue to Badr?','The companions had set out expecting a caravan. When news of the Meccan army reached them, the Prophet ﷺ asked whether to go on.'],
 [4,13,'The Ansar pledged their support.','After Abu Bakr and Umar had spoken, Sa‘d ibn Ubadah answered for the Ansar of Madinah. They would follow the Prophet ﷺ wherever he led.'],
 [5,12,'The Muslims reached the wells first.','Some companions caught a man drawing water for Quraysh at Badr. They asked about Abu Sufyan’s caravan. The water carrier knew nothing about it.'],
 [5,14,'Quraysh were beyond the ridge.','The water carrier said Abu Jahl and other Meccan leaders were nearby. Some companions doubted him and struck him. The Prophet ﷺ rebuked them for striking a man who had told the truth.'],
 [5,12,'Where should the Muslims camp?','With the Meccan army so close, the choice of campsite mattered. Al-Bayhaqi relates that the Prophet ﷺ accepted al-Hubab’s advice to move closer to water.'],
 [6,11,'Rain fell on the Muslim camp.','That night, the rain packed the loose sand, giving the Muslims firm footing. The men drank and washed, and Allah steadied their hearts.'],
 [6,12,'The same rain slowed Quraysh.','Across the ridge, each step became harder.'],
 [7,12,'The Prophet ﷺ prayed for help.','Umar recalled how earnestly the Prophet ﷺ prayed as the armies faced each other. When the Prophet’s cloak slipped off, Abu Bakr put it back and reassured him.'],
 [7,12,'Allah promised a thousand angels.','Surah Al-Anfal recalls Allah’s answer to the Prophet’s prayer. The angels would come in succession. The promise brought comfort to the believers.'],
 [8,13,'{n} Muslims faced a force of 1,000.','Across the valley stood the army of Makkah, more than three times the size of the Muslim force. Each figure represents one person.'],
 [8,10,'Three men from each side stepped forward.','From the Muslim ranks came Hamzah, Ali and Ubaydah. From Quraysh came Utbah, his brother Shaybah and Utbah’s son al-Walid.'],
 [8,12,'The three men of Quraysh fell.','Hamzah and Ali carried the badly wounded Ubaydah back to the Muslim ranks. Ubaydah later attained martyrdom.'],
 [9,10,'The Quraysh army advanced.','After the duels, the Muslims held their ground. Anas recalled that the Prophet ﷺ had asked his companions to wait for his lead.'],
 [9,10,'The Muslims moved forward together.','The armies met in the valley. What began as a journey to intercept a caravan had become a battle with Quraysh.'],
 [9,12,'The Quraysh ranks broke apart.','As the fighting spread, Quraysh lost several leaders. Among them was Abu Jahl, who had urged the army to press on to Badr.'],
 [10,12,'Quraysh retreated towards Makkah.','Most survivors of the army sent to protect the caravan headed home in defeat. Others remained in the valley as captives.'],
 [10,14,'Fourteen Muslims were martyred.','Reports also record seventy Quraysh killed and seventy taken captive. The Prophet ﷺ consulted his companions about what to do with the captives.'],
 [11,15,'How did the Muslims prevail at Badr?','The Ansar kept their pledge. The Muslims reached Badr first, gained firm footing in the rain and held together. Quraysh had disagreed over pressing on, then lost several leaders.'],
 [11,15,'The Qur’an recalls the victory at Badr.','In Surah Ali ‘Imran, Allah reminds the believers of His help when they were few. The verse ends with a call to gratitude.']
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
 ['2 AH','The Muslim council'],['2 AH','The Muslim council'],['Badr','The wells'],['Badr','At the wells'],['Badr','Choosing a campsite'],['Night','The Muslim camp'],['Night','The Quraysh camp'],
 ['17 Ramadan','A prayer for help'],['17 Ramadan','Al-Anfal · 8:9–10'],['Badr','The reported numbers'],['Badr','The opening encounter'],['Badr','The opening encounter'],
 ['Badr','The advance'],['Badr','The encounter'],['Badr','The loss of leaders'],['Badr','The withdrawal'],['Badr','After the battle'],['2 AH','The victory'],['Badr','Ali ‘Imran · 3:123']
];
const first=chapters.map((_,i)=>passages.findIndex(p=>p[0]===i));
const comparisonKey=first[8],battleStart=first[9],withdrawal=first[10];
const discoveryKey=first[2]+3,coastKey=first[3]-1;
const messengerKey=first[2]+1;
const gatheringCaption=['Quraysh gathered in Makkah.','Damdam called out from his camel. The clans rallied to protect their caravan.'];
const testimonyKey=first[5]+1,dawnKey=first[6]+1;
const dawnCaption=['Quraysh came over the ridge.','At dawn, the Prophet ﷺ saw the Meccans descend from al-‘Aqanqal into the valley.'];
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
