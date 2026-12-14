// Schematic routes for the events of 624 CE.
const regional=$('regional'),conclusion=$('conclusion'),stage=land.parentNode;
const coastPath='M49 -6 Q57 21 84 40 T110 77 Q126 88 122 110 Q123 128 140 144 T157 180 Q174 203 178 232 T218 299';
const roadData=[
 ['trade','#9d5b05','M112 -3 C132 22 170 43 152 70 Q134 99 148 124 T176 167 C185 194 202 222 237 241 L278 260',1,52],
 ['medina','#0c644d','M259 53 Q247 74 224 79 T184 110',16,51],
 ['mecca','#9c3726','M278 260 Q263 223 233 204 T213 171 Q211 150 184 110',28,55],
 ['returning','#9c3726','M213 171 Q256 177 268 210 T278 260',43,55]
];
function hill(x,y,size){
 return '<g transform="translate('+x+' '+y+') scale('+size+')" stroke="#6e4a28" stroke-width=".72" fill="none"><path fill="#b58e54" fill-opacity=".25" d="M-10 4 -1 -7 4 -3 6 -5 13 4"/><path d="M-9 4 -1 -7 -4 4M-6 4 -1 -6 0 4M5 1 6 -5M-12 6h17m-14 2h6"/></g>';
}
const ranges=[[177,8],[183,42],[324,104],[339,135],[333,211],[231,141],[362,246],[75,8],[195,260],[379,32]];
const mountainArt=ranges.map(([x,y],k)=>Array.from({length:6},(_,i)=>hill(x+(i%2)*14+i*4,y+i*8, .66+.42*Math.sin(k*7+i)**2)).join('')).join('');
function town(name,key,x,y,labelX,labelY){
 return '<g class="mapTown" data-place="'+key+'" tabindex="0" role="button" aria-label="Explore '+name+'"><circle cx="'+x+'" cy="'+y+'" r="14" fill="transparent"/><circle cx="'+x+'" cy="'+y+'" r="5.5" fill="#51371f" stroke="#fff7e1" stroke-width="2"/><text x="'+labelX+'" y="'+labelY+'">'+name+'</text></g>'
}
regional.innerHTML=`<svg viewBox="0 0 400 324" aria-label="Schematic routes between Makkah, Madinah and Badr" class="panelArt">
<defs>
 <radialGradient id="sand"><stop stop-color="#f8e9c7"/><stop offset="1" stop-color="#ddbc83"/></radialGradient>
 <linearGradient id="sea"><stop stop-color="#355d60"/><stop offset="1" stop-color="#799a8c"/></linearGradient>
 <pattern id="atlasLines" width="44" height="44" patternUnits="userSpaceOnUse"><path d="M0 44V0H44" stroke="#5f3a18" stroke-opacity=".21" stroke-width=".8" fill="none"/></pattern>
 <clipPath id="plate"><rect width="400" height="324" rx="9"/></clipPath>
</defs>
<g clip-path="url(#plate)">
 <rect width="400" height="324" fill="url(#sand)"/>
 <path d="${coastPath}H-2V-6Z" fill="url(#sea)" stroke="#34595a"/>
 ${[3,8,15,25,39,60,89,121].map((d,i)=>'<path d="'+coastPath+'" transform="translate(-'+d+' 0)" fill="none" stroke-width=".9" stroke="#d6efdd" opacity="'+(.64/(i+1))+'"/>').join('')}
 <rect width="400" height="324" fill="url(#atlasLines)"/>
 <g opacity=".36">${mountainArt}</g>
 <path stroke="#a17946" stroke-dasharray="1 3" stroke-width="1.4" fill="none" d="M112 0 Q189 56 184 110 Q197 143 213 171 Q232 213 278 260M184 110 Q205 80 225 79 T259 53"/>
 <g id="atlasNorth" transform="translate(366 45)"><text y="-19" text-anchor="middle" font-size="11" font-weight="700" fill="#613e20">N</text><circle r="12" fill="none" stroke="#714821" opacity=".5"/><path d="M0 -16 6 11 0 6 -6 11Z" fill="#603e20"/><path d="M0 -16 0 6 6 11Z" fill="#fff3d8"/></g>
 <g id="routeLines">${roadData.map(([id,color])=>'<g id="track-'+id+'"><path fill="none" stroke="#fff2d6" stroke-width="5" stroke-linecap="round"/><path fill="none" stroke="'+color+'" stroke-width="'+(id==='returning'?1.8:2.9)+'" stroke-linecap="round"/><g><circle r="10" fill="'+color+'" opacity=".23"/><path d="M7 0 -5 -5 -3 0 -5 5Z" stroke="#fffae9" stroke-width="1.2" fill="'+color+'"/></g></g>').join('')}</g>
 ${town('Madinah','madinah',259,53,230,37)}
 ${town('Makkah','makkah',278,260,291,266)}
 ${town('Badr','well',184,110,194,114)}
 <g class="mapTown" data-place="coast" tabindex="0" role="button" aria-label="Explore the coastal route"><text transform="translate(37 132) rotate(51)" style="fill:#f9f1d8;stroke:none;font-size:17px;letter-spacing:4px">RED SEA</text></g>
 <g font-size="11" font-weight="650" fill="#6e4822" letter-spacing="1">
  <text id="fromSyria" x="11" y="21" fill="#392615" stroke="#f4dfb0" stroke-width="5" stroke-linejoin="round" paint-order="stroke">FROM SYRIA</text>
  <text id="turnText" x="261" y="176" fill="#893225" stroke="#eed5a6" stroke-width="3" paint-order="stroke">SOME RETURN</text>
  <text x="20" y="248" fill="#fff6dd" font-size="14">624 CE</text>
  <text x="20" y="268" fill="#f8f3de" font-size="10" letter-spacing="1.5">ROUTES ILLUSTRATED</text>
 </g>
 <path d="M0 286H400V324H0Z" fill="#211f19"/>
 <g id="routeKey" font-size="13" fill="#fff1d5" font-weight="500">
 ${[[20,'#6ed9b2','Muslims'],[148,'#f4bf57','Caravan'],[276,'#f48369','Quraysh']].map(([x,c,label])=>'<g transform="translate('+x+' 305)"><path d="M0 0h20" stroke="'+c+'" stroke-width="3"/><circle cx="19" r="3.6" fill="'+c+'"/><text x="32" y="4.5">'+label+'</text></g>').join('')}
 </g>
</g>
<rect x=".5" y=".5" width="399" height="323" fill="none" rx="9" stroke="#e1c491" opacity=".6"/></svg>`;
function enableNote(g,action){
 g.onclick=action;
 g.onkeydown=e=>{if(e.key==='Enter'||e.code==='Space'){e.preventDefault();e.stopPropagation();action()}}
}
for(const g of regional.querySelectorAll('[data-place]')){
 const note=routeNotes[g.dataset.place]||landmarks.well;
 enableNote(g,()=>read(note,note.tag));
}
const trails=roadData.map(([id,color,d,start,end])=>{
 const group=$('track-'+id),[border,line,head]=group.children;
 for(const a of [line,border])a.setAttribute('d',d);
 const len=line.getTotalLength();
 for(const a of [line,border])a.setAttribute('stroke-dasharray',len+' '+(len+1));
 return sec=>{
  // The caravan approaches from Syria before the alarm reaches Makkah.
  // Keep it north of Badr until the coastal diversion in chapter three.
  const p=id==='trade'
   ? .32*clamp((sec-start)/(28-start),0,1)+.68*clamp((sec-28)/(end-28),0,1)
   : clamp((sec-start)/(end-start),0,1);
  const alpha=smooth((sec-start)/.5);
  group.style.opacity=alpha;
  if(!alpha)return;
  for(const a of [line,border])a.setAttribute('stroke-dashoffset',(1-p)*len);
  const a=line.getPointAtLength(len*p),b=line.getPointAtLength(Math.max(0,len*p-1));
  head.setAttribute('transform','translate('+a.x+' '+a.y+') rotate('+Math.atan2(a.y-b.y,a.x-b.x)*180/Math.PI+')');
  head.style.opacity=1-smooth((p-.94)/.06);
  head.firstChild.setAttribute('r',reduced.matches?10:10+2*Math.cos(sec*3));
 };
});
function atlasAt(sec){
 for(const trail of trails)trail(sec);
 $('turnText').style.opacity=smooth((sec-43)/1);
}
const findings=[
 ['Victory came from Allah.','Qur’an 3:123',11],
 ['The Ansar pledged their support.','Counsel',4],
 ['Rain firmed the sand for the Muslims.','Qur’an 8:11',6],
 ['Some Meccans turned back.','Dispute',3],
 ['Quraysh lost several leaders.','Battle',10]
];
function tallyPath(n){
 let d='';
 for(let i=0;i<n;i++)d+='M'+((i%40)*4.05)+' '+(Math.floor(i/40)*4.05)+'h2.74v2.74h-2.74Z';
 return d;
}
let chartTotal;
function createResult(){
 chartTotal=muslimTotal;
 conclusion.innerHTML=`<svg viewBox="0 0 400 324" class="panelArt" aria-label="Reported numbers and the accounts of victory">
 <rect x=".5" y=".5" width="399" height="323" stroke="#af915d" rx="9" fill="#141914" fill-opacity=".975"/>
 <g role="button" tabindex="0" class="outcome" aria-label="Compare reported totals">
  <text font-size="10" letter-spacing="2" text-anchor="middle" x="200" y="20" fill="#e8c281">ONE DOT PER PERSON</text>
  ${[['Muslims',muslimTotal,'#8bcdb0'],['Quraysh',1000,'#eb9377']].map(([name,count,c],i)=>'<g transform="translate('+(23+i*193)+' 49)"><text font-family="EB" font-size="20" fill="#fff4df">'+name+'</text><text x="161" text-anchor="end" font-family="EB" font-size="29" fill="'+c+'">'+count.toLocaleString('en-US')+'</text><path transform="translate(0 11)" d="'+tallyPath(count)+'" fill="'+c+'"/></g>').join('')}
  <text x="23" y="121" font-size="13" fill="#f3e8cf"><tspan>Quraysh had about</tspan><tspan x="23" dy="19">${(1000/muslimTotal).toFixed(1)} times as many men.</tspan></text>
 </g>
 ${findings.map(([label,source],i)=>'<g class="outcome" tabindex="0" role="button" aria-label="'+label+'" transform="translate(18 '+(170+i*30)+')"><path d="M0 0H364" stroke="#e5bb793d"/><rect width="364" height="29" rx="3" fill="#d8b67e" opacity="0"/><text x="5" y="20" fill="#fbefd6" font-size="14.5">'+label+'</text><text x="356" text-anchor="end" y="20" font-size="11.8" fill="#ecc685">'+source+'  ↗</text></g>').join('')}
 </svg>`;
 conclusion.querySelectorAll('.outcome').forEach((g,i)=>enableNote(g,()=>i?read(chapters[findings[i-1][2]],'The accounts of Badr'):armyComparison()));
}
function resultAt(sec){
 if(chartTotal!==muslimTotal)createResult();
 conclusion.querySelectorAll('.outcome rect').forEach((el,i)=>{
  const age=sec-154-i*2.65;
  el.setAttribute('opacity',reduced.matches?0:smooth(age/.55)*(1-smooth((age-1.85)/.9))*.16)
 });
}
function drawMap(sec,seconds){
 const a=smooth((sec-2.7)/1.1)*(1-smooth((sec-55.2)/1.2)),b=smooth((sec-153.65)/.85);
 const overlay=a>.4||b>.4;
 stage.classList.toggle('isChart',overlay);
 if(land.inert!==overlay)land.inert=overlay;
 regional.hidden=a===0;conclusion.hidden=b===0;
 if(a){regional.style.opacity=a;atlasAt(sec)}
 if(b){conclusion.style.opacity=b;resultAt(sec)}
 const local=sec<56?0:sec<70?14+sec-56:Math.min(112,sec-42);
 return drawValley(local,seconds)
}
