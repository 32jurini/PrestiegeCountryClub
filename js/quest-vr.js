import * as T from 'three';
import {VRPanel} from './vr-panel.js?v=quest1';
import {buildBag,setBagDriver} from './golf-bag.js?v=journey1';
import {clubModel,heelSocket} from './club-model.js?v=journey1';
import {fitBag} from './pro-gear.js?v=village1';
import {wallet,itemById} from './locker.js?v=north1';
import {display} from './pavilion.js?v=clubs1';

const $=id=>document.getElementById(id);
const clamp=T.MathUtils.clamp;
const UP=new T.Vector3(0,1,0);
const temp=new T.Vector3();
const direction=new T.Vector3();
const rotation=new T.Quaternion();

// A swept test prevents fast club heads from skipping the ball between XR frames.
export function clubContact(previous,current,ball,radius) {
 const travel=current.clone().sub(previous),length=travel.lengthSq();
 if(length<1e-8)return null;
 const t=clamp(ball.clone().sub(previous).dot(travel)/length,0,1);
 const contact=previous.clone().addScaledVector(travel,t);
 return contact.distanceToSquared(ball)<=radius*radius?{t,travel}:null;
}

function label(text,width=.32) {
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;
 const c=canvas.getContext('2d');c.fillStyle='#173d48';c.fillRect(0,0,512,128);
 c.fillStyle='#f0fff9';c.font='600 43px sans-serif';c.textAlign='center';c.fillText(text,256,83,488);
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
 const sprite=new T.Sprite(new T.SpriteMaterial({map:texture,depthTest:false}));
 sprite.scale.set(width,width/4,1);sprite.renderOrder=20;return sprite;
}

