import {clubs} from './club-venues.js?v=clubs1';
export const cityStore={
 id:'metro-golf',name:'Marina City Golf',short:'Marina Golf',
 x:234,z:-195,w:23,d:14,tone:'#4c6671',start:[133,-30],
 via:[[121,-32],[117,-39],[116,-73],[118,-111],[150,-153],[197,-168],[234,-176]],
 lot:{x:234,z:-176,w:28,d:14},stock:['tm-mg4','pg-s159','sm-c130']
};
export const resortClub={
 ...clubs.palms,short:'Palms Club',
 x:362,z:-268,w:27,d:15,tone:'#6d7565',start:[234,-176],
 via:[[267,-178],[296,-201],[322,-231],[362,-247]],
 lot:{x:362,z:-247,w:32,d:14}
};
export const resortStore={
 id:'palms-market',name:'Palms Market',short:'Palms Market',type:'market',
 x:327,z:-273,w:18,d:12,tone:'#787c64',start:[362,-247],
 via:[[348,-245],[327,-250]],lot:{x:327,z:-250,w:20,d:12}
};
export const metroDestinations=[cityStore,resortClub,resortStore];
export const metroRoads=[
 {path:[[150,-153],[150,-132],[167,-126],[241,-126],[311,-126],[320,-148],[320,-177],[314,-190],[296,-201]]},
 {path:[[322,-231],[326,-211],[359,-201],[386,-205],[404,-223],[407,-245],[385,-248],[362,-247]]}
];
export const metroWater=(x,z)=>x>418&&z<-205;
export const blocks=[
 [164,-200,17,13,20],[188,-205,16,18,31],[211,-206,18,14,23],
 [258,-210,21,17,32],[282,-217,18,17,20],[305,-234,17,16,24],
 [172,-140,19,13,13],[200,-141,20,13,19],[227,-148,17,15,12],
 [253,-151,20,16,23],[281,-153,18,14,15],[302,-169,18,14,18],
 [346,-295,19,14,10],[374,-294,22,15,12],[394,-270,20,13,14],
 [385,-228,17,15,9],[344,-216,17,13,10]
];
const tenantNames=[
 ['Marina Coffee','market'],['Marina City Golf Club','club'],['TaylorMade & PING','stock'],
 ['Harbor Information','info'],['Oceanview Pantry','market'],['Marina Inn','hotel'],
 ['Canal Golf Fitting','fitting'],['Nike & adidas Golf','stock'],['City Corner Market','market'],
 ['Callaway & Club Studio','stock'],['Marina Motor Gallery','motors'],['City Garage','garage'],
 ['Palms Guest House','hotel'],['Resort Market','market'],['Bag House & Club Supply','stock'],
 ['Lakeshore Information','info'],['Terrace Coffee','market']
];
const retail = {
 2:{name:'TaylorMade & PING',departments:['TaylorMade','PING']},
 7:{name:'Nike & adidas Golf',departments:['Nike','adidas']},
 9:{name:'Callaway & Club Studio',departments:['Callaway','Club Studio']},
 14:{name:'Bag House & Club Supply',departments:['Bag House','Club Supply']}
};
export const urbanBusinesses=blocks.map(([x,z,w,d],i)=>{
 const [name,type]=tenantNames[i];
 if(i===1)return {...clubs['marina-club'],short:'Marina Club',x,z,w,d,front:z+d/2};
 if(retail[i])return {id:'metro-business-'+i,short:retail[i].name,x,z,w,d,front:z+d/2,tone:'#45626b',...retail[i]};
 return {id:'metro-business-'+i,name,short:name,x,z,w,d,tone:'#526a71',front:z+d/2,
  type,service:['stock','market'].includes(type)?null:type,
  stock:type==='stock'?['tm-mg4','pg-s159','sm-c130'].slice(i%3,i%3+1):null};
});
export const blocksAt=(x,z,margin=0)=>blocks.some(([cx,cz,w,d])=>Math.abs(x-cx)<w/2+margin&&Math.abs(z-cz)<d/2+margin);
export function metroName(x,z){
 return x>310&&z<-195?'Palms Resort':x>150&&z<-128?'Marina City':z<-92&&x>80?'Marina Highway':null;
}
export function buildMetro(g,{box,sign}){
 box(g,453,.012,-282,70,.07,154,'#478897');
 box(g,415,.009,-282,6,.041,154,'#c4b790');
 for(let z=-330;z<-212;z+=5){
  box(g,412,.46,z,.14,.91,.17,'#657572');
 }
 box(g,412,.91,-272,.11,.09,120,'#657572');
 const base=['#a3a9a5','#919d9b','#b4aa98','#8a9b9f'];
 for(const [i,[x,z,w,d,h]] of blocks.entries()){
  const tone=base[i%base.length],glass=i%2?'#33515e':'#496875';
  box(g,x,.029,z,w+3,.075,d+3,'#aeab9e');
  box(g,x,(h+4.22)/2,z,w,h-4.22,d,tone);
  box(g,x,h+.2,z,w+.5,.40,d+.5,'#d1cec0');
  box(g,x,h+.8,z,w*.46,1.15,d*.49,'#7b8381');
  for(const side of [-1,1]){
   for(let y=3.6;y<h-1;y+=3.1){
    for(let offset=-w/2+1.5;offset<w/2-1;offset+=2.15){
     const tint=Math.round(offset+y+i)%7===0?'#907f61':glass;
     box(g,x+offset,y,z+side*(d/2+.035),1.48,1.64,.075,tint);
    }
    box(g,x,y-.97,z+side*d/2,w,.10,.15,'#c1c0b4');
   }
   for(let y=3.6;y<h-1;y+=3.1){
    for(let offset=-d/2+1.4;offset<d/2-1;offset+=2.4){
     box(g,x+side*(w/2+.03),y,z+offset,.065,1.64,1.51,glass);
    }
   }
  }

 }
 for(const [x,z,name] of [[149,-151,'MARINA CITY'],[302,-214,'PALMS RESORT']]){
  box(g,x,1.55,z,.18,3.1,.17,'#536265');
  sign(g,name,x,2.62,z+.11,6.7,.89,'#2e505c','#f2ead9');
 }
 for(const [x,z] of [[154,-178],[178,-160],[207,-180],[250,-163],[274,-190],[321,-242],[365,-236],[393,-251]]){
  box(g,x,.066,z,6,.14,3,'#bdbaab');
  box(g,x,.47,z,.82,.81,.82,'#9c967f');
  box(g,x,1.13,z,.74,.57,.73,'#526d50');
  box(g,x+2.2,1.92,z,.10,3.83,.10,'#56605d');
  box(g,x+2.2,3.75,z+.27,.38,.13,.58,'#d9d4ab');
 }
}
const walkers=[
 [101,-36],[114,-26],[127,-41],[138,-42],
 [113,-81],[127,-106],[151,-174],[158,-162],
 [173,-179],[184,-154],[203,-183],[216,-154],
 [226,-183],[242,-184],[250,-164],[263,-187],
 [274,-167],[285,-183],[307,-218],[329,-258],
 [346,-254],[357,-256],[369,-255],[377,-241],[394,-251]
];
const names=['Maya','Jordan','Noah','Avery','Leo','Priya','Sofia','Riley','Owen','Nina','Elliot','Zoe','Marcus','Milo','Isabel','Jules','Sam','Tessa','Luca','Theo','Asha','Miles','Reese','Jade','Ellis'];
export function metroResidents(){
 return walkers.map(([x,z],i)=>({
  x,z,name:names[i],patrol:i%3===0?1.15:.65,phase:i*1.36,
  line:i<4?'The coast road continues north to Marina City.':i<19?'The city golf shop is near the boulevard. Follow the road east to Palms Resort.':'Palms Club has six courses on the tee sheet. Check in at the desk.'
 }));
}
