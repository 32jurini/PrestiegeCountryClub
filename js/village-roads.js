import {northernVenues,northernRoads} from './uptown.js?v=north1';
import {metroDestinations,metroRoads} from './metro.js?v=north1';
import {coastClub,coastShop} from './coast.js?v=north1';
import {finish} from './interior-finishes.js?v=village1';
import * as T from 'three';
export const roadX=z=>3.1*Math.sin((65-z)*Math.PI/74);
export const buildings=[
 {name:'Prestiege Motors',short:'Motors',x:45,z:47,w:19,d:12,tone:'#495567',lot:{x:45,z:63,w:23,d:13},junction:58,via:[[15,58],[29,62],[45,63]]},
 {name:'Club Garage',short:'Garage',x:-45,z:6,w:18,d:12,tone:'#425452',lot:{x:-45,z:22,w:22,d:13},junction:16,via:[[-16,16],[-31,21],[-45,22]]},
 {name:'Prestiege Realty',short:'Realty',x:36,z:-57,w:18,d:12,tone:'#536b72',lot:{x:36,z:-41,w:23,d:13},junction:-38,via:[[13,-38],[24,-40],[36,-41]]},
 {name:'Village Market',short:'Market',x:49,z:0,w:20,d:14,tone:'#436c61',lot:{x:49,z:16,w:23,d:13},junction:22,via:[[15,22],[26,21],[36,17],[49,16]]},
 {name:'Club Workshop',short:'Workshop',x:-47,z:-48,w:17,d:12,tone:'#496171',lot:{x:-47,z:-32,w:22,d:13},junction:-28,via:[[-14,-28],[-24,-28],[-35,-32],[-47,-32]]},
 {...coastShop,w:16,d:11,tone:'#487477',lot:{x:106,z:-12,w:24,d:12},junction:-12,via:[[21,-17],[50,-18],[74,-16],[106,-12]]},
 {...coastClub,w:24,d:13,tone:'#345761',lot:{x:133,z:-30,w:25,d:14},start:[106,-12],via:[[121,-13],[132,-21],[133,-30]]},
 ...metroDestinations,...northernVenues
];
for(const b of buildings){
 const line=[b.start||[roadX(b.junction),b.junction],...b.via].map(([x,z])=>new T.Vector3(x,0,z));
 b.route=new T.CatmullRomCurve3(line,false,'centripetal').getSpacedPoints(Math.max(36,b.via.length*17));
 b.front=b.z+b.d/2;
}
for(const road of [...metroRoads,...northernRoads]){
 const points=road.path.map(([x,z])=>new T.Vector3(x,0,z));
 road.route=new T.CatmullRomCurve3(points,false,'centripetal').getSpacedPoints(68);
}
export const regionalRoads=[...buildings,...metroRoads,...northernRoads];
const within=(x,z,r,hx,hz)=>Math.abs(x-r.x)<=hx&&Math.abs(z-r.z)<=hz;
function distance(x,z,a,b){
 const dx=b.x-a.x,dz=b.z-a.z,t=T.MathUtils.clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz),0,1);
 return Math.hypot(x-a.x-t*dx,z-a.z-t*dz);
}
export function branchSurface(x,z,margin=0){
 return regionalRoads.some(b=>b.lot&&within(x,z,b.lot,b.lot.w/2+margin,b.lot.d/2+margin)||b.route.some((p,i)=>i&&distance(x,z,b.route[i-1],p)<4.55+margin));
}
export function clearOfVillage(x,z){
 return !branchSurface(x,z,2.7)&&!buildings.some(b=>within(x,z,b,b.w/2+3.5,b.d/2+4.5));
}
export function makeStreets(g,{box,part,mat,sign}){
 for(const b of regionalRoads){
  const {lot,route}=b,side=Math.sign(b.x),verts=[],uv=[],idx=[];
  route.forEach((p,i)=>{
   const next=route[Math.min(route.length-1,i+1)],prev=route[Math.max(0,i-1)],dx=next.x-prev.x,dz=next.z-prev.z,len=Math.hypot(dx,dz);
   for(const k of [-1,1]){
    const x=p.x+k*dz/len*4.58,z=p.z-k*dx/len*4.58;verts.push(x,.064,z);uv.push(x/3,z/3);
   }
   if(i){const n=i*2;idx.push(n-2,n,n-1,n,n+1,n-1)}
  });
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(idx);geo.computeVertexNormals();geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  part(g,geo,finish('asphalt'),0,0,0);
  for(let i=1;i<route.length;i++){
   const a=route[i-1],p=route[i],cx=(a.x+p.x)/2,cz=(a.z+p.z)/2,dx=p.x-a.x,dz=p.z-a.z,len=Math.hypot(dx,dz),yaw=Math.atan2(dx,dz);
   if(Math.abs(cx-roadX(cz))<6.0||lot&&within(cx,cz,lot,lot.w/2+1,lot.d/2+1))continue;
   for(const k of [-1,1])box(g,cx+k*4.58*dz/len,.083,cz-k*4.58*dx/len,.17,.145,len+.07,'#c3c1ad').rotation.y=yaw;
   if(i%4<2)box(g,cx,.072,cz,.09,.012,len,'#dacf9e').rotation.y=yaw;
  }
  if(!lot)continue;
  box(g,lot.x,.036,lot.z,lot.w,.065,lot.d,finish('asphalt',lot.w/3,lot.d/3));
  box(g,lot.x+side*lot.w/2,.10,lot.z,.17,.16,lot.d,'#b5b7a9');
  box(g,lot.x,.10,lot.z+lot.d/2,lot.w,.16,.17,'#b5b7a9');
  for(const k of [-1,1])box(g,lot.x+k*(lot.w/4+.88),.10,lot.z-lot.d/2,lot.w/2-1.76,.16,.17,'#b5b7a9');
  for(let i=-2;i<=2;i++){
   const cx=lot.x+i*2.68;if(Math.abs(cx-b.x)<2.1)continue;
   box(g,cx,.080,lot.z-3.5,.085,.014,4.8,'#dedbc4');box(g,cx+.98,.13,lot.z-5.13,1.62,.15,.25,'#a9a998');
  }
  box(g,b.x,.085,b.front+1.15,b.w+1,.15,2.38,'#c9c4b3');
  for(let i=-2;i<=2;i++)box(g,b.x+i*.46,.077,(lot.z+b.front+2)/2,.27,.014,Math.max(1,lot.z-b.front-2),'#dedcc5');
  // The fingerboard is visible to a driver approaching from the house.
  const [signX,signZ]=b.start||[roadX(b.junction),b.junction];
  const sx=signX+side*7.2,sz=signZ+6.35;
  box(g,sx,1.12,sz,.14,2.24,.14,'#51594f');box(g,sx,2,sz,3.75,.75,.13,b.tone);
  const label=(side<0?'←  ':'')+(b.id==='harbor-outfitters'?'BREAKWATER':b.short.toUpperCase())+(side>0?'  →':'');
  sign(g,label,sx,2,sz+.071,3.55,.61,b.tone,'#f1ecdb');
  const rear=sign(g,label.replace('←','→').replace(/  →$/,'  ←'),sx,2,sz-.071,3.55,.61,b.tone,'#f1ecdb');rear.rotation.y=Math.PI;
  for(const k of [-1,1]){
   const px=b.x+k*(b.w/2+.75),pz=lot.z+3.7;
   box(g,px,1.96,pz,.15,3.92,.15,'#4a5656');box(g,px,3.96,pz,.66,.16,.56,'#e7dfbe');
   box(g,b.x+k*(b.w/2-1.05),.25,b.front+1.25,1.65,.47,.85,'#8a8978');
   part(g,new T.SphereGeometry(1,14,10),mat('#6e8059'),b.x+k*(b.w/2-1.05),.62,b.front+1.25).scale.set(.75,.35,.36);
  }
 }
}
