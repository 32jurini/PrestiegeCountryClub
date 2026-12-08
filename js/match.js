import {buildBag,setBagDriver} from './golf-bag.js?v=journey1';
import {fitBag} from './pro-gear.js?v=village1';
// One ordered data channel carries the active player's camera, pose and hole result.
const $=id=>document.getElementById(id);
const COURSE_HOLES=18;
const validScore=n=>Number.isInteger(n)&&n>0&&n<10000;
const pose=o=>[...o.position.toArray(),...o.quaternion.toArray(),...o.scale.toArray()];
const worldPose=o=>{
 o.updateWorldMatrix(true,false);
 const position=o.position.clone(),rotation=o.quaternion.clone(),scale=o.scale.clone();
 o.matrixWorld.decompose(position,rotation,scale);
 return [...position.toArray(),...rotation.toArray(),...scale.toArray()];
};
function applyPose(o,p){
 if(!Array.isArray(p)||p.length!==10||!p.every(Number.isFinite))return;
 o.position.fromArray(p);o.quaternion.fromArray(p,3);o.scale.fromArray(p,7);
}

export class Match {
 constructor(game,room,lobby){
  Object.assign(this,{game,room,lobby});this.ballColor=game.ball.material.color.getHex();
  this.observedBag=buildBag();game.scene.add(this.observedBag.bag);
  this.hole=0;this.turn='host';this.order=room.seats.slice();this.points=Object.fromEntries(this.order.map(k=>[k,0]));this.card={};this.lastSend=0;
 }
 start(){
  this.ready=true;this.playTurn(false);
  for(const message of this.pending||[])this.receive(message);
  this.pending=[];
 }
 playTurn(reset){
  const g=this.game,watch=this.turn!==this.room.role;
  g.ball.material.color.setHex(this.ballColor);
  if(reset)g.startHole(this.hole);
  g.spectating=watch;g.modal=false;this.observedBag.bag.visible=false;
  $('roundModal').classList.add('hidden');$('nextHole').hidden=true;
  g.golfer.root.visible=!watch;g.ball.visible=!watch;
  if(watch){g.golfer.club.visible=false;g.bag.visible=false;g.shotPreview.group.visible=false;g.contactShadow.visible=false}
  $('rivalScore').textContent=(watch?'WATCHING @'+this.room.members[this.turn].name:'YOUR TURN')+' · HOLE '+(this.hole+1)+' OF '+COURSE_HOLES+' · '+this.standings();
  document.body.classList.toggle('watching-golf',watch);
  for(const actor of this.lobby.actors.values())actor.root.visible=false;
  this.frame=null;this.lastSend=0;
  if(!watch)g.refresh();
 }
 snapshot(){
  const g=this.game,a=g.golfer,gear=g.vrBag||{bag:g.bag,heads:g.bagHeads};
  return {kind:'frame',camera:g.vrActive?worldPose(g.renderer.xr.getCamera()):pose(g.camera),root:pose(a.root),model:pose(a.model),
   bones:Array.from(a.basePose.keys(),b=>b.quaternion.toArray()),club:g.club,
   stick:pose(a.club),head:pose(a.clubHead),held:a.club.visible,
   bag:{visible:gear.bag.visible,carried:!!gear.carried,pose:g.vrActive?worldPose(gear.bag):pose(gear.bag),clubs:gear.heads.map(h=>[h.userData.club,h.visible,h.position.y,h.userData.shaft.position.y])},
   tee:g.tee.visible,teePose:pose(g.tee),
   shadow:g.contactShadow.visible?{pose:pose(g.contactShadow),strength:g.contactShadow.material.uniforms.strength.value}:null,
   wind:g.wind,ball:g.ball.position.toArray(),color:g.ball.material.color.getHex(),visible:g.ball.visible,shots:g.shots};
 }
 applyBag(frame,actor){
  const {bag,heads}=this.observedBag;
  bag.visible=frame?.visible===true;
  if(!bag.visible)return;
  applyPose(bag,frame.pose);
  // Walk and swing snapshots contain a parked bag. The cart carries its own bag.
  const {x,z}=bag.position;
  const ground=this.game.world.ground(x,z);
  if(!frame.carried){
   if(Number.isFinite(ground))bag.position.y=ground-.018;
   bag.rotation.x=0;bag.rotation.z=0;
  }
  if(actor?.bagStyle)fitBag(bag,actor.bagStyle);
  setBagDriver(bag,actor?.driverModel);
  if(!Array.isArray(frame.clubs))return;
  for(const head of heads){
   const state=frame.clubs.find(row=>Array.isArray(row)&&row[0]===head.userData.club);
   if(!state||!Number.isFinite(state[2])||!Number.isFinite(state[3]))continue;
   head.visible=head.userData.shaft.visible=state[1]===true;
   head.position.y=state[2];head.userData.shaft.position.y=state[3];
  }
 }
 send(data){this.room.send({...data,type:'state',hole:this.hole,turn:this.turn})}
 update(dt){
  const g=this.game;
  if(!this.ready)return;
  if(g.ride){
   const ride=g.ride,hole=this.hole,turn=this.turn;
   g.updateRide(dt);
   if(this.room.role==='host'){
    this.cartClock=(this.cartClock||0)+dt;
    if(this.cartClock>=.065||!g.ride){
     this.cartClock=0;
     const {loading,distance,lane,unloading}=ride;
     this.room.send({type:'state',kind:'cart',hole,turn,loading,distance,lane,unloading});
    }
   }
   return;
  }
  if(!g.spectating){
   if(!this.result)g.update(dt);
   if(!this.result&&g.golfer.model&&performance.now()-this.lastSend>65){
    this.lastSend=performance.now();this.send(this.snapshot());
   }
   return;
  }
  g.shotPreview.group.visible=false;
  g.world.waterClock.value+=dt;
  const f=this.frame;if(!f)return;
  const actor=this.lobby.actors.get(this.turn);
  if(actor){
   if(actor.root.parent!==g.scene)g.scene.add(actor.root);
   actor.root.visible=true;applyPose(actor.root,f.root);applyPose(actor.model,f.model);
   let i=0;for(const b of actor.basePose.keys()){const q=f.bones[i++];if(q?.length===4)b.quaternion.fromArray(q)}
   if(actor.clubType!==f.club)actor.setClub(f.club);
   applyPose(actor.club,f.stick);applyPose(actor.clubHead,f.head);actor.fitShaft();actor.club.visible=f.held;
  }
  this.applyBag(f.bag,actor);
  const blend=1-Math.exp(-dt*28);
  if(this.snap){applyPose(g.camera,f.camera);g.ball.position.fromArray(f.ball);this.snap=false}
  else{
   const target=g.camera.position.clone().fromArray(f.camera);
   g.camera.position.lerp(target,blend);
   g.camera.quaternion.slerp(g.camera.quaternion.clone().fromArray(f.camera,3),blend);
   g.ball.position.lerp(target.fromArray(f.ball),blend);
  }
  g.position.copy(g.ball.position);
  if(g.ball.position.distanceToSquared(g.world.holePosition)<65*65)g.prepareNextTee();
  if(f.teePose)applyPose(g.tee,f.teePose);
  g.contactShadow.visible=!!f.shadow;
  if(f.shadow){
   applyPose(g.contactShadow,f.shadow.pose);
   if(Number.isFinite(f.shadow.strength))g.contactShadow.material.uniforms.strength.value=f.shadow.strength;
  }
  if(Number.isFinite(f.wind))$('windLabel').textContent=(f.wind>0?'↗':'↖')+' '+Math.abs(f.wind*2.2).toFixed(0)+' MPH';
  g.tee.visible=f.tee;g.ball.visible=f.visible;g.ball.material.color.setHex(f.color);
 }
 receive(m){
  if(m.from!==(m.kind==='cart'||m.kind==='next'?'host':m.turn))return;
  if(!this.ready){(this.pending??=[]).push(m);return}
  if(m.kind==='cart'){
   const ride=this.game.ride;
   if(ride&&this.room.role!=='host'&&m.hole===this.hole&&m.turn===this.turn&&
    [m.loading,m.distance,m.lane,m.unloading].every(Number.isFinite)){
    ride.remoteState={loading:Math.max(0,Math.min(1,m.loading)),distance:Math.max(0,Math.min(ride.length,m.distance)),
     lane:Math.max(-.43,Math.min(.43,m.lane)),unloading:Math.max(0,Math.min(1,m.unloading))};
   }
   return;
  }
  if(this.game.ride){if(m.hole===this.hole+1){if(m.kind==='frame'&&this.rideInbox?.at(-1)?.kind==='frame')this.rideInbox.pop();(this.rideInbox??=[]).push(m)}return}
  if(m.hole!==this.hole||m.turn!==this.turn)return;
  if(m.kind==='next'&&this.room.role!=='host'&&this.result){this.advance();return}
  if(this.room.role===this.turn||this.result)return;
  if(m.kind==='finish'&&validScore(m.score)){this.finish(m.score);return}
  if(m.kind==='frame'&&m.camera?.length===10&&m.ball?.length===3&&Array.isArray(m.bones)){
   if(!this.frame)this.snap=true;
   this.frame=m;$('strokeLabel').textContent=String(m.shots+1);
  }
 }
 holed(score){
  if(this.room.role!==this.turn||this.result||!validScore(score))return;
  this.send({kind:'finish',score});this.finish(score);
 }
 finish(score){
  this.card[this.turn]=score;
  const nextSeat=this.order[this.order.indexOf(this.turn)+1];
  if(nextSeat){this.turn=nextSeat;this.playTurn(this.room.role===nextSeat);return}
  this.result=true;
  const winners=this.order.filter(k=>this.card[k]===Math.min(...Object.values(this.card)));
  const winner=winners.length===1?winners[0]:null;if(winner)this.points[winner]++;
  this.complete=this.hole+1===COURSE_HOLES;
  const title=(side,subject)=>side===null?subject+' TIED':side===this.room.role?'YOU WIN THE '+subject:'@'+this.room.members[side].name+' WINS THE '+subject;
  const leaders=this.order.filter(k=>this.points[k]===Math.max(...Object.values(this.points)));
  const courseWinner=leaders.length===1?leaders[0]:null;
  $('roundEyebrow').textContent=this.complete?'COURSE COMPLETE · 18 OF 18':'HOLE '+(this.hole+1)+' OF 18 COMPLETE';
  $('roundTitle').textContent=this.complete?title(courseWinner,'COURSE'):title(winner,'HOLE');
  $('roundDescription').textContent='Strokes · '+this.order.map(k=>this.room.members[k].name+' '+this.card[k]).join(' / ');
  $('scorecard').textContent=this.standings()+(this.complete?'':' · Continuing to hole '+(this.hole+2));
  const next=$('nextHole');
  next.hidden=false;next.disabled=!this.complete&&this.room.role!=='host';
  next.textContent=this.complete?'RETURN TO CLUBHOUSE':this.room.role==='host'?'DRIVE TO TEE '+(this.hole+2):'NEXT TEE · HOLE '+(this.hole+2);
  $('toClubhouse').hidden=true;
  $('roundModal').classList.remove('hidden');
  if(!this.complete&&this.room.role==='host')this.timer=setTimeout(()=>this.nextHole(),4500);
 }
 standings(){
  return 'Holes won · '+this.order.map(k=>this.room.members[k].name+' '+this.points[k]).join(' / ');
 }
 nextHole(){
  if(!this.result||this.complete||this.room.role!=='host')return;
  this.send({kind:'next'});this.advance();
 }
 advance(){
  if(!this.result||this.complete)return;
  clearTimeout(this.timer);
  if(this.game.ride)return;
  for(const actor of this.lobby.actors.values())actor.root.visible=false;
  this.observedBag.bag.visible=false;
  this.game.driveTo(this.hole+1,()=>{
   this.hole++;this.card={};this.result=false;this.turn='host';this.playTurn(false);
   for(const m of this.rideInbox||[])this.receive(m);
   this.rideInbox=[];
  },{players:this.order.map(k=>k===this.room.role?this.game.golfer:this.lobby.actors.get(k)).filter(a=>a?.model),role:this.room.role==='host'?'host':'guest',driverName:this.room.members.host.name,remote:this.lobby.actors.get(this.room.role==='host'?this.order[1]:'host')});
 }
 stop(){
  clearTimeout(this.timer);this.observedBag.bag.removeFromParent();this.ready=false;this.game.spectating=false;this.game.ball.material.color.setHex(this.ballColor);
  document.body.classList.remove('watching-golf');$('nextHole').hidden=false;$('nextHole').disabled=false;$('toClubhouse').hidden=false;
  for(const actor of this.lobby.actors.values()){this.lobby.scene.add(actor.root);actor.root.visible=true;actor.club.visible=false;actor.animate('idle',true)}
 }
}
