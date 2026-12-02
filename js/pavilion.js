import {courseArrival} from './course-arrival.js?v=journey1';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {rider} from './course-ride.js?v=retail2';
import {hangingPolo,fitShop} from './shop-floor.js?v=retail2';
import {Estate,wheel,roadX} from './estate.js?v=journey1';
import {fitAtrium} from './atrium.js?v=retail2';
import {drawMap} from './club-map.js?v=journey1';
import {clubModel,heelSocket} from './club-model.js?v=journey1';
import {buildBag} from './golf-bag.js?v=journey1';
import {fitBag} from './pro-gear.js?v=retail2';
import {catalog,itemById,wallet} from './locker.js?v=journey1';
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
  const head=clubModel(id,item.id);head.scale.setScalar(2.5);head.position.set(0,.07,0);g.add(head);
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
  g.add(hangingPolo(item,fabric));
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
// The bag rides in the avatar's coordinate system. Follow the animated upper back
// without inheriting the FBX bone's centimeter scale or its local axis convention.
export function shoulderBag(bag,actor){
 if(!bag.getObjectByName('carryStrap')){
  const path=new T.CatmullRomCurve3([[0,.82,-.14],[-.09,1.04,-.29],[-.18,.99,-.42],[-.19,.72,-.44],[-.10,.32,-.16]].map(p=>new T.Vector3(...p)));
  const strap=new T.Mesh(new T.TubeGeometry(path,24,.027,8,false),material('#354044'));strap.name='carryStrap';bag.add(strap);
 }
 if(bag.parent!==actor.root)actor.root.add(bag);
 const spine=actor.watchHead&&actor.model?.getObjectByName(actor.watchHead.name.replace(/Head$/,'Spine2'));
 const anchor=bag.userData.anchor||(bag.userData.anchor=new T.Vector3());
 if(spine)actor.root.worldToLocal(spine.getWorldPosition(anchor));else anchor.set(0,1.36,0);
 bag.position.copy(anchor).add(new T.Vector3(-.21,-.75,-.205));
 bag.rotation.set(-.12,Math.PI,.41);bag.scale.setScalar(.90);bag.visible=true;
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
  const parquet=flooring(true);
  for(const [name,types,accept,side,z,tone] of shops){
   const x=side*10,apparel=name==='Nike'||name==='adidas';
   const floor=box(g,x,.025,z,6.6,.05,10.4,'#adb8b6');if(apparel||name==='Bag House')floor.material=parquet;
   wall(side*13.3,z,.18,3.94,10.55,tone);
   for(const edge of [-1,1])wall(x,z+edge*5.2,6.75,3.94,.16,tone);
   const items=catalog.filter(i=>i.price&&accept(i));
   fitShop(g,this,name,side,z,tone,items,{box,mesh,material,sign,display});
   const bays=Math.min(4,items.length);
   for(let j=0;j<bays;j++){
    const selection=items.filter((item,i)=>i%bays===j),shelfX=side*12.45,pz=z+(j-(bays-1)/2)*2.22;
    const station={x:shelfX-side*1.35,z:pz,label:'Inspect '+selection[0].name,items:selection,shop:name,side,centerZ:z};
    this.stations.push(station);
    box(g,shelfX,apparel?.11:.34,pz,.95,apparel?.22:.68,2.08,'#506269');
    this.walls.push([shelfX,pz,.78,1.15]);
    const cols=Math.min(apparel?2:3,selection.length),rows=Math.ceil(selection.length/cols);
    selection.forEach((item,i)=>{
     const row=Math.floor(i/cols),offset=(i%cols-(cols-1)/2)*(apparel?.98:.65),y=apparel?.33+row*.94:.75+row*.60;
     if(apparel&&i%cols===0){
      const railY=y+.83;box(g,shelfX+side*.10,railY,pz,.036,.04,2.05,'#9daaaa');
      for(const edge of [-.95,.95])box(g,shelfX+side*.38,railY,pz+edge,.58,.04,.04,'#9daaaa');
     }
     if(apparel&&item.slot!=='shirt')box(g,shelfX,y-.035,pz+offset,.63,.055,.74,'#b9c9c8');
     if(!apparel&&i%cols===0)box(g,shelfX,y-.05,pz,1.17,.085,2.1,'#b9c9c8');
     if(item.slot==='shirt'){box(g,shelfX+side*.085,y+(apparel?.77:.55),pz+offset,.03,.17,.03,'#8b8272');box(g,shelfX+side*.085,y+(apparel?.72:.62),pz+offset,.15,.03,.29,'#8b8272')}
     const m=display(item);m.position.set(shelfX,y,pz+offset);m.rotation.y=-side*Math.PI/2;
     m.scale.setScalar(apparel?1.02:rows>1?.73:.89);g.add(m);
     const bounds=new T.Box3().setFromObject(m),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
     // A hanging price ticket is also a click target for small items such as balls.
     const ticket=sign(g,String(item.price)+' CR',shelfX-side*(apparel?.14:.61),y-(apparel?.016:.085),pz+offset,.46,.135,'#253e43','#e7f0df');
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

  this.purchase=new T.Group();this.purchase.visible=false;
  this.cart=new T.Group();g.add(this.cart);this.cart.position.set(3,0,-25);
  const q=this.cart;box(q,0,.53,0,1.6,.33,2.5,'#37645c');box(q,0,.88,.05,1.3,.24,.7,'#d8cfad');box(q,0,1.09,-.25,1.3,.50,.15,'#d8cfad');box(q,0,2,0,1.75,.12,2.4,'#e4dec8');
  box(q,0,.70,.92,1.52,.33,.68,'#486f67');box(q,0,.51,1.30,1.57,.14,.14,'#394448');
  for(const side of [-1,1])box(q,side*.53,.74,1.27,.32,.095,.025,'#f1ead3');
  const steering=mesh(q,new T.TorusGeometry(.174,.019,8,28),material('#323b3c'),-.39,1.12,.64);steering.rotation.x=-.66;
  box(q,-.39,.99,.71,.046,.33,.05,'#434e50').rotation.x=-.43;
  this.cartWheels=[];for(const x of [-.7,.7])for(const z of [-.88,.88]){box(q,x,1.36,z,.055,1.24,.055,'#36474a');this.cartWheels.push(wheel(q,x,.32,z,.30))}
  this.bag=buildBag().bag;g.add(this.bag);this.bag.visible=false;
  this.estate=new Estate(this);this.estate.scene.add(this.cart);this.cart.visible=false;this.lookPitch=.12;this.turnRate=0;this.pitchRate=0;this.velocity=new T.Vector2();this.outside=true;this.viewYaw=-2.88;this.time=0;this.ray=new T.Raycaster();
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
 motion(dt,active){
  const direction=(pos,neg)=>active?(Number(this.keys.has(pos))-Number(this.keys.has(neg))):0;
  this.turnRate=T.MathUtils.damp(this.turnRate,direction('ArrowLeft','ArrowRight')*1.95,9,dt);
  this.pitchRate=T.MathUtils.damp(this.pitchRate,direction('ArrowDown','ArrowUp')*.78,9,dt);
  this.viewYaw+=this.turnRate*dt;this.lookPitch=T.MathUtils.clamp(this.lookPitch+this.pitchRate*dt,-.18,.65);
  const side=direction('KeyD','KeyA'),forward=direction('KeyS','KeyW'),norm=Math.max(1,Math.hypot(side,forward));
  const sn=Math.sin(this.viewYaw),cs=Math.cos(this.viewYaw);
  this.velocity.x=T.MathUtils.damp(this.velocity.x,(side*cs+forward*sn)/norm,12,dt);
  this.velocity.y=T.MathUtils.damp(this.velocity.y,(forward*cs-side*sn)/norm,12,dt);
  if(!active||this.velocity.lengthSq()<.0001)this.velocity.set(0,0);
  return {x:this.velocity.x,z:this.velocity.y};
 }
 face(root,x,z,dt){
  const delta=Math.atan2(x,z)-root.rotation.y;
  root.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-14*dt));
 }
 can(x,z){return x>=-13&&x<=13&&z>=-26&&z<=38&&!this.walls.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d)}
 nearest(){let best=null,d=2.05;for(const s of this.stations){const n=Math.hypot(s.x-this.pos.x,s.z-this.pos.z);if(n<d){best=s;d=n}}return best}
 carry(){this.hasBag=true;fitBag(this.bag,itemById(wallet().equipped.bag));shoulderBag(this.bag,this.lobby.local)}
 depart(course,done){
  if(this.drive)return;
  this.keys.clear();this.velocity.set(0,0);this.outside=true;this.purchase.visible=false;
  const actors=this.actions.group().filter(a=>a?.model),parts=[],owned=[];
  const parked=this.estate.car.position,lane=parked.x>=roadX(parked.z)?-3.8:3.8;
  this.cart.position.set(roadX(-79)+lane,.07,-79);this.cart.rotation.y=0;this.cart.visible=true;
  const seats=actors.length+(actors.length?1:0),rows=Math.ceil(seats/2);
  for(let row=1;row<rows;row++){
   const z=-row*.91;parts.push(box(this.cart,0,.73,z,1.40,.22,.67,'#d8cfad'),box(this.cart,0,.98,z-.32,1.40,.42,.13,'#d8cfad'),box(this.cart,0,.50,z-.37,1.56,.20,.96,'#37645c'));
  }
  const aboard=(actor,index,caddie)=>{
   const r=rider(actor,!caddie,owned,caddie);this.cart.add(r.seat);
   r.seat.position.set(index%2?.39:-.39,.84,.16-Math.floor(index/2)*.91);r.pose(1,0);parts.push(r.seat);
  };
  if(actors.length)aboard(actors[0],0,true);
  actors.forEach((actor,i)=>{
   aboard(actor,i+1,false);
   const entry=[...this.lobby.actors].find(([,a])=>a===actor);
   const bag=actor===this.lobby.local?this.bag:this.lobby.bags.get(entry?.[0]);
   if(bag){this.cart.add(bag);bag.position.set((i-(actors.length-1)/2)*.38,.43,-rows*.91-.24);bag.rotation.set(.09,0,0);bag.scale.setScalar(.87);bag.visible=true}
  });
  parts.push(box(this.cart,0,.4,-rows*.91-.23,1.58,.09,.53,'#374344'));
  this.drive={t:0,course,done,parts,owned,lane};this.lobby.local.root.visible=false;
  document.getElementById('walkStatus').textContent='Your caddie is in the parking lot. Your bags are loaded for the ride to the course.';
  document.querySelector('.pavilion-heading h2').textContent='Motor court';
  document.querySelector('.pavilion-heading span').textContent='Course departure';
  document.querySelector('.walk-controls strong').textContent='Riding with your caddie';
  document.getElementById('walkInventory').textContent='';
  document.getElementById('walkUse').hidden=true;
 }
 travel(dt){
  const d=this.drive,cam=this.lobby.camera,c=this.cart;d.t+=dt;
  const departureEnd=8,arrivalEnd=17;
  if(d.t>=departureEnd&&!d.arrival&&!d.skip){
   const world=this.actions.prepareCourse(d.course);
   d.arrival=courseArrival(world);d.scene=world.scene;
   d.scene.add(c);cam.far=1100;cam.updateProjectionMatrix();
   c.position.copy(d.arrival(0));
   document.querySelector('.pavilion-heading h2').textContent=world.hole.name;
   document.querySelector('.pavilion-heading span').textContent='Arriving at the first tee';
   document.getElementById('walkStatus').textContent='Follow the access lane to the first tee.';
  }
  const previous=c.position.clone();
  if(d.arrival){
   const progress=T.MathUtils.clamp((d.t-departureEnd)/(arrivalEnd-departureEnd-.8),0,1);
   const eased=progress*(2-progress);
   c.position.copy(d.arrival(eased));const ahead=d.arrival(Math.min(1,eased+.015)).sub(d.arrival(Math.max(0,eased-.015)));
   c.rotation.y=Math.atan2(ahead.x,ahead.z);
   cam.position.copy(c.position).add(new T.Vector3(4.6-progress*2,2.65,6.1));
   cam.lookAt(c.position.x, c.position.y+1.1,c.position.z-2.2);
   drawMap(this);
  }else{
   const progress=T.MathUtils.clamp((d.t-.85)/(departureEnd-.85),0,1);
   const z=-79+86*progress*progress;
   c.position.set(roadX(z)+d.lane,.07,z);
   c.rotation.y=Math.atan2(roadX(z+.5)-roadX(z-.5),1);
   cam.position.copy(c.position).add(new T.Vector3(d.lane>0?-4.4:4.4,2.55,4.5-5*progress));
   cam.lookAt(c.position.x,1.12,z-.6);
   this.estate.sky.position.copy(cam.position);drawMap(this);
  }
  this.cartWheels.forEach(w=>w.rotation.x+=c.position.distanceTo(previous)/.30);
  const shade=document.getElementById('departureFade');
  const fade=Math.max(0,1-Math.abs(d.t-departureEnd)/.64);
  shade.style.opacity=String(fade);
  document.getElementById('skipDeparture').hidden=false;
  if(d.t<arrivalEnd&&!d.skip)return;
  shade.style.opacity='0';cam.far=180;cam.updateProjectionMatrix();this.estate.scene.add(c);
  for(const o of d.parts){o.removeFromParent();o.traverse(m=>{if(m.isSkinnedMesh)m.skeleton.dispose()})}
  d.owned.forEach(m=>m.dispose());for(const bag of [this.bag,...this.lobby.bags.values()]){this.world.add(bag);bag.visible=false}
  c.visible=false;this.drive=null;this.outside=false;this.lastMode=null;this.lobby.local.root.visible=true;
  document.getElementById('skipDeparture').hidden=true;document.getElementById('walkStatus').textContent='';d.done();
 }
 holdPurchase(actor){
  const id=[...this.basket].at(-1);
  if(this.purchase.userData.item!==id){
   this.purchase.clear();this.purchase.userData.item=id;
   const item=itemById(id);
   if(item){
    const product=display(item),bounds=new T.Box3().setFromObject(product);
    const size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
    const long=['driver','wood','hybrid','irons','wedge','putter'].includes(item.slot);
    const scale=(long?1.13:item.slot==='bag'?.88:.42)/Math.max(size.x,size.y,size.z);
    product.scale.setScalar(scale);
    product.position.set(-(long?.39:center.x)*scale,-(long?bounds.max.y:bounds.min.y+size.y*.79)*scale,-center.z*scale);
    this.purchase.add(product);
   }
  }
  const hand=actor.palm?.socket;
  if(this.purchase.parent!==actor.root)actor.root.add(this.purchase);
  this.purchase.visible=!!id&&!!hand;
  if(this.purchase.visible){
   actor.root.worldToLocal(hand.getWorldPosition(this.purchase.position));
   this.purchase.position.x+=.025;this.purchase.position.z+=.045;
   this.purchase.rotation.set(.19,0,-.16);
  }
 }
 tick(dt,active){
  const actor=this.lobby.local,root=actor.root,cam=this.lobby.camera;
  if(this.drive){this.travel(dt);return}
  this.time+=dt;if(this.outside)this.estate.tick(dt,active);else this.fountain(this.time);
  const mode=this.outside?(this.estate.driving?'drive':this.estate.pos.z<-68?'arrival':'home'):'arcade';
  if(this.lastMode!==mode){
   this.lastMode=mode;const headings={drive:['Clubhouse drive','W / S accelerate & reverse · A / D steer · Space brake'],home:['Your residence','Greet your dog or walk out to your driveway'],arrival:['Motor court','Park by the veranda and walk to the entrance'],arcade:['The Galleria','Club shops & course departures']};
   const [title,help]=headings[mode];document.querySelector('.pavilion-heading h2').textContent=title;document.querySelector('.pavilion-heading span').textContent=help;
   document.querySelector('.walk-controls strong').textContent=mode==='drive'?'WASD / arrows to drive':mode==='arcade'?'WASD walk · Arrows look · Click merchandise':'WASD walk · Arrows look';
  }
  if(!this.lastMap||this.time-this.lastMap>.08){drawMap(this);this.lastMap=this.time}
  document.getElementById('skipDeparture').hidden=!this.drive;
  if(this.outside){document.getElementById('walkInventory').textContent=this.estate.driving?Math.round(Math.abs(this.estate.speed)*2.237)+' MPH · Clubhouse ↑':'';return}
  {
   const {x,z}=this.motion(dt,active),speed=dt*4.5;
   if(this.can(this.pos.x+x*speed,this.pos.z))this.pos.x+=x*speed;
   if(this.can(this.pos.x,this.pos.z+z*speed))this.pos.z+=z*speed;
   const moving=!!((x||z)&&speed);if(moving)this.face(root,x,z,dt);const clip=moving?'walk':'idle';actor.animate(clip,actor.actions.has(clip)&&!actor.actions.get(clip).isRunning());root.position.copy(this.pos);
   const s=this.nearest();this.actions.hint(s,this.hasBag,this.basket.size);
   this.sync=(this.sync||0)+dt;if(this.sync>.09){this.sync=0;this.actions.send({type:'walk',x:this.pos.x,z:this.pos.z,yaw:root.rotation.y,moving,bag:!!this.hasBag})}
  }
  actor.club.visible=false;actor.update(dt);if(this.hasBag)shoulderBag(this.bag,actor);
  this.holdPurchase(actor);
  if(actor.actions.get(actor.mode)?.time>.18)this.readyModel=actor.model;
  root.visible=!this.drive&&!!actor.model&&this.readyModel===actor.model;
  const sn=Math.sin(this.viewYaw),cs=Math.cos(this.viewYaw);
  let back=4.4;
  if(!this.drive){for(let d=.2;d<=4.4;d+=.16){
   const px=root.position.x+sn*d,pz=root.position.z+cs*d;
   if(!this.can(px,pz)){back=Math.max(.15,d-.18);break}
  }}
  this.cameraBack=Math.min(back,T.MathUtils.damp(this.cameraBack??back,back,8,dt));back=this.cameraBack;
  cam.position.set(root.position.x+back*sn,root.position.y+1.85+back*Math.sin(this.lookPitch),root.position.z+back*cs);
  cam.lookAt(root.position.x-sn,root.position.y+1.65-Math.sin(this.lookPitch)*.8,root.position.z-cs);
 }
}
export {display};
