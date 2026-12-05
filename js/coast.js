export const coastBounds={west:-72,east:455,north:-705,south:76};
export const coastClub={id:'breakwater',name:'Breakwater Golf Club',short:'Breakwater',x:133,z:-50,courses:['ocean']};
export const coastShop={id:'harbor-outfitters',name:'Harbor Outfitters',short:'Outfitters',x:106,z:-30};
const discoveries='prestiege-discovery-v1';
export function discovered(id,storage=localStorage){
 return storage.getItem(discoveries+'-'+id)==='yes';
}
export function discover(id,storage=localStorage){
 if(discovered(id,storage))return false;
 storage.setItem(discoveries+'-'+id,'yes');return true;
}
export function outdoorMapPoint(x,z){
 return {x:9+(x-coastBounds.west)*166/(coastBounds.east-coastBounds.west),y:10+(z-coastBounds.north)*144/(coastBounds.south-coastBounds.north)};
}
