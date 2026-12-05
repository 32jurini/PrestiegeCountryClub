import {vehicles,paintOptions} from './vehicles.js?v=showroom1';
import {homes,foodEnergy,clubTuning,villageTime} from './club-life.js?v=village2';
import {arrivals,provisions} from './arrivals.js?v=life1';
// The clubhouse supports one local member per browser, including guest play before registration.
export const walletKey='prestiege-club-wallet-v1';
export const slots={wood:'Fairway woods',hybrid:'Hybrids',wedge:'Wedge sets',putter:'Putters',driver:'Drivers',irons:'Iron sets',cap:'Caps',bag:'Golf bags',shirt:'Polos',ball:'Golf balls'};
const defaults={wood:'club-wood',hybrid:'club-hybrid',wedge:'club-wedge',putter:'club-putter',cap:'club-cap',bag:'club-bag',driver:'club-driver',irons:'club-irons',shirt:'custom',ball:'white'};
// Each colorway can be tried on, purchased and equipped separately.
const poloLines=[
 ['Nike','Victory Dri-FIT','solid',115],['Nike','Victory Dri-FIT Blade','blade',125],
 ['Nike','Tour Dri-FIT','knit',150],['Nike','Tour Dri-FIT Striped','stripe',160],
 ['adidas','Ultimate365','solid',115],['adidas','Ultimate365 Mesh','knit',125],
 ['adidas','Ultimate365 Jacquard','jacquard',145],['adidas','Ultimate365 Stripe','stripe',150]
];
const swatches=[['Midnight','#27394f'],['Sea glass','#70a999'],['Chalk','#e9e4d7'],['Mulberry','#864758']];
let isPickroNiko=false;
let unlimitedCredits=false;
export function setWalletAccount(...profiles){
 const names=profiles.map(user=>user?.username?.trim().toLowerCase());
 const eligible=names.includes('pickroniko');
 const unlimited=eligible||names.includes('phillyphilly')||names.includes('birdieboy');
 const changed=eligible!==isPickroNiko||unlimited!==unlimitedCredits;
 isPickroNiko=eligible;
 unlimitedCredits=unlimited;
 return changed;
}
export const catalog=[
 ...arrivals,...provisions,
 {id:'the-sniper',slot:'ball',name:'The Sniper',private:true,price:0,color:'#b7e7ca',stamp:'THE SNIPER',line:'PIN SEEKER',detail:'PickroNiko exclusive. In a solo round, full swings curve toward the flag and putts track into the cup. Online matches and the driving range use regular ball physics.'},
 ...poloLines.flatMap(([brand,line,knit,price])=>swatches.map(([shade,color])=>({
  id:[brand,line,shade].join('-').toLowerCase().replaceAll(' ','-'),slot:'shirt',brand,knit,color,price,
  name:brand+' '+line+' · '+shade,detail:'Golf polo · '+shade+' game colorway. Equip it in your locker.'
 }))),
 {"id": "tm-driver", "slot": "driver", "name": "TaylorMade Qi35 Max Driver", "brand": "TaylorMade", "price": 850, "factor": 1.12, "detail": "In-game upgrade · +12% launch speed on driver shots versus your starter set."},
 {"id": "tm-wood", "slot": "wood", "name": "TaylorMade Qi35 Max Fairway", "brand": "TaylorMade", "price": 570, "factor": 1.09, "detail": "In-game upgrade · +9% launch speed on fairway wood shots versus your starter set."},
 {"id": "tm-hybrid", "slot": "hybrid", "name": "TaylorMade Qi35 Max Rescue", "brand": "TaylorMade", "price": 460, "factor": 1.08, "detail": "In-game upgrade · +8% launch speed on hybrid shots versus your starter set."},
 {"id": "tm-irons", "slot": "irons", "name": "TaylorMade P790 Irons", "brand": "TaylorMade", "price": 720, "factor": 1.1, "detail": "In-game upgrade · +10% launch speed on iron shots versus your starter set."},
 {id:'cw-ai-smoke-max',slot:'driver',brand:'Callaway',name:'Callaway Paradym Ai Smoke MAX Driver',price:790,factor:1.08,forgiveness:.88,launchSine:.414,detail:'460 cc · 45.75 in · 58° lie · 9°, 10.5°, or 12° retail lofts. The game uses the 10.5° build with mid-high launch and reduced hook/slice curvature.'},
 {"id": "cw-driver", "slot": "driver", "name": "Callaway Elyte Driver", "brand": "Callaway", "price": 850, "factor": 1.12, "detail": "In-game upgrade · +12% launch speed on driver shots versus your starter set."},
 {"id": "cw-wood", "slot": "wood", "name": "Callaway Elyte Fairway", "brand": "Callaway", "price": 570, "factor": 1.09, "detail": "In-game upgrade · +9% launch speed on fairway wood shots versus your starter set."},
 {"id": "cw-hybrid", "slot": "hybrid", "name": "Callaway Elyte Hybrid", "brand": "Callaway", "price": 460, "factor": 1.08, "detail": "In-game upgrade · +8% launch speed on hybrid shots versus your starter set."},
 {"id": "cw-irons", "slot": "irons", "name": "Callaway Apex Ai200 Irons", "brand": "Callaway", "price": 720, "factor": 1.1, "detail": "In-game upgrade · +10% launch speed on iron shots versus your starter set."},
 {"id": "pg-driver", "slot": "driver", "name": "PING G440 MAX Driver", "brand": "PING", "price": 850, "factor": 1.12, "detail": "In-game upgrade · +12% launch speed on driver shots versus your starter set."},
 {"id": "pg-wood", "slot": "wood", "name": "PING G440 MAX Fairway", "brand": "PING", "price": 570, "factor": 1.09, "detail": "In-game upgrade · +9% launch speed on fairway wood shots versus your starter set."},
 {"id": "pg-hybrid", "slot": "hybrid", "name": "PING G440 Hybrid", "brand": "PING", "price": 460, "factor": 1.08, "detail": "In-game upgrade · +8% launch speed on hybrid shots versus your starter set."},
 {"id": "pg-irons", "slot": "irons", "name": "PING i530 Irons", "brand": "PING", "price": 720, "factor": 1.1, "detail": "In-game upgrade · +10% launch speed on iron shots versus your starter set."},
 {"id": "tm-bag", "slot": "bag", "brand": "TaylorMade", "name": "TaylorMade FlexTech", "style": "stand", "color": "#3a5261", "price": 290, "detail": "Equip this stand bag in your locker to carry it through the clubhouse and onto the course. Cosmetic upgrade."},
 {"id": "cw-bag", "slot": "bag", "brand": "Callaway", "name": "Callaway Fairway C", "style": "stand", "color": "#354c41", "price": 270, "detail": "Equip this stand bag in your locker to carry it through the clubhouse and onto the course. Cosmetic upgrade."},
 {"id": "cw-cart-bag", "slot": "bag", "brand": "Callaway", "name": "Callaway ORG 14", "style": "cart", "color": "#87684d", "price": 340, "detail": "Equip this cart bag in your locker to carry it through the clubhouse and onto the course. Cosmetic upgrade."},
 {"id": "pg-bag", "slot": "bag", "brand": "PING", "name": "PING Hoofer", "style": "stand", "color": "#4a505c", "price": 320, "detail": "Equip this stand bag in your locker to carry it through the clubhouse and onto the course. Cosmetic upgrade."},
 {"id": "harbor-bag", "slot": "bag", "brand": "Prestiege", "name": "Prestiege Harbor staff bag", "style": "staff", "color": "#456874", "price": 260, "detail": "Equip this staff bag in your locker to carry it through the clubhouse and onto the course. Cosmetic upgrade."},
 {"id": "stone-bag", "slot": "bag", "brand": "Prestiege", "name": "Prestiege Slate cart bag", "style": "cart", "color": "#696962", "price": 190, "detail": "Equip this cart bag in your locker to carry it through the clubhouse and onto the course. Cosmetic upgrade."},
 {id:'nike-navy-cap',slot:'cap',name:'Nike Dri-FIT Club · navy',brand:'Nike',price:95,color:'#24305c'},
 {id:'nike-sage-cap',slot:'cap',name:'Nike Dri-FIT Club · sage',brand:'Nike',price:95,color:'#718371'},
 {id:'adidas-black-cap',slot:'cap',name:'adidas Tour Snapback · black',brand:'adidas',price:95,color:'#222727'},
 {id:'adidas-blue-cap',slot:'cap',name:'adidas Tour Snapback · blue',brand:'adidas',price:95,color:'#546e8b'},
 {id:'club-wood',slot:'wood',name:'Club fairway wood',price:0},
 {id:'select-wood',slot:'wood',name:'Meridian 3-wood',price:160,factor:1.025,detail:'2.5% more ball speed.'},
 {id:'tour-wood',slot:'wood',name:'Apex fairway wood',price:245,factor:1.05,detail:'5% more ball speed.'},
 {id:'club-hybrid',slot:'hybrid',name:'Club hybrid',price:0},
 {id:'select-hybrid',slot:'hybrid',name:'Ridge rescue hybrid',price:160,factor:1.025,detail:'2.5% more ball speed.'},
 {id:'tour-hybrid',slot:'hybrid',name:'Summit tour hybrid',price:245,factor:1.05,detail:'5% more ball speed.'},
 {id:'club-wedge',slot:'wedge',name:'Club wedges',price:0},
 {id:'select-wedge',slot:'wedge',name:'Sandstone wedge set',price:160,factor:1.025,detail:'2.5% more ball speed.'},
 {id:'tour-wedge',slot:'wedge',name:'Copper tour wedges',price:245,factor:1.05,detail:'5% more ball speed.'},
 {id:'club-putter',slot:'putter',name:'Club putter',price:0},
 {id:'select-putter',slot:'putter',name:'Arc milled putter',price:160,factor:1.025,detail:'2.5% more ball speed.'},
 {id:'tour-putter',slot:'putter',name:'Crest tour putter',price:245,factor:1.05,detail:'5% more ball speed.'},
 {id:'club-cap',slot:'cap',name:'Club cap',price:0,color:'#213b45'},
 {id:'nike-cap',slot:'cap',name:'Nike Dri-FIT Club cap',brand:'Nike',price:85,color:'#233449'},
 {id:'adidas-cap',slot:'cap',name:'adidas Tour Snapback',brand:'adidas',price:85,color:'#e9e8df'},
 {id:'victory',slot:'shirt',name:'Nike Victory polo',brand:'Nike',price:120},
 {id:'ultimate365',slot:'shirt',name:'adidas Ultimate365 polo',brand:'adidas',price:120},
 {id:'club-driver',slot:'driver',name:'Club driver',price:0},
 {id:'velocity',slot:'driver',name:'Prestiege Velocity driver',price:260,factor:1.06,detail:'6% more ball speed on driver shots.'},
 {id:'club-irons',slot:'irons',name:'Club irons',price:0},
 {id:'forged',slot:'irons',name:'Prestiege Forged irons',price:220,factor:1.045,detail:'4.5% more ball speed with irons 3–9.'},
 {id:'club-bag',slot:'bag',name:'Classic cart bag',price:0,color:'#202824'},
 {id:'stand-bag',slot:'bag',name:'Alpine stand bag',price:145,color:'#397663'},
 {id:'staff-bag',slot:'bag',name:'Midnight staff bag',price:175,color:'#283e67'},
 {id:'prov1',slot:'ball',name:'Titleist Pro V1',stamp:'Titleist',line:'PRO V1',price:80,color:'#fffef8'},
 {id:'chrome-soft',slot:'ball',name:'Callaway Chrome Soft',stamp:'Callaway',line:'CHROME SOFT',price:80,color:'#fffef2'},
 {id:'custom',slot:'shirt',name:'Creator polo',price:0,color:null},
 {id:'white',slot:'ball',name:'Classic white',price:0,color:'#f9f9f3'},
 {id:'links',slot:'shirt',name:'Links pinstripe',price:70,pattern:'pinstripe'},
 {id:'marina',slot:'shirt',name:'Marina sailor stripe',price:50,pattern:'breton'},
 {id:'claret',slot:'shirt',name:'Club twin stripe',price:90,pattern:'twin'},
 {id:'pane',slot:'shirt',name:'Windowpane check',price:65,pattern:'windowpane'},
 {id:'argyle',slot:'shirt',name:'Highland argyle',price:100,pattern:'argyle'},
 {id:'dot',slot:'shirt',name:'Tour microdot',price:45,pattern:'dot'},
 {id:'chevron',slot:'shirt',name:'Summit chevron',price:75,pattern:'chevron'},
 {id:'wave',slot:'shirt',name:'Ocean swell',price:85,pattern:'wave'},
 {id:'gingham',slot:'shirt',name:'Clubhouse gingham',price:60,pattern:'gingham'},
 {id:'links-cross',slot:'shirt',name:'Cross stitch',price:50,pattern:'cross'},
 {id:'scallop',slot:'shirt',name:'Deco scallop',price:95,pattern:'scallop'},
 {id:'pine',slot:'shirt',name:'Summit spruce',price:100,pattern:'spruce'},
 {id:'bolt',slot:'shirt',name:'Lightning bolts',price:90,pattern:'bolt'},
 {id:'flag',slot:'shirt',name:'Pin flags',price:80,pattern:'flag'},
 {id:'ruby',slot:'ball',name:'Cherry red',price:35,color:'#ed2442'},
 {id:'mint',slot:'ball',name:'Seafoam mint',price:40,color:'#76efb1'},
 {id:'cobalt',slot:'ball',name:'Cobalt blue',price:50,color:'#294ddd'},
 {id:'pink',slot:'ball',name:'Hot pink',price:45,color:'#ff319d'},
 {id:'jade',slot:'ball',name:'Deep jade',price:55,color:'#008c78'},
 {id:'gold',slot:'ball',name:'Marigold',price:40,color:'#ffc42d'},
 {id:'plum',slot:'ball',name:'Black cherry',price:60,color:'#621943'},
 {id:'pearl',slot:'ball',name:'Silver mist',price:50,color:'#afbcca'},
 {id:'lime',slot:'ball',name:'Electric lime',price:40,color:'#91ff19'},
 {id:'graphite',slot:'ball',name:'Graphite',price:65,color:'#414650'},
 {id:'tangerine',slot:'ball',name:'Tangerine',price:45,color:'#ff9d26'},
 {id:'violet',slot:'ball',name:'Orchid',price:55,color:'#d493ff'},
 {id:'lemon',slot:'ball',name:'Tour yellow',price:20,color:'#eaff35'},
 {id:'coral',slot:'ball',name:'Sunset coral',price:35,color:'#ff694b'},
 {id:'ice',slot:'ball',name:'Glacier blue',price:50,color:'#7adaff'}
];
export const itemById=id=>catalog.find(item=>item.id===id);
export function wallet(){
 const raw=(isPickroNiko&&localStorage.getItem(walletKey+'-pickroniko'))||localStorage.getItem(walletKey);
 const state=raw?JSON.parse(raw):{credits:0,owned:['custom','white'],equipped:{shirt:'custom',ball:'white'},rounds:{}};
 state.equipped??={};
 state.provisions??={};
 state.fridge??={};state.cars??={club:{color:vehicles.club.color,wheels:false}};state.activeCar??='club';state.energy??=100;state.home=isPickroNiko?homes.length-1:state.home??0;state.tuning??={};state.clockOffset??=0;
 state.unlimited=unlimitedCredits;
 state.owned=state.owned.filter(id=>!itemById(id)?.private);
 if(isPickroNiko)state.owned.push('the-sniper');
 for(const [slot,starter] of Object.entries(defaults)){
  if(!state.owned.includes(starter))state.owned.push(starter);
  if(!state.owned.includes(state.equipped[slot])||itemById(state.equipped[slot])?.slot!==slot)state.equipped[slot]=starter;
  const choice=(isPickroNiko&&localStorage.getItem(walletKey+'-pickroniko-'+slot))||localStorage.getItem(walletKey+'-'+slot);
  if(state.owned.includes(choice)&&itemById(choice)?.slot===slot)state.equipped[slot]=choice;
 }
 return state;
}
function update(change){
 const key=isPickroNiko?walletKey+'-pickroniko':walletKey;
 const commit=()=>{
  const state=wallet(),result=change(state);
  localStorage.setItem(key,JSON.stringify(state));
  return result;
 };
 return navigator.locks?navigator.locks.request(walletKey,commit):Promise.resolve().then(commit);
}
export function award(round,hole,shots,assisted=false){
 if(!Number.isInteger(shots)||shots<1||!Number.isInteger(hole)||hole<0||hole>17||!round)throw Error('Invalid hole result');
 return update(state=>{
  const bit=1<<hole;
  if(state.rounds[round]&bit)return 0;
  const credits=assisted?0:([100,50,35][shots-1]??20);
  state.energy=Math.max(0,state.energy-3.5);
  state.rounds[round]=(state.rounds[round]||0)|bit;
  state.credits+=credits;
  return credits;
 });
}
export function buy(id){
 return update(state=>{
  const item=itemById(id);
  if(!item||item.private||state.owned.includes(id))return false;
  if(!state.unlimited&&state.credits<item.price)throw Error('Earn more money on the course.');
  if(!state.unlimited)state.credits-=item.price;state.owned.push(id);return true;
 });
}
export function wear(id){
 const item=itemById(id);
 if(!item||!wallet().owned.includes(id))throw Error('Purchase this item first.');
 // A single-slot write commits before navigation and cannot overwrite a concurrent payout.
 localStorage.setItem(walletKey+(isPickroNiko?'-pickroniko':'')+'-'+item.slot,id);
}

