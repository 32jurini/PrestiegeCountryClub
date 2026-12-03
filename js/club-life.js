const cycle=18*60*1000;
export const homes=[
 {name:'Club Cottage',price:0,tone:'#aeb8b0',width:1,depth:1},
 {name:'Fairway House',price:950,tone:'#d4c5a4',width:1.12,depth:1.10},
 {name:'Prestiege Mansion',price:2400,tone:'#ecdfcc',width:1.36,depth:1.30}
];
export function villageTime(offset=0,now=Date.now()){
 let epoch=Number(localStorage.getItem('pcc-village-epoch'));
 if(!epoch){epoch=now-9*45000;localStorage.setItem('pcc-village-epoch',String(epoch))}
 const elapsed=now-epoch+offset;
 const hour=(elapsed/cycle*24%24+24)%24;
 const night=hour<7||hour>=20;
 const rain=Math.floor(elapsed/(cycle/6))%7===2;
 return {hour,night,rain,label:(night?'Night':rain?'Rain':'Day')+' · '+String(Math.floor(hour)).padStart(2,'0')+':'+String(Math.floor(hour%1*60)).padStart(2,'0')};
}
export const foodEnergy={'market-water':9,'market-coffee':18,'market-trail':22,'market-granola':25,'market-apple':14,'market-orange':14,'market-pear':15,'market-bar':19};
export const clubTuning={standard:{label:'Factory setup',speed:1},distance:{label:'Distance shaft',speed:1.035},control:{label:'Control shaft',speed:.985}};

export const homePlotX=index=>-12-index*17;
