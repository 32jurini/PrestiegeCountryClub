import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {rider} from './course-ride.js?v=equipment1';
import {Estate,wheel} from './estate.js?v=equipment1';
import {fitAtrium} from './atrium.js?v=equipment1';
import {drawMap} from './club-map.js?v=equipment1';
import {clubModel,heelSocket} from './club-model.js?v=wedges1';
import {buildBag} from './golf-bag.js?v=outfitter1';
import {fitBag} from './pro-gear.js?v=equipment1';
import {catalog,itemById,wallet} from './locker.js?v=equipment1';
import {poloTile} from './polo-patterns.js?v=playergear1';

const hitMaterial=new T.MeshBasicMaterial({visible:false});
const mats=new Map(),products=new Map();
function material(color){if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:.66}));return mats.get(color)}
function mesh(group,geo,mat,x,y,z){const o=new T.Mesh(geo,mat);o.position.set(x,y,z);group.add(o);return o}
function box(g,x,y,z,w,h,d,c){return mesh(g,new T.BoxGeometry(w,h,d),material(c),x,y,z)}
function sign(g,label,x,y,z,width,height=.58,ground='#143e41',ink='#edf3e1'){
 const c=document.createElement('canvas');c.width=768;c.height=Math.round(768*height/width);const p=c.getContext('2d');
 p.fillStyle=ground;p.fillRect(0,0,c.width,c.height);p.fillStyle=ink;p.textAlign='center';p.textBaseline='middle';
 p.font='600 '+Math.min(c.height*.58,1210/Math.max(2,label.length)*6)+'px sans-serif';p.fillText(label,384,c.height*.52,720);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
 return mesh(g,new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map:t,side:T.DoubleSide}),x,y,z);
}
function display(item){
 if(products.has(item.id))return products.get(item.id).clone();
 const g=new T.Group(),c=item.color||'#7eaab3';
 if(['driver','irons','wood','hybrid','wedge','putter'].includes(item.slot)){
  const id={irons:'iron7',wedge:'wedge'}[item.slot]||item.slot;
  const head=clubModel(id);head.scale.setScalar(2.5);head.position.set(0,.07,0);g.add(head);
  const socket=heelSocket(id).multiplyScalar(2.5).add(head.position),end=new T.Vector3(.39,1.43,0);
  const stem=(a,b,r,finish)=>{const v=b.clone().sub(a),m=mesh(g,new T.CylinderGeometry(r,r*.84,v.length(),12),material(finish),0,0,0);m.position.copy(a).lerp(b,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())};
  const finish={TaylorMade:'#5e797c',Callaway:'#426744',PING:'#685c59'}[item.brand];stem(socket,end,.014,finish||(item.id.startsWith('tour')?'#354b53':'#9faeb4'));stem(socket.clone().lerp(end,.80),end,.025,item.id.startsWith('tour')?'#375c4e':'#272f32');
 }else if(item.slot==='bag'){
  const body=mesh(g,new T.CylinderGeometry(.25,.20,.84,28),material(c),0,.46,0);body.scale.z=.82;
  const trim=material('#29383a');mesh(g,new T.CylinderGeometry(.254,.249,.09,28),trim,0,.90,0).scale.z=.82;
  mesh(g,new T.CylinderGeometry(.205,.205,.075,28),trim,0,.06,0).scale.z=.84;
  for(const k of [-1,1]){const pocket=mesh(g,new T.SphereGeometry(1,14,10),material(c),k*.18,.41,.055);pocket.scale.set(.12,.28,.15)}
  const strap=mesh(g,new T.TorusGeometry(.21,.021,8,24),trim,0,.52,.15);strap.scale.y=1.55;
  if(item.style==='stand'||item.id==='stand-bag')for(const k of [-1,1])mesh(g,new T.CylinderGeometry(.011,.009,.80,8),trim,k*.21,.41,-.14).rotation.set(.35,0,k*.22);

 }else if(item.slot==='ball'){
  for(const x of [-.20,.18])mesh(g,new T.SphereGeometry(.16,20,14),material(c),x,.17,0);
 }else if(item.slot==='cap'){
  mesh(g,new T.SphereGeometry(.31,22,12,0,Math.PI*2,0,Math.PI/2),material(c),0,.035,0);
  const brim=mesh(g,new T.SphereGeometry(1,18,10),material(c),0,.048,.23);brim.scale.set(.28,.033,.24);
 }else{
  const fabric=material(c).clone();if(item.pattern){fabric.map=poloTile(item.pattern).map}
  const shirt=new T.Group();g.add(shirt);mesh(shirt,new T.BoxGeometry(.43,.57,.09),fabric,0,.39,0);
  for(const k of [-1,1])mesh(shirt,new T.BoxGeometry(.20,.23,.1),fabric,k*.25,.55,0).rotation.z=k*.42;
  box(g,0,.72,0,.17,.07,.09,'#d7e6db');
 }
 products.set(item.id,g);return g.clone();
}
const shops=[
 ['TaylorMade','Club fitting',i=>i.brand==='TaylorMade',-1,24,'#263f48'],
 ['Callaway','Club fitting',i=>i.brand==='Callaway'||i.id==='chrome-soft',1,24,'#234d43'],
 ['PING','Club fitting',i=>i.brand==='PING',-1,12,'#495158'],
 ['Bag House','Stand, cart & staff bags',i=>i.slot==='bag',1,12,'#36574d'],
 ['Nike','Golf apparel',i=>i.brand==='Nike',-1,0,'#233940'],
 ['adidas','Golf apparel',i=>i.brand==='adidas',1,0,'#28454a'],
 ['Club Studio','Drivers, woods & irons',i=>!i.brand&&['driver','irons','wood','hybrid','wedge','putter'].includes(i.slot),-1,-12,'#2c444d'],
 ['Club Supply','Bags, balls & apparel',i=>!i.brand&&['shirt','cap','ball'].includes(i.slot),1,-12,'#315548']
];
// Bake the fixed architecture into one draw call per finish.
function batchArchitecture(scene){
 const buckets=new Map();
 for(const o of [...scene.children]){
  if(!o.isMesh||!o.geometry.index||!Array.from(mats.values()).includes(o.material))continue;
  o.updateMatrix();const g=o.geometry.clone().applyMatrix4(o.matrix);const key=o.material;
  if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(g);o.removeFromParent();o.geometry.dispose();
 }
 for(const [mat,geos] of buckets){const merged=mergeGeometries(geos);if(merged)scene.add(new T.Mesh(merged,mat));geos.forEach(g=>g.dispose())}
}
function flooring(wood){
 const c=document.createElement('canvas');c.width=c.height=256;const p=c.getContext('2d');
 p.fillStyle=wood?'#bf9d77':'#aebbbd';p.fillRect(0,0,256,256);
 let seed=17;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<1900;i++){p.fillStyle=rand()>.5?'#ffffff12':'#342c2312';p.fillRect(rand()*256,rand()*256,wood?2+rand()*34:1+rand()*3,1)}
 p.strokeStyle=wood?'#896d5580':'#827f7166';p.lineWidth=1;
 for(let i=0;i<4;i++){const y=i*64;p.strokeRect(0,y,256,64);const x=i%2?70:183;p.strokeRect(x,y,256,64)}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(wood?3:2,wood?4:8);return new T.MeshStandardMaterial({map:t,roughness:.9});
}
export class Pavilion{
 constructor(lobby,actions){
  this.lobby=lobby;this.actions=actions;this.world=lobby.scene;this.keys=new Set();this.stations=[];this.stockTargets=[];this.walls=[];this.paths=new Map();this.pos=new T.Vector3(0,0,8);this.remotes=new Map();this.basket=new Set();
  const g=this.world;g.background=new T.Color(0xb4d4da);g.fog=new T.FogExp2(0xc3d8d5,.014);
  const wall=(x,z,w,h,d,color)=>{box(g,x,h/2,z,w,h,d,color);this.walls.push([x,z,w/2+.26,d/2+.26])};
  box(g,0,-.22,-7,150,.35,150,'#76946d');box(g,0,-.1,6,31,.20,68,'#b9c5c6');
  box(g,0,.01,6,13.25,.024,68,'#a6b5b6').material=flooring(false);
  for(const x of [-6.48,6.48])box(g,x,.034,6,.065,.02,68,'#748e91');
  for(let z=-27;z<40;z+=4)box(g,0,.026,z,12.96,.012,.012,'#9aa9a8');
  for(const [name,types,accept,side,z,tone] of shops){
   const x=side*10,front=side*6.7;
   box(g,x,.025,z,6.6,.05,10.4,'#adb8b6');
   wall(side*13.3,z,.18,3.94,10.55,tone);
   for(const edge of [-1,1])wall(x,z+edge*5.2,6.75,3.94,.16,tone);
   const items=catalog.filter(i=>i.price&&accept(i));
   const bays=Math.min(4,items.length);
   for(let j=0;j<bays;j++){
    const selection=items.filter((item,i)=>i%bays===j),shelfX=side*12.45,pz=z+(j-(bays-1)/2)*2.22;
    const station={x:shelfX-side*1.35,z:pz,label:'Inspect '+selection[0].name,items:selection,shop:name,side,centerZ:z};
    this.stations.push(station);
    box(g,shelfX,.34,pz,.95,.68,2.08,'#506269');
    this.walls.push([shelfX,pz,.78,1.15]);
    const cols=Math.min(3,selection.length),rows=Math.ceil(selection.length/cols);
    selection.forEach((item,i)=>{
     const row=Math.floor(i/cols),offset=(i%cols-(cols-1)/2)*.65,y=.75+row*.60;
     if(i%cols===0)box(g,shelfX,y-.05,pz,1.17,.085,2.1,'#b9c9c8');
     const m=display(item);m.position.set(shelfX,y,pz+offset);m.rotation.y=-side*Math.PI/2;
     m.scale.setScalar(rows>1?.73:.89);g.add(m);
     const bounds=new T.Box3().setFromObject(m),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
     // A hanging price ticket is also a click target for small items such as balls.
     const ticket=sign(g,String(item.price)+' CR',shelfX-side*.61,y-.085,pz+offset,.46,.135,'#253e43','#e7f0df');
     ticket.rotation.y=-side*Math.PI/2;
     const target=new T.Mesh(new T.BoxGeometry(Math.max(.34,size.x),Math.max(.36,size.y),Math.max(.40,size.z)),hitMaterial);
     target.position.copy(center);target.userData={station,index:i};ticket.userData={station,index:i};
     this.stockTargets.push(target,ticket);g.add(target);
     if(rows===1&&['driver','wood','hybrid','irons'].includes(item.slot)){
      for(const shift of [-.33,.33]){
       const sample=display(item);sample.position.copy(m.position);sample.position.z+=shift;sample.position.x+=side*.23;sample.scale.copy(m.scale);sample.rotation.y=m.rotation.y;g.add(sample);
       const proxy=target.clone(false);proxy.position.copy(target.position);proxy.position.z+=shift;proxy.position.x+=side*.23;proxy.userData={station,index:i};this.stockTargets.push(proxy);g.add(proxy);
      }
     }
    });
   }
   sign(g,name.toUpperCase(),side*7.55,3.36,z+5.31,2.7,.63,tone);
  }
  const counter=(x,z,name,id,color)=>{
   wall(x,z,4.8,1.04,1.0,color);box(g,x,1.08,z,5,.10,1.2,'#e3d7b8');sign(g,name,x,1.65,z,4,.66,color);
   this.stations.push({x,z:z+1,label:name,id});
  };
  counter(-7,-21,'Member lockers','locker','#2e4c50');counter(7,-21,'Checkout','pay','#365e52');
  for(let j=0;j<8;j++){box(g,-11+j,1.25,-22.5,.94,2.5,.8,'#526b69');box(g,-10.69+j,1.12,-22.07,.04,.24,.035,'#ddd4b3')}
  counter(0,-26,'Course departures','depart','#25474e');
  counter(-8,33,'Driving range','range','#28494a');counter(8,33,'Member services','services','#334a54');
  this.stations.push({x:0,z:37.5,label:'Exit to the motor court',id:'exit'});
  this.fountain=fitAtrium(g,this,{box,mesh,material,sign,display,shops,catalog});
  batchArchitecture(g);
  g.traverse(m=>{if(m.isMesh){m.receiveShadow=true;if(m.geometry.type!=='PlaneGeometry')m.castShadow=true}});

  this.tote=new T.Group();g.add(this.tote);box(this.tote,0,0,0,.32,.34,.16,'#a77f53');
  mesh(this.tote,new T.TorusGeometry(.085,.012,8,20),material('#583f2e'),0,.18,0);
  this.tote.visible=false;
  this.cart=new T.Group();g.add(this.cart);this.cart.position.set(3,0,-25);
  const q=this.cart;box(q,0,.53,0,1.6,.33,2.5,'#37645c');box(q,0,.88,.05,1.3,.24,.7,'#d8cfad');box(q,0,1.09,.40,1.3,.50,.15,'#d8cfad');box(q,0,2,0,1.75,.12,2.4,'#e4dec8');
  this.cartWheels=[];for(const x of [-.7,.7])for(const z of [-.88,.88]){box(q,x,1.36,z,.055,1.24,.055,'#36474a');this.cartWheels.push(wheel(q,x,.32,z,.30))}
  this.bag=buildBag().bag;g.add(this.bag);this.bag.visible=false;
  this.estate=new Estate(this);this.outside=true;this.viewYaw=0;this.time=0;this.ray=new T.Raycaster();
  const stage=lobby.stage;
  const pick=e=>{
   if(!actions.active()||this.outside||this.drive||e.target.tagName!=='CANVAS')return null;
   const bounds=e.target.getBoundingClientRect();this.ray.setFromCamera({x:2*(e.clientX-bounds.left)/bounds.width-1,y:1-2*(e.clientY-bounds.top)/bounds.height},lobby.camera);
   const targets=this.stockTargets.filter(({userData:{station:s}})=>this.pos.x*s.side>6.7&&Math.abs(this.pos.z-s.centerZ)<5.1);
   return this.ray.intersectObjects(targets,false)[0]?.object.userData;
  };
  stage.addEventListener('pointermove',e=>{if(e.target.tagName==='CANVAS')e.target.style.cursor=pick(e)?'pointer':''});
  stage.addEventListener('click',e=>{const hit=pick(e);if(hit)this.inspect?.(hit.station,hit.index)});
  window.addEventListener('blur',()=>this.keys.clear());
 }
 enterArcade(){
  this.outside=false;this.keys.clear();this.pos.set(0,0,35.4);this.viewYaw=this.facing=0;this.motionKey='';this.world.add(this.lobby.local.root);this.lobby.local.root.rotation.y=Math.PI;
  document.getElementById('walkStatus').textContent='';
 }
 exitArcade(){this.keys.clear();this.outside=true;this.estate.pos.set(0,.09,-89);this.estate.mode='foot';this.actions.send({type:'walk',outside:true,x:0,z:0,yaw:0,bag:false})}
 heading(side,forward,dt){
  const input=side+','+forward;
  if(input!==this.motionKey){this.motionKey=input;this.inputYaw=this.viewYaw}
  const yaw=this.inputYaw||0,x=side*Math.cos(yaw)+forward*Math.sin(yaw),z=forward*Math.cos(yaw)-side*Math.sin(yaw);
  if(side||forward)this.facing=Math.atan2(-x,-z);
  if(Number.isFinite(this.facing)){const d=this.facing-this.viewYaw;this.viewYaw+=Math.atan2(Math.sin(d),Math.cos(d))*(1-Math.exp(-10*dt))}
  return {x,z};
 }
 can(x,z){return x>=-13&&x<=13&&z>=-26&&z<=38&&!this.walls.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d)}
 nearest(){let best=null,d=2.05;for(const s of this.stations){const n=Math.hypot(s.x-this.pos.x,s.z-this.pos.z);if(n<d){best=s;d=n}}return best}
 carry(){this.hasBag=true;fitBag(this.bag,itemById(wallet().equipped.bag));this.bag.visible=true}
 depart(done){
  if(this.outside)this.enterArcade();this.keys.clear();this.cart.position.set(3,0,-25);this.cart.rotation.y=Math.PI;
  const actors=this.actions.group().filter(a=>a?.model),parts=[],owned=[];
  actors.forEach((actor,i)=>{
   const r=rider(actor,i!==0,owned);this.cart.add(r.seat);r.seat.position.set(i%2?.40:-.40,.83,.10-Math.floor(i/2)*.96);r.pose(1,0);parts.push(r.seat);
   if(i===2){parts.push(box(this.cart,0,.76,-1.05,1.36,.20,.5,'#d8cfad'))}
   const bag=actor===this.lobby.local?this.bag:[...this.lobby.actors.entries()].find(([,a])=>a===actor);
   const model=Array.isArray(bag)?this.lobby.bags.get(bag[0]):bag;
   if(model){this.cart.add(model);model.position.set(i%2?.39:-.39,.42,-1.18-Math.floor(i/2)*.5);model.rotation.set(0,0,0);model.visible=true}
  });
  this.drive={t:0,done,parts,owned};
 }
 tick(dt,active){
  const actor=this.lobby.local,root=actor.root,cam=this.lobby.camera;
  this.time+=dt;if(this.outside)this.estate.tick(dt,active);else this.fountain(this.time);
  const mode=this.outside?(this.estate.driving?'drive':this.estate.pos.z<-68?'arrival':'home'):'arcade';
  if(this.lastMode!==mode){
   this.lastMode=mode;const headings={drive:['Clubhouse drive','W / S accelerate & reverse · A / D steer · Space brake'],home:['Your residence','Walk to your car and press E to get in'],arrival:['Motor court','Park by the veranda and walk to the entrance'],arcade:['The Galleria','Club shops & course departures']};
   const [title,help]=headings[mode];document.querySelector('.pavilion-heading h2').textContent=title;document.querySelector('.pavilion-heading span').textContent=help;
   document.querySelector('.walk-controls strong').textContent=mode==='drive'?'WASD / arrows to drive':mode==='arcade'?'WASD / arrows to walk · Click merchandise':'WASD / arrows to walk';
  }
  if(!this.lastMap||this.time-this.lastMap>.08){drawMap(this);this.lastMap=this.time}
  document.getElementById('skipDeparture').hidden=!this.drive;
  if(this.outside){document.getElementById('walkInventory').textContent=this.estate.driving?Math.round(Math.abs(this.estate.speed)*2.237)+' MPH · Clubhouse ↑':'';return}
  if(this.drive){
   const d=this.drive;const previous=this.cart.position.clone();d.t+=dt;const t=Math.min(1,d.t/4.2);
   this.cart.position.set(3+7*t*t,0,-25-19*t);this.cart.rotation.y=Math.PI-.44*t;
   this.cartWheels.forEach(w=>w.rotation.x+=this.cart.position.distanceTo(previous)/.30);root.position.copy(this.cart.position);root.visible=false;
   if(t===1){
    for(const o of d.parts){o.removeFromParent();o.traverse(m=>{if(m.isSkinnedMesh)m.skeleton.dispose()})}
    d.owned.forEach(m=>m.dispose());this.world.add(this.bag,...this.lobby.bags.values());
    this.drive=null;this.cart.position.set(3,0,-25);this.cart.rotation.y=Math.PI;d.done();return
   }
  }else{
   const k=this.keys,side=Number(k.has('KeyD')||k.has('ArrowRight'))-Number(k.has('KeyA')||k.has('ArrowLeft')),forward=Number(k.has('KeyS')||k.has('ArrowDown'))-Number(k.has('KeyW')||k.has('ArrowUp'));
   const {x,z}=this.heading(active?side:0,active?forward:0,dt);
   const speed=active?dt*4.5/(Math.hypot(x,z)||1):0;
   if(this.can(this.pos.x+x*speed,this.pos.z))this.pos.x+=x*speed;
   if(this.can(this.pos.x,this.pos.z+z*speed))this.pos.z+=z*speed;
   const moving=!!((x||z)&&speed);if(moving)root.rotation.y=Math.atan2(x,z);const clip=moving?'walk':'idle';actor.animate(clip,actor.actions.has(clip)&&!actor.actions.get(clip).isRunning());root.position.copy(this.pos);
   if(this.hasBag){this.bag.visible=true;this.bag.position.copy(this.pos);this.bag.position.x+=.42*Math.cos(root.rotation.y);this.bag.position.z-=.42*Math.sin(root.rotation.y);this.bag.position.y=.32;this.bag.rotation.set(-.22,root.rotation.y,-.18)}
   const s=this.nearest();this.actions.hint(s,this.hasBag,this.basket.size);
   this.sync=(this.sync||0)+dt;if(this.sync>.09){this.sync=0;this.actions.send({type:'walk',x:this.pos.x,z:this.pos.z,yaw:root.rotation.y,moving,bag:!!this.hasBag})}
  }
  this.tote.visible=!!this.basket.size&&!this.drive;
  this.tote.position.copy(root.position);this.tote.position.x-=.35*Math.cos(root.rotation.y);this.tote.position.z+=.35*Math.sin(root.rotation.y);this.tote.position.y+=.73;
  actor.club.visible=false;actor.update(dt);
  if(actor.actions.get(actor.mode)?.time>.18)this.readyModel=actor.model;
  root.visible=!this.drive&&!!actor.model&&this.readyModel===actor.model;
  const sn=Math.sin(this.viewYaw),cs=Math.cos(this.viewYaw);
  let back=4.4;
  if(!this.drive){for(let d=.2;d<=4.4;d+=.16){
   const px=root.position.x+sn*d,pz=root.position.z+cs*d;
   if(!this.can(px,pz)){back=Math.max(.15,d-.18);break}
  }}
  cam.position.set(root.position.x+back*sn,root.position.y+2.1+back*.095,root.position.z+back*cs);
  cam.lookAt(root.position.x-sn,root.position.y+1.80,root.position.z-cs);
 }
}
export {display};
