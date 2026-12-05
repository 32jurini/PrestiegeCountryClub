import {urbanBusinesses} from './metro.js?v=clubs1';
import {outdoorMapPoint,discovered} from './coast.js?v=clubs1';
import {homePlotX,homes} from './club-life.js?v=village2';
import {roadX,regionalRoads} from './village-roads.js?v=clubs1';
export function drawMap(w,canvas=document.getElementById('clubMap'),overview=false){
 const p=canvas.getContext('2d'),outside=overview||!!w.outside;
 if(w.drive?.arrival){
  p.fillStyle='#172e32';p.fillRect(0,0,184,164);
  const path=w.drive.arrival,X=x=>92+(x+4)*6,Z=z=>132-(path(0).z-z)*2.15;
  p.strokeStyle='#b6ae99';p.lineWidth=7;p.beginPath();
  for(let i=0;i<=24;i++){const {x,z}=path(i/24);if(i)p.lineTo(X(x),Z(z));else p.moveTo(X(x),Z(z))}
  p.stroke();
  p.fillStyle='#e9eee4';p.font='bold 11px system-ui';p.textAlign='center';p.fillText('First tee',92,16);
  p.fillStyle='#b9f3bd';p.beginPath();p.arc(X(w.cart.position.x),Z(w.cart.position.z),4,0,Math.PI*2);p.fill();
  return;
 }
 const e=w.estate,point=w.drive?w.cart.position:outside?(e.driving?e.car.position:e.pos):w.pos;
 const X=x=>outside?outdoorMapPoint(x,0).x:92+x*5.1,Z=z=>outside?outdoorMapPoint(0,z).y:12+(z+28)*2.08;
 const rect=(x,z,width,depth,c)=>{p.fillStyle=c;p.fillRect(X(x-width/2),Z(z-depth/2),X(x+width/2)-X(x-width/2),Z(z+depth/2)-Z(z-depth/2))};
 const label=(t,x,z)=>{p.fillStyle='#e9eee4';p.textAlign='center';p.font='bold 10px system-ui';p.fillText(t,X(x),Z(z))};
 p.fillStyle='#172e32';p.fillRect(0,0,184,164);
 if(outside){
  rect(159,-26,25,130,'#346c7b');rect(83,-642,50,93,'#346c7b');
  for(const b of urbanBusinesses)rect(b.x,b.z,b.w,b.d,discovered(b.id)?'#a8bdad':'#536a68');
  if(!overview){label('Marina City',208,-227);label('Palms Resort',361,-319);label('Juniper Canyon',328,-552);label('Silverlake',153,-670)}
  p.strokeStyle='#9a9989';p.lineWidth=6;p.beginPath();for(let z=-85;z<=72;z++)z===-85?p.moveTo(X(roadX(z)),Z(z)):p.lineTo(X(roadX(z)),Z(z));p.stroke();
  const routeLinks={
   'Marina City Golf':['Marina City Golf','Harbor Outfitters','Breakwater Golf Club'],
   'Palms Resort Club':['Palms Resort Club','Marina City Golf','Harbor Outfitters','Breakwater Golf Club'],
   'Juniper Motor Exchange':['Juniper Motor Exchange','Palms Market','Palms Resort Club','Marina City Golf','Harbor Outfitters','Breakwater Golf Club'],
   'Palms Market':['Palms Market','Palms Resort Club','Marina City Golf','Harbor Outfitters','Breakwater Golf Club']
  };
  const highlight=routeLinks[w.waypoint]||[w.waypoint];
  for(const b of regionalRoads){
   p.strokeStyle=highlight.includes(b.name)?'#e7bf67':'#9a9989';p.lineWidth=4.6;p.beginPath();b.route.forEach((v,i)=>i?p.lineTo(X(v.x),Z(v.z)):p.moveTo(X(v.x),Z(v.z)));p.stroke();
   if(!b.lot)continue;
   rect(b.lot.x,b.lot.z,b.lot.w,b.lot.d,'#71817b');rect(b.x,b.z,b.w,b.d,'#b69d79');if(!overview&&b.id&&discovered(b.id))label(b.short,b.x,b.z-8);
  }
  rect(0,-98,40,11,'#b09c76');if(!overview){label('Clubhouse',0,-80);label('Home',-11,75)}for(const [i,tier] of (e.homePlots||[0]).entries()){const house=homes[tier]||homes[0];rect(homePlotX(i),64,9*house.width,8*house.depth,i?'#83aab0':'#b09c76')}
  for(const guest of w.lobby.poses.values()){if(!guest.outside||performance.now()-guest.time>1800)continue;p.fillStyle='#a8d4ef';p.beginPath();p.arc(X(guest.x),Z(guest.z),2.8,0,7);p.fill()}
  p.fillStyle='#e8bb67';p.fillRect(X(e.car.position.x)-2,Z(e.car.position.z)-2,5,5);
 }else{
  rect(0,5,32,66,'#374d4c');rect(0,5,6.6,65,'#60645b');
  for(const [x,z,name] of [[-10,24,'Lounge'],[10,24,'Recovery'],[-10,12,'Gallery'],[10,12,'Course Library'],[-10,0,'Practice'],[10,0,'My Player'],[-10,-12,'Club History'],[10,-12,'Reception'],[-8,-21,'Lockers'],[8,-21,'Concierge']]){rect(x,z,10,7,'#435e5a');label(name,x,z+.8)}
  label('Departures',0,-26);label('Range',-8,33);label('Reception',8,33);p.fillStyle='#74bdca';p.beginPath();p.arc(X(0),Z(-6),5,0,Math.PI*2);p.fill();
  for(const a of w.lobby.poses.values()){if(a.outside||performance.now()-a.time>1800)continue;p.fillStyle='#9ac8ed';p.beginPath();p.arc(X(a.x),Z(a.z),2.8,0,7);p.fill()}
 }
 if(overview&&!w.outside)return;
 p.save();p.translate(X(point.x),Z(point.z));p.rotate(w.drive?Math.PI-w.cart.rotation.y:outside&&e.driving?-e.yaw:Math.PI-w.lobby.local.root.rotation.y);
 p.fillStyle='#b9f3bd';p.strokeStyle='#132c29';p.lineWidth=2;p.beginPath();p.moveTo(0,-6);p.lineTo(4,4);p.lineTo(0,2);p.lineTo(-4,4);p.closePath();p.fill();p.stroke();p.restore();
}
