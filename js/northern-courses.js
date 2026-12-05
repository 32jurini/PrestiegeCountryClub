// Length, dogleg offset, elevation change, par. Each table is its own routing.
const canyon=[
 ['First Cut',176,-16,-5,4],['Dry Creek',104,8,-9,3],['Switchback',226,36,12,4],
 ['Red Wall',286,-42,-10,5],['The Chimney',126,-6,13,3],['Mesquite',196,25,-2,4],
 ['High Desert',204,-32,18,4],['Rim Shot',118,11,-17,3],['Coyote Run',298,39,-16,5],
 ['Wind Gap',195,18,12,4],['Needlepoint',213,-22,-9,4],['The Wash',281,-37,4,5],
 ['Survey Marker',91,3,3,3],['Fossil Bed',221,32,-4,4],['Saddleback',204,-25,12,4],
 ['Broken Ledge',137,-13,-18,3],['Long Shadow',312,49,-7,5],['Juniper Gate',210,-9,6,4]
];
const lake=[
 ['Boat Landing',174,18,1,4],['Heron Point',107,-10,-4,3],['Cedar Run',203,-27,8,4],
 ['Reservoir Bend',289,42,4,5],['Stillwater',119,10,-6,3],['Overflow',184,-24,2,4],
 ['Pine Banks',217,31,9,4],['Little Bluff',100,-6,-10,3],['The Causeway',305,-41,-2,5],
 ['Fisherman’s Turn',188,19,7,4],['West Inlet',213,-29,-7,4],['Far Shore',283,34,5,5],
 ['Stone Jetty',114,11,1,3],['Crescent Bay',196,-33,-6,4],['Dam View',218,21,14,4],
 ['Kingfisher',134,9,-12,3],['Long Water',293,-39,-4,5],['Lodge Return',205,13,8,4]
];
function holes(rows,waterfront){
 return rows.map(([name,length,bend,rise,par],index)=>{
  const tee=waterfront?8:19,side=Math.sign(bend);
  const landing=Math.round(length*.39),corner=Math.round(length*.72),pin=bend*(index%3===0?.37:.72);
  const green=[9+index%4,8+(index*3)%5];
  const route=[[0,0,9,tee],[landing,bend*.49,par===3?8:16,tee+rise*.45],
   [corner,bend,par===3?9:12+index%4,tee+rise*.8],[length,pin,9,tee+rise]];
  const sand=[[pin-side*(green[0]+5),length-6,4,6+index%4]];
  if(par!==3)sand.push([bend*.49+side*17,landing+3,5,8]);
  const water=waterfront&&index%3!==2?[[bend*.5-side*24,landing+16,10+index%4,13+index%5]]:[];
  return {name,par,route,green,sand,water,hint:water.length?'Favor the open side of the fairway away from the inlet.':'Use the full landing area and adjust for elevation at the pin.'};
 });
}
export const northernCourses={
 juniper:{name:'JUNIPER CANYON',type:'desert',sky:0x9acddd,fog:0xc8b19a,grass:0x83734d,rough:0x6e653f,fairway:0x8da361,trees:0x54814b,wind:8,holes:holes(canyon,false)},
 silverlake:{name:'SILVERLAKE RESERVOIR',type:'mountain',sky:0xa2c5dc,fog:0xa5bfbc,grass:0x4a694f,rough:0x385147,fairway:0x7d9f71,trees:0x36614f,wind:5,holes:holes(lake,true)}
};
