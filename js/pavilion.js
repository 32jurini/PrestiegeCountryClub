import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {rider} from './course-ride.js?v=estate1';
import {Estate,wheel} from './estate.js';
import {fitAtrium} from './atrium.js';
import {drawMap} from './club-map.js';
import {clubModel,heelSocket} from './club-model.js?v=wedges1';
import {buildBag} from './golf-bag.js?v=outfitter1';
import {fitBag} from './pro-gear.js';
import {catalog,itemById,wallet} from './locker.js?v=pavilion1';
import {poloTile} from './polo-patterns.js?v=playergear1';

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
  stem(socket,end,.014,item.id.startsWith('tour')?'#354b53':'#9faeb4');stem(socket.clone().lerp(end,.80),end,.025,item.id.startsWith('tour')?'#375c4e':'#272f32');
 }else if(item.slot==='bag'){
  const {bag}=buildBag();fitBag(bag,item);bag.visible=true;g.add(bag);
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
 ['Long Game','Drivers · Woods · Hybrids',['driver','wood','hybrid'],-1,0,'#295556'],
 ['The Iron Works','Irons · Wedges · Putters',['irons','wedge','putter'],1,0,'#344957'],
 ['Fairway Clothiers','Polos · Headwear',['shirt','cap'],-1,-12,'#64533e'],
 ['Caddie Supply','Golf balls · Bags',['ball','bag'],1,-12,'#325048']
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
 p.fillStyle=wood?'#bf9d77':'#bcbdb1';p.fillRect(0,0,256,256);
 let seed=17;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<1900;i++){p.fillStyle=rand()>.5?'#ffffff12':'#342c2312';p.fillRect(rand()*256,rand()*256,wood?2+rand()*34:1+rand()*3,1)}
 p.strokeStyle=wood?'#896d5580':'#827f7166';p.lineWidth=1;
 for(let i=0;i<4;i++){const y=i*64;p.strokeRect(0,y,256,64);const x=i%2?70:183;p.strokeRect(x,y,256,64)}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(wood?3:2,wood?4:8);return new T.MeshStandardMaterial({map:t,roughness:.9});
}
export class Pavilion{
 constructor(lobby,actions){
  this.lobby=lobby;this.actions=actions;this.world=lobby.scene;this.keys=new Set();this.stations=[];this.walls=[];this.paths=new Map();this.pos=new T.Vector3(0,0,8);this.remotes=new Map();this.basket=new Set();
  const g=this.world;g.background=new T.Color(0xb4d4da);g.fog=new T.FogExp2(0xc3d8d5,.014);
  const wall=(x,z,w,h,d,color)=>{box(g,x,h/2,z,w,h,d,color);this.walls.push([x,z,w/2+.26,d/2+.26])};
  box(g,0,-.22,-7,150,.35,150,'#76946d');box(g,0,-.1,-6,31,.20,44,'#d4cdb9');
  box(g,0,.01,-6,5.5,.024,44,'#babeb1').material=flooring(false);
  for(const x of [-2.8,2.8])box(g,x,.034,-6,.065,.02,44,'#9c865a');
  for(let z=-27;z<17;z+=2)box(g,0,.026,z,5.46,.012,.018,'#979e95');
  for(const [name,types,slots,side,z,tone] of shops){
   const x=side*8;
   box(g,x,.02,z,9,.04,9.8,'#c3ab8d').material=flooring(true);
   // Framed course photography anchors the retail bays, with brass rails and timber columns.
   const image=new T.TextureLoader().load('./assets/course/card-'+(side<0?(z?'ocean':'royal'):(z?'mesa':'summit'))+'.webp');image.colorSpace=T.SRGBColorSpace;
   box(g,x,1.45,z-4.60,4.0,1.72,.11,'#bb9b66');
   mesh(g,new T.PlaneGeometry(3.86,1.58),new T.MeshBasicMaterial({map:image}),x,1.45,z-4.53);
   for(const k of [-1,1]){
    box(g,x+4.15*k,1.6,z+.65,.20,3.2,.24,'#927451');
    box(g,x+4.15*k,.14,z+.65,.48,.28,.48,'#9f9b88');
   }
   box(g,x,2.93,z+.84,8.9,.035,.07,'#f6d593');
   wall(x,z-4.85,9,3.4,.18,tone);wall(x+side*4.45,z,.18,3.4,9.8,tone);
   for(let n=-4;n<=4;n+=.4)box(g,x+n,2.8,z-4.71,.055,1.2,.08,'#af936d');

   box(g,x,3.23,z-4.7,8.95,.19,.19,'#695d4e');
   box(g,x,3.18,z+.65,8.95,.30,.4,tone);
   sign(g,name.toUpperCase(),x,3.08,z+.88,6.5,.64,tone);sign(g,types,x,2.47,z-4.49,5.7,.47,tone);
   const items=catalog.filter(i=>slots.includes(i.slot)&&i.price);
   const count=Math.min(items.length,8);
   for(let i=0;i<count;i++){
    const slotItems=items.filter((_,j)=>j%count===i);
    const px=x+(i%4-1.5)*1.8,pz=z-2.6+Math.floor(i/4)*3.25;
    box(g,px,.36,pz,1.35,.72,.78,'#cbb89e');box(g,px,.75,pz,1.48,.08,.9,'#f0e8d7');
    const model=display(slotItems[0]);model.position.set(px,.8,pz);g.add(model);
    sign(g,slotItems[0].name,px,.55,pz+.40,1.26,.25);
    this.stations.push({x:px,z:pz+.82,label:'Browse '+slotItems[0].name,items:slotItems,model,placard:{px,pz},shop:name});
    this.walls.push([px,pz,.84,.53]);
   }
  }
  const counter=(x,z,name,id,color)=>{
   wall(x,z,4.8,1.04,1.0,color);box(g,x,1.08,z,5,.10,1.2,'#e3d7b8');sign(g,name,x,1.65,z,4,.66,color);
   this.stations.push({x,z:z+1,label:name,id});
  };
  counter(-7,-21,'Member lockers','locker','#2e4c50');counter(7,-21,'Checkout','pay','#365e52');
  for(let j=0;j<8;j++){box(g,-11+j,1.25,-22.5,.94,2.5,.8,'#526b69');box(g,-10.69+j,1.12,-22.07,.04,.24,.035,'#ddd4b3')}
  counter(0,-26,'Course departures','depart','#25474e');
  for(const [z,left,right] of [[6,'← Long Game','Iron Works →'],[-6,'← Clothiers','Caddie Supply →'],[-17,'← Lockers','Checkout →']]){
   box(g,0,.98,z,.12,1.96,.12,'#846e50');sign(g,left+'    '+right,0,2,z+.09,3.9,.52);
   sign(g,'↑  COURSE DEPARTURES',0,1.57,z+.09,2.8,.33,'#c9bb91','#233d38');
   this.walls.push([0,z,.33,.33]);
  }
  counter(-8,9,'Driving range','range','#28494a');counter(8,9,'Member services','services','#334a54');
  this.stations.push({x:0,z:13.5,label:'Exit to the motor court',id:'exit'});
  this.fountain=fitAtrium(g,this,{box,mesh,material,sign,display,shops,catalog});
  for(const z of [8,-4,-16]){
   for(const side of [-1,1]){
    const x=side*3.85;box(g,x,.35,z,1.05,.66,.88,'#536a63');
    for(let n=0;n<11;n++){
     const a=n*2.4;const leaf=mesh(g,new T.SphereGeometry(1,8,6),material(n%2?'#476f52':'#70916a'),x+Math.cos(a)*.28,.98+(n%3)*.10,z+Math.sin(a)*.21);
     leaf.scale.set(.11,.47,.14);leaf.rotation.z=Math.cos(a)*.55;
    }
    this.walls.push([x,z,.72,.64]);
   }
  }
  batchArchitecture(g);
  g.traverse(m=>{if(m.isMesh){m.receiveShadow=true;if(m.geometry.type!=='PlaneGeometry')m.castShadow=true}});

  this.tote=new T.Group();g.add(this.tote);box(this.tote,0,0,0,.32,.34,.16,'#a77f53');
  mesh(this.tote,new T.TorusGeometry(.085,.012,8,20),material('#583f2e'),0,.18,0);
  this.tote.visible=false;
  this.cart=new T.Group();g.add(this.cart);this.cart.position.set(3,0,-25);
  const q=this.cart;box(q,0,.53,0,1.6,.33,2.5,'#37645c');box(q,0,.88,.05,1.3,.24,.7,'#d8cfad');box(q,0,1.09,.40,1.3,.50,.15,'#d8cfad');box(q,0,2,0,1.75,.12,2.4,'#e4dec8');
  this.cartWheels=[];for(const x of [-.7,.7])for(const z of [-.88,.88]){box(q,x,1.36,z,.055,1.24,.055,'#36474a');this.cartWheels.push(wheel(q,x,.32,z,.30))}
  this.bag=buildBag().bag;g.add(this.bag);this.bag.visible=false;
  this.estate=new Estate(this);this.outside=true;this.viewYaw=0;this.time=0;
  const stage=lobby.stage;
  stage.addEventListener('pointerdown',e=>{if(!this.outside&&!this.drive&&e.target.tagName==='CANVAS'){this.dragX=e.clientX;stage.setPointerCapture(e.pointerId)}});
  stage.addEventListener('pointermove',e=>{if(this.dragX==null)return;this.viewYaw-=(e.clientX-this.dragX)*.008;this.dragX=e.clientX});
  for(const event of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(event,()=>{this.dragX=null});
  window.addEventListener('blur',()=>this.keys.clear());
 }
 enterArcade(){
  this.outside=false;this.keys.clear();this.pos.set(0,0,11.4);this.viewYaw=0;this.world.add(this.lobby.local.root);this.lobby.local.root.rotation.y=Math.PI;
  document.getElementById('walkStatus').textContent='';
 }
 exitArcade(){this.keys.clear();this.outside=true;this.estate.pos.set(0,.09,-89);this.estate.mode='foot';this.actions.send({type:'walk',outside:true,x:0,z:0,yaw:0,bag:false})}
 can(x,z){return x>=-13&&x<=13&&z>=-26&&z<=14&&!this.walls.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d)}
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
   document.querySelector('.walk-controls strong').textContent=mode==='drive'?'WASD / arrows to drive':mode==='arcade'?'WASD / arrows to walk · Drag to look':'WASD / arrows to walk';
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
   const x=side*Math.cos(this.viewYaw)+forward*Math.sin(this.viewYaw),z=forward*Math.cos(this.viewYaw)-side*Math.sin(this.viewYaw);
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
  cam.position.set(T.MathUtils.clamp(root.position.x+4.4*sn,-13.3,13.3),root.position.y+2.52,Math.min(15.1,root.position.z+4.4*cs));
  cam.lookAt(root.position.x-sn,root.position.y+1.80,root.position.z-cs);
 }
}
export {display};