export function checkout(ids){
 return update(state=>{
  const items=[...new Set(ids)].map(itemById);
  if(items.some(i=>!i||!i.price))throw Error('This item is unavailable.');
  const added=items.filter(i=>i.slot==='provision'||!state.owned.includes(i.id)),cost=added.reduce((n,i)=>n+i.price,0);
  if(!state.unlimited&&cost>state.credits)throw Error('You need $'+(cost-state.credits)+' more.');
  if(!state.unlimited)state.credits-=cost;
  for(const item of added){if(item.slot==='provision')state.provisions[item.id]=(state.provisions[item.id]||0)+1;else state.owned.push(item.id)}
  return cost;
 });
}


export function storeGroceries(){
 return update(state=>{
  for(const id of Object.keys(foodEnergy)){
   const quantity=state.provisions[id]||0;
   state.fridge[id]=(state.fridge[id]||0)+quantity;
   delete state.provisions[id];
  }
 });
}
export function eat(id){
 return update(state=>{
  if(!foodEnergy[id]||!state.fridge[id]||state.energy>=100)return false;
  state.fridge[id]--;state.energy=Math.min(100,state.energy+foodEnergy[id]);return true;
 });
}
export function feedDog(){
 return update(state=>{
  if(!state.provisions['dog-treat'])return false;
  state.provisions['dog-treat']--;return true;
 });
}
export function sleep(){
 return update(state=>{
  const time=villageTime(state.clockOffset);
  if(!time.night)throw Error('You can sleep after 20:00.');
  state.clockOffset+=((7.25-time.hour+24)%24)*45000;state.energy=100;
 });
}
export function buyHome(index){
 return update(state=>{
  const house=homes[index];
  if(!house||index<=state.home)return false;
  if(!state.unlimited&&state.credits<house.price)throw Error('You need more money for this house.');
  if(!state.unlimited)state.credits-=house.price;
  state.home=index;return true;
 });
}
export function tuneClub(id,setup){
 return update(state=>{
  const club=itemById(id);
  if(!state.owned.includes(id)||!['driver','wood','hybrid','irons','wedge','putter'].includes(club?.slot)||!Object.hasOwn(clubTuning,setup))throw Error('Select an owned club.');
  if((state.tuning[id]||'standard')===setup)return;
  const price=setup==='standard'?0:45;
  if(!state.unlimited&&state.credits<price)throw Error('You need $45 for the fitting.');
  if(!state.unlimited)state.credits-=price;
  state.tuning[id]=setup;
 });
}

export function selectCar(id,buy=false){
 return update(state=>{
  if(!Object.hasOwn(vehicles,id))throw Error('Unknown vehicle.');
  if(!state.cars[id]){
   if(!buy)throw Error('Buy this car at the dealership first.');
   const car=vehicles[id];
   if(!state.unlimited&&state.credits<car.price)throw Error('You need more money for this car.');
   if(!state.unlimited)state.credits-=car.price;
   state.cars[id]={color:car.color,wheels:false};
  }
  state.activeCar=id;
 });
}
export function styleCar(id,color,wheels){
 return update(state=>{
  if(!state.cars[id]||!paintOptions.includes(color))throw Error('Select an owned car and a paint color.');
  state.cars[id]={color,wheels:!!wheels};
 });
}

export function restAtLodge(){return update(state=>{state.energy=100;return state.energy})}