export function questVR({renderer,game,lobby,getPage,start,showPage,openFriends,walkingActive,room}) {
 const walk=lobby.walk;
 const rig=new T.Group();rig.name='Quest player';
 const panel=new VRPanel();rig.add(panel.mesh);panel.mesh.position.set(0,1.4,-1.55);
 const button=document.createElement('button');button.id='enterVR';button.textContent='Enter VR';document.body.append(button);
 const bagData=buildBag(),bag=bagData.bag;bag.visible=false;
 const bagLabel=label('Reach for a club',.48);bagLabel.position.set(0,1.52,0);bag.add(bagLabel);
 const handle=new T.Mesh(new T.TorusGeometry(.09,.018,8,16),new T.MeshStandardMaterial({color:0x98c5bc}));
 handle.position.set(0,.75,.21);bag.add(handle);
 const bagTargets=bagData.heads.map(head=>({id:head.userData.club,head}));
 const labels={driver:'Driver',wood:'3 wood',hybrid:'4 hybrid',pitching:'PW',approach:'AW',wedge:'SW',lob:'LW',putter:'Putter'};
 const carried=new T.Group();carried.name='VR shopping item';
 const hands=[];
 const raycaster=new T.Raycaster();
 let currentScene=null,worldKey='',base=new T.Vector3(),yaw=0,headYaw=0;
 let initialized=false,active=false,busy=false,selected=null,holdingBag=null;
 let previousHead=null,armed=false,maxBack=0,shotKey='',lastPanel=0;
 let menuRoot=null,lastMenuRoot=null,lastPose=null,snapReady=true;
 let eyeHeight=1.65,settings,turn='right';
 const club=new T.Group();club.name='Tracked golf club';
 const clubTip=new T.Object3D();club.add(clubTip);
 const haptic=hand=>hand?.source?.gamepad?.hapticActuators?.[0]?.pulse(.35,35)?.catch(()=>{});
 const playing=()=>getPage()==='playing';
 const canSwing=()=>playing()&&game.started&&!game.placing&&!game.swinging&&!game.charging&&!game.modal&&!game.bagPhase&&!game.spectating&&!game.ride&&!game.waterWait&&!panel.mesh.visible&&!menuRoot;
 function cameraWorld() {return renderer.xr.getCamera()}
 function modalRoot(){
  return document.activeElement?.closest('dialog[open]')||[...document.querySelectorAll('dialog[open]')].at(-1)||
   (!$('accountGate').classList.contains('hidden')?$('accountGate'):null)||
   (!$('onlinePanel').classList.contains('hidden')?$('onlinePanel'):null)||
   (playing()&&!$('roundModal').classList.contains('hidden')?$('roundModal'):null)||
   (playing()&&!$('tutorialOverlay').classList.contains('hidden')?$('tutorialOverlay'):null)||
   (!['home','playing'].includes(getPage())?document.querySelector('.page.active'):null);
 }
 function placePanel(){
  const local=lastPose?.position||{x:0,y:eyeHeight,z:0};
  const q=lastPose?.orientation||{x:0,y:0,z:0,w:1};
  direction.set(0,0,-1).applyQuaternion(rotation.set(q.x,q.y,q.z,q.w));
  direction.y=0;direction.normalize();
  panel.mesh.position.set(local.x,Math.max(.9,local.y-.18),local.z).addScaledVector(direction,1.55);
  panel.mesh.rotation.set(0,Math.atan2(-direction.x,-direction.z),0);
  panel.show();
 }
 function toggleMenu(){
  if(panel.mesh.visible&&!menuRoot){panel.hide();return}
  placePanel();
 }
 function hidePanel(){
  if(menuRoot){
   if(menuRoot instanceof HTMLDialogElement)menuRoot.close();
   else if(menuRoot.id==='onlinePanel')$('onlineClose').click();
   else if(menuRoot.id==='tutorialOverlay')$('coachSkip').click();
   else if(menuRoot.id==='roundModal')return;
   else if(menuRoot.id==='accountGate')return;
   else showPage('home');
  }
  panel.hide();menuRoot=null;lastMenuRoot=null;
 }
 function setClub(id,hand){
  if(!canSwing()||!hand)return;
  game.chooseClub(id);
  selected={id,hand};previousHead=null;armed=false;maxBack=0;
  club.traverse(mesh=>{
   if(mesh.userData.vrOwned){mesh.geometry.dispose();mesh.material.dispose()}
  });
  club.clear();club.add(clubTip);
  const length=id==='putter'?.83:['driver','wood','hybrid'].includes(id)?1.03:.91;
  const material=new T.MeshStandardMaterial({color:id==='driver'?0x25333b:0xb6c8cc,metalness:.6,roughness:.3});
  const shaft=new T.Mesh(new T.CylinderGeometry(.005,.004,length,12),material);
  shaft.userData.vrOwned=true;shaft.rotation.x=Math.PI/2;shaft.position.z=-length/2;club.add(shaft);
  const grip=new T.Mesh(new T.CylinderGeometry(.013,.014,.23,12),new T.MeshStandardMaterial({color:0x20383d,roughness:.85}));
  grip.userData.vrOwned=true;grip.rotation.x=Math.PI/2;grip.position.z=-.07;club.add(grip);
  const head=clubModel(id,id==='driver'?game.golfer.driverModel:undefined);
  head.rotation.x=Math.PI/2;
  const socket=heelSocket(id).applyQuaternion(head.quaternion);
  head.position.set(-socket.x,-socket.y,-length-socket.z);
  club.add(head);clubTip.position.set(0,0,-length);
  hand.grip.add(club);club.visible=true;
  for(const target of bagTargets)target.head.visible=target.head.userData.shaft.visible=target.id!==id;
  haptic(hand);panel.hide();
 }
 function returnClub(){
  if(!selected)return;
  selected=null;previousHead=null;armed=false;club.removeFromParent();
  game.clearMotionPose();
  for(const target of bagTargets)target.head.visible=target.head.userData.shaft.visible=true;
 }
 function bagNear(hand){
  const handPoint=hand.grip.getWorldPosition(new T.Vector3());
  let best=null,distance=.19;
  for(const target of bagTargets){
   if(!target.head.visible)continue;
   const d=handPoint.distanceTo(target.head.getWorldPosition(temp));
   if(d<distance){distance=d;best=target}
  }
  return best;
 }
 function shopTarget(hand,nearOnly=false){
  if(getPage()!=='home'||!walk.outside||walk.estate.driving)return null;
  const handPoint=hand.grip.getWorldPosition(new T.Vector3());
  const site=walk.estate.village.buildingAt(walk.estate.pos.x,walk.estate.pos.z);
  if(!site||walk.estate.village.closed)return null;
  const targets=walk.estate.village.targets.filter(o=>o.userData.station.site===site);
  if(nearOnly){
   return targets.find(o=>new T.Box3().setFromObject(o).distanceToPoint(handPoint)<.18)?.userData;
  }
  pointRay(hand);
  return raycaster.intersectObjects(targets,false)[0]?.object.userData;
 }
 function pointRay(hand){
  raycaster.ray.origin.copy(hand.ray.getWorldPosition(temp));
  raycaster.ray.direction.set(0,0,-1).applyQuaternion(hand.ray.getWorldQuaternion(rotation));
  raycaster.far=4;
 }
 function select(hand){
  if(!active||!hand.tracked)return;
  if(panel.mesh.visible){
   pointRay(hand);
   const hit=raycaster.intersectObject(panel.mesh,false)[0];
   if(hit){panel.activate(hit.uv);haptic(hand)}
   return;
  }
  if(getPage()==='home'&&walk.estate.driving||playing()&&game.ride)return;
  if(selected?.hand===hand)return;
  const target=shopTarget(hand);
  if(target){walk.inspect(target.station,target.index);placePanel();return}
  if(getPage()==='home'&&!$('walkUse').hidden){$('walkUse').click();return}
  toggleMenu();
 }
 function grab(hand){
  if(!active||!hand.tracked||panel.mesh.visible)return;
  if(playing()&&!game.spectating&&!game.ride){
   const target=bagNear(hand);
   if(target){returnClub();setClub(target.id,hand);return}
  }
  const handlePoint=handle.getWorldPosition(new T.Vector3());
  if(bag.visible&&hand.grip.getWorldPosition(temp).distanceTo(handlePoint)<.25){
   holdingBag=hand;hand.grip.attach(bag);
   if(getPage()==='home'&&!walk.hasBag)walk.carry();
   haptic(hand);return;
  }
  const target=shopTarget(hand,true);
  if(target){
   const item=target.station.items[target.index];
   if(wallet().owned.includes(item.id)){walk.inspect(target.station,target.index);return}
   walk.basket.add(item.id);carried.userData.hand=hand;
   carried.clear();
   const product=display(item),bounds=new T.Box3().setFromObject(product),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
   const scale=.35/Math.max(size.x,size.y,size.z);
   product.scale.setScalar(scale);product.position.copy(center.multiplyScalar(-scale));
   carried.add(product);carried.position.set(0,0,-.20);hand.grip.add(carried);haptic(hand);
  }
 }
 function release(hand){
  if(selected?.hand===hand)returnClub();
  if(holdingBag===hand){
   holdingBag=null;currentScene.attach(bag);
   const point=hand.grip.getWorldPosition(new T.Vector3());
   bag.position.set(point.x,ground(point.x,point.z),point.z);
   bag.rotation.set(0,yaw,0);
  }
  if(carried.userData.hand===hand){carried.userData.hand=null;carried.removeFromParent()}
 }
 function ground(x,z){
  if(playing())return game.world.ground(x,z);
  return base.y;
 }
 for(let index=0;index<2;index++){
  const ray=renderer.xr.getController(index),grip=renderer.xr.getControllerGrip(index);
  const hand={ray,grip,source:null,previous:[],tracked:false,events:[]};
  const palm=new T.Mesh(new T.SphereGeometry(.043,12,8),new T.MeshStandardMaterial({color:0xd7e6e4,roughness:.8}));
  palm.scale.set(.8,.65,1.35);grip.add(palm);
  const beam=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3(0,0,-1)]),new T.LineBasicMaterial({color:0x8ee9dc}));
  beam.scale.z=2.5;ray.add(beam);hand.beam=beam;
  ray.addEventListener('connected',event=>{hand.source=event.data;hand.previous=[]});
  ray.addEventListener('disconnected',()=>{release(hand);hand.events=[];hand.source=null;hand.tracked=false});
  ray.addEventListener('selectstart',()=>hand.events.push('select'));
  ray.addEventListener('squeezestart',()=>hand.events.push('grab'));
  ray.addEventListener('squeezeend',()=>hand.events.push('release'));
  rig.add(ray,grip);hands.push(hand);
 }
 function anchor(){
  if(getPage()==='home'){
   if(walk.drive){
    base.copy(walk.cart.position);base.y+=1.3-eyeHeight;yaw=walk.cart.rotation.y;
   }else if(walk.estate.driving){
    const car=walk.estate.car;
    base.copy(car.position).add(new T.Vector3(-.38,1.2-eyeHeight,.15).applyQuaternion(car.quaternion));yaw=walk.estate.yaw;
   }else base.copy(walk.outside?walk.estate.pos:walk.pos);
   return;
  }
  if(!playing()){
   base.copy(game.golfer.root.position);base.z+=2;
   yaw=0;return;
  }
  if(game.ride){
   const c=game.ride.cart;
   // CourseRide uses a root group for the cart.
   const root=c.root||c.group||c.g||c;
   if(root.position){base.copy(root.position);base.y+=1.35-eyeHeight;yaw=root.rotation.y}
   return;
  }
  const key=game.swinging?shotKey:game.course+':'+game.index+':'+game.shots+':'+Number(game.spectating);
  if(key!==shotKey){
   shotKey=key;previousHead=null;armed=false;maxBack=0;
   if(!game.spectating){
    const line=game.shotDirection();
    base.copy(game.position).add(new T.Vector3(line.z,0,-line.x).multiplyScalar(turn==='right'?.62:-.62)).addScaledVector(line,-.16);
    base.y=game.world.ground(base.x,base.z);
    yaw=Math.atan2(-line.x,-line.z);
   }else{
    base.copy(game.position).add(new T.Vector3(2,0,3));base.y=game.world.ground(base.x,base.z);
   }
   placeBag();
  }
  // Stay at the ball through impact. Move to its resting place after the flight.
  const rest=game.position;
  if(!game.swinging&&!game.modal&&!game.spectating&&base.distanceToSquared(rest)>8){
   shotKey='';returnClub();
  }
 }
 function placeBag(){
  if(holdingBag||!currentScene)return;
  currentScene.add(bag);
  const side=turn==='right'?1:-1;
  bag.position.copy(base).add(new T.Vector3(side*.70,0,.40).applyAxisAngle(UP,yaw));
  bag.rotation.set(0,yaw,0);
  bag.visible=true;
 }
 function sceneKey(){return getPage()==='home'?(walk.outside?'outside':'club:'+walk.venue.id):getPage()+':'+game.course+':'+game.index}
 function updateBag(){
  bagData.carried=!!holdingBag;
  const state=wallet();
  if(bag.userData.equipped!==state.equipped.bag){fitBag(bag,itemById(state.equipped.bag));bag.userData.equipped=state.equipped.bag}
  setBagDriver(bag,state.equipped.driver);
  const nearLocker=getPage()==='home'&&!walk.outside&&!walk.hasBag;
  if(nearLocker){
   const locker=walk.stations.find(s=>s.id==='locker');
   currentScene.add(bag);bag.position.set(locker.x+.9,0,locker.z+.1);bag.rotation.set(0,0,0);bag.visible=true;
  }else if(!holdingBag){
   bag.visible=playing()?!game.spectating&&!game.ride:!!walk.hasBag&&!walk.drive&&!walk.estate.driving;
   if(!playing()&&bag.visible){
    bag.position.copy(base).add(new T.Vector3(-.5,0,.48).applyAxisAngle(UP,yaw));bag.rotation.y=yaw;
   }
  }
  if(bag.visible&&!selected){
   const hand=hands.find(h=>h.source?.handedness===turn&&h.tracked);
   const target=hand&&bagNear(hand);
   const text=target?(labels[target.id]||target.id.replace('iron','')+' iron'):'Reach for a club';
   if(bagLabel.userData.text!==text){
    const next=label(text,.48);bagLabel.material.map.dispose();bagLabel.material.dispose();bagLabel.material=next.material;bagLabel.userData.text=text;
   }
   for(const entry of bagTargets){
    const lift=entry===target?.06:0;
    entry.head.position.y=T.MathUtils.damp(entry.head.position.y,entry.head.userData.restY+lift,18,.016);
    entry.head.userData.shaft.position.y=entry.head.userData.shaftY+entry.head.position.y-entry.head.userData.restY;
   }
  }
 }
 function stroke(dt){
  if(!selected||!selected.hand.tracked||!canSwing()){previousHead=null;armed=false;return}
  const point=clubTip.getWorldPosition(new T.Vector3());
  if(!previousHead){previousHead=point;return}
  const line=game.shotDirection(),distance=point.distanceTo(game.position);
  if(distance>.22)armed=true;
  const back=Math.max(0,-point.clone().sub(game.position).dot(line));
  maxBack=Math.max(maxBack,back);
  game.showMotionPose({back:clamp(maxBack/.9,0,1),through:maxBack>.1?clamp(1-back/maxBack,0,1):0,power:0});
  const contact=armed&&clubContact(previousHead,point,game.position,game.club==='putter'?.085:.12);
  if(contact){
   const velocity=point.clone().sub(previousHead).divideScalar(Math.max(dt,.001));
   const forward=velocity.dot(line);
   if(forward>(game.club==='putter'?.08:.35)&&velocity.length()<25){
    const full=game.club==='putter'?2:game.shotName()==='chip'?5.5:8;
    const power=clamp(forward/full,.02,1);
    const horizontal=velocity.clone().setY(0).normalize();
    const pin=game.world.holePosition.clone().sub(game.position);
    const aim=T.MathUtils.radToDeg(Math.atan2(horizontal.x,-horizontal.z)-Math.atan2(pin.x,-pin.z));
    const wrapped=T.MathUtils.euclideanModulo(aim+180,360)-180;
    const shape=game.shotShape;
    if(Math.abs(wrapped)<65)game.aim=wrapped;
    game.playMotionShot({power,shape});
    haptic(selected.hand);armed=false;maxBack=0;
   }
  }
  previousHead=point;
 }
 function menuDescription(){
  menuRoot=modalRoot();
  if(menuRoot!==lastMenuRoot){
   panel.editing=null;panel.choosing=null;
   lastMenuRoot=menuRoot;
   if(menuRoot)placePanel();
  }
  const root=menuRoot;
  if(root){
   const title=root.querySelector('h1,h2,h3')?.textContent||root.getAttribute('aria-label')||'Prestiege';
   const description=[...root.querySelectorAll('p,output,[role="status"]')].filter(el=>!el.closest('.hidden,[hidden]')).map(el=>el.textContent).join(' ');
   return {title,text:description.slice(0,220),root,close:hidePanel};
  }
  const actions=[];
  if(getPage()==='home'&&!$('walkUse').hidden)actions.push({label:$('walkUse').textContent.replace(/^E\s+/,'').replace(/^×\s+/,''),run:()=>$('walkUse').click()});
  if(game.ride||walk.drive)actions.push({label:'Skip ride',run:()=>(game.ride?$('skipTransfer'):$('skipDeparture')).click()});
  if(playing()&&game.started&&!game.swinging&&!game.spectating&&!game.ride)actions.push({
   label:'Step back to the ball',run:()=>{shotKey='';anchor();placeBag();panel.hide()}
  });
  if(getPage()==='home')actions.push({label:'Phone · Map, messages and wallet',run:()=>$('openClubPhone').click()});
  actions.push(
   {label:'Play golf · Course list',run:()=>showPage('courses')},
   {label:'Driving range',run:()=>{panel.hide();start('range',false)}},
   {label:'Friends and lobby',run:openFriends},
   {label:'Locker · Equip your gear',run:()=>showPage('locker')},
   {label:'My Player',run:()=>showPage('golfer')},
   {label:$('soundBtn').textContent,run:()=>$('soundBtn').click()},
   {label:'Account · Sign in',run:()=>$('accountBtn').click()},
   {label:'Return home',run:()=>{panel.hide();showPage('home')}},
   {label:'Bag on '+(turn==='right'?'right':'left'),run:()=>{turn=turn==='right'?'left':'right';shotKey='';anchor();placeBag()}},
   {label:'Exit VR',run:()=>renderer.xr.getSession()?.end()}
  );
  const title=playing()?$('holeLabel').textContent:'Prestiege Country Club';
  const text=playing()?$('clubLabel').textContent+' · '+$('distanceLabel').textContent+' · '+$('banner').textContent:
   ($('walkStatus').textContent||'Left stick moves · Right stick turns · Grip picks up nearby items');
  return {title,text,actions,close:hidePanel};
 }
 function beginFrame(dt,frame){
  if(!active)return;
  const session=renderer.xr.getSession();
  if(!session||session.visibilityState==='hidden'){hands.forEach(release);return}
  const pose=frame?.getViewerPose(renderer.xr.getReferenceSpace());
  if(pose){lastPose=pose.transform;eyeHeight=pose.transform.position.y||eyeHeight}
  const q=pose?.transform.orientation;
  if(q){
   direction.set(0,0,-1).applyQuaternion(rotation.set(q.x,q.y,q.z,q.w)).applyAxisAngle(UP,yaw);
   headYaw=Math.atan2(-direction.x,-direction.z);
  }
  for(const hand of hands){
   hand.tracked=!!hand.source?.gripSpace&&!!frame?.getPose(hand.source.gripSpace,renderer.xr.getReferenceSpace());
   const pad=hand.source?.gamepad;
   if(!pad)continue;
   const held=pad.buttons.map(b=>b.pressed);
   if(held[4]&&!hand.previous[4])toggleMenu();
   hand.previous=held;
  }
  const left=hands.find(h=>h.source?.handedness==='left')?.source?.gamepad;
  const right=hands.find(h=>h.source?.handedness==='right')?.source?.gamepad;
  const stick=pad=>({x:pad?.axes[2]||0,y:pad?.axes[3]||0});
  const l=stick(left),r=stick(right);
  if(Math.abs(r.x)<.3)snapReady=true;
  if(Math.abs(r.x)>.7&&snapReady&&!walk.estate.driving&&!game.ride){
   yaw-=Math.sign(r.x)*Math.PI/6;snapReady=false;previousHead=null;
  }
  if(getPage()==='home'){
   walk.viewYaw=headYaw;walk.controller={
    lx:panel.mesh.visible?0:l.x,ly:panel.mesh.visible?0:l.y,rx:0,ry:0,sprint:false,
    throttle:panel.mesh.visible?0:(right?.buttons[0]?.value||0)-(left?.buttons[0]?.value||0),
    brake:panel.mesh.visible
   };
  }else if(game.ride)game.controllerCart={left:!panel.mesh.visible&&l.x<-.3,right:!panel.mesh.visible&&l.x>.3,boost:!panel.mesh.visible&&!!right?.buttons[0]?.pressed};
  else if(playing()&&canSwing()&&!selected){
   const move=new T.Vector3(l.x,0,l.y);
   if(move.length()>.18){
    move.applyAxisAngle(UP,headYaw).multiplyScalar(dt*1.6);
    const next=base.clone().add(move);
    if(next.distanceTo(game.position)<12){base.copy(next);base.y=game.world.ground(base.x,base.z)}
   }
  }
 }
 function render(world,camera,dt,frame){
  if(!active){renderer.render(world,camera);return}
  currentScene=world;
  const key=sceneKey();
  if(key!==worldKey||rig.parent!==world){
   worldKey=key;returnClub();holdingBag=null;carried.removeFromParent();
   world.add(rig,bag);shotKey='';initialized=false;
  }
  anchor();
  if(!initialized){initialized=true;placeBag()}
  rig.position.copy(base);rig.rotation.set(0,yaw,0);
  if(camera.parent!==rig)rig.add(camera);camera.position.set(0,0,0);camera.quaternion.identity();
  camera.near=.025;camera.far=1100;camera.updateProjectionMatrix();
  rig.updateMatrixWorld(true);
  // Update tracked groups before using their transforms for contact or menu rays.
  renderer.xr.updateCamera(camera);
  game.golfer.root.visible=getPage()==='golfer';
  walk.bag.visible=walk.purchase.visible=false;
  if(playing())game.bag.visible=game.shotPreview.group.visible=false;
  updateBag();rig.updateMatrixWorld(true);bag.updateMatrixWorld(true);
  // Consume input edges after controller and bag transforms share the current frame.
  for(const hand of hands)for(const event of hand.events.splice(0)){
   if(event==='grab')grab(hand);
   else if(event==='release')release(hand);
   else select(hand);
  }
  for(const hand of hands)hand.beam.visible=panel.mesh.visible||(!selected&&getPage()==='home');
  stroke(dt);
  if(performance.now()-lastPanel>100){
   lastPanel=performance.now();
   const description=menuDescription();panel.draw(description);
  }
  if(walk.outside&&getPage()==='home'){
   walk.estate.sky.position.copy(cameraWorld().getWorldPosition(temp));
  }
  renderer.render(world,camera);
 }
 async function enter(){
  if(busy||active)return;
  busy=true;button.disabled=true;
  try{
   if(!navigator.xr)throw Error('Use the browser on your Quest.');
   renderer.xr.enabled=true;renderer.xr.setReferenceSpaceType('local-floor');
   renderer.xr.setFramebufferScaleFactor(.8);
   const session=await navigator.xr.requestSession('immersive-vr',{requiredFeatures:['local-floor']});
   settings={shadows:renderer.shadowMap.enabled,pixelRatio:renderer.getPixelRatio()};
   renderer.shadowMap.enabled=false;renderer.xr.setFoveation(1);
   await renderer.xr.setSession(session);
   active=true;game.vrActive=true;game.vrBag=bagData;walk.keys.clear();document.body.classList.add('in-vr');
   button.hidden=true;worldKey='';lastMenuRoot=null;placePanel();
   session.addEventListener('end',()=>{
    active=false;game.vrActive=false;game.vrBag=null;returnClub();hands.forEach(release);
    rig.removeFromParent();bag.removeFromParent();carried.removeFromParent();
    for(const cam of [game.camera,lobby.camera]){cam.removeFromParent();cam.near=.1;cam.updateProjectionMatrix()}
    renderer.shadowMap.enabled=settings.shadows;
    renderer.setPixelRatio(settings.pixelRatio);document.body.classList.remove('in-vr');
    button.hidden=false;button.textContent='Enter VR';
    game.golfer.root.visible=true;walk.velocity.set(0,0);walk.controller=null;
    if(playing()&&game.started&&!game.swinging)game.placeGolfer();
    window.dispatchEvent(new Event('resize'));
   },{once:true});
  }catch(error){
   active=false;game.vrActive=false;game.vrBag=null;
   await renderer.xr.getSession()?.end().catch(()=>{});
   if(settings)renderer.shadowMap.enabled=settings.shadows;
   button.hidden=false;button.textContent='Retry VR · '+error.message;
  }finally{busy=false;button.disabled=false}
 }
 button.onclick=enter;
 return {get active(){return active},beginFrame,render};
}
