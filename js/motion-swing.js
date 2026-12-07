// DualSense input payloads exclude the report ID. Bluetooth adds a header byte.
const filters = [0x0ce6, 0x0df2].map(productId => ({vendorId: 0x054c, productId}));
export function readMotion(reportId, data) {
 const offset = reportId === 0x01 && data.byteLength === 63 ? 0
  : reportId === 0x31 && data.byteLength === 77 ? 1 : -1;
 if (offset < 0) return null;
 const gyro = [15,17,19].map(i => data.getInt16(offset+i,true)/16);
 return {held:data.getUint8(offset+5)>=100, gyro, time:data.getUint32(offset+27,true)};
}

const dot = (a,b) => a.reduce((sum,v,i)=>sum+v*b[i],0);
const clamp = (v,min,max) => Math.max(min,Math.min(max,v));
const speedProfiles = {
 drive: [22,610,1.10],
 chip: [16,470,1.16],
 putt: [5,125,1.26]
};

export class SwingGesture {
 reset() {
  this.phase='release';
  this.pose=null;
 }
 sample({held,gyro},dt,stroke) {
  const putting=stroke==='putt';
  if(!held){this.phase='idle';this.pose=null;return null}
  if(this.phase==='release')return null;
  if(this.phase==='idle'){
   this.phase='address';this.peak=0;this.still=0;this.impactSpeed=0;this.bias=[0,0,0];this.angle=[0,0,0];this.elapsed=0;
  }
  if(this.phase==='address'){
   if(Math.hypot(...gyro)>26){this.still=0;this.bias.fill(0);return null}
   this.still+=dt;
   gyro.forEach((v,i)=>this.bias[i]+=v*dt);
   if(this.still>=.12){this.bias=this.bias.map(v=>v/this.still);this.phase='backswing';this.pose={back:0,through:0,power:0}}
   return null;
  }
  this.elapsed+=dt;
  if(this.elapsed>5){this.reset();return null}
  const speed=gyro.map((v,i)=>v-this.bias[i]);
  this.angle=this.angle.map((v,i)=>v+speed[i]*dt);
  const minArc=putting?4:14;
  const fullArc=putting?24:105;
  const arc=Math.hypot(...this.angle);
  if(this.phase==='backswing'){
   if(arc>=minArc && (!this.peak||arc>this.peak)){
    this.peak=arc;this.axis=this.angle.map(v=>v/arc);
   }
   this.pose={back:clamp(arc/fullArc,0,1),through:0,power:0};
   if(this.peak&&dot(speed,this.axis)<-(putting?8:20)){
    this.phase='downswing';this.impactSpeed=0;this.previousAlong=this.peak;
   }
  }
  if(this.phase!=='downswing')return null;
  const along=dot(this.angle,this.axis);
  const contact=Math.max(minArc*.35,this.peak*.12);
  const through=clamp((this.peak-along)/(this.peak-contact),0,1);
  const forward=Math.max(0,-dot(speed,this.axis));
  // Estimate the speed at the crossing, using a short filter to reject gyro jitter.
  const previousSpeed=this.impactSpeed;
  this.impactSpeed+=(forward-previousSpeed)*(1-Math.exp(-dt/.016));
  const crossing=along<=contact&&this.previousAlong>along;
  const fraction=crossing?clamp((this.previousAlong-contact)/(this.previousAlong-along),0,1):1;
  const impact=previousSpeed+(this.impactSpeed-previousSpeed)*fraction;
  this.previousAlong=along;
  const [minimum,maximum,curve]=speedProfiles[stroke];
  const power=clamp((impact-minimum)/(maximum-minimum),0,1)**curve;
  this.pose={back:clamp(this.peak/fullArc,0,1),through,power};
  if(through<1)return null;
  const twist=this.angle[1]-this.axis[1]*along;
  this.reset();
  if(impact<minimum)return null;
  return {power:Math.max(.02,power),shape:putting?0:clamp(Math.round(twist/12),-2,2)};
 }
}

export function motionSwing(game,isPlaying) {
 const button=document.getElementById('motionToggle');
 const status=document.getElementById('motionStatus');
 const hid=navigator.hid;
 const gesture=new SwingGesture();
 let device=null, pending=false, lastTime=null, lastReport=0, connectedAt=0, transport='', club=null;
 gesture.reset();
 function reset(){gesture.reset();game.clearMotionPose()}
 function message(text){if(status.textContent!==text)status.textContent=text}
 function ready(){
  return isPlaying()&&game.started&&!game.spectating&&!game.ride&&!game.waterWait&&!game.placing&&!game.swinging&&!game.charging&&!game.modal&&!game.bagPhase
   &&document.hasFocus()&&!document.hidden&&!document.querySelector('dialog[open]');
 }
 function receive(event){
  const sample=readMotion(event.reportId,event.data);
  if(!sample)return;
  transport=event.reportId===0x31?'Bluetooth':'USB';
  lastReport=performance.now();
  const dt=lastTime===null?0:((sample.time-lastTime)>>>0)/3e6;
  lastTime=sample.time;
  if(!ready()||dt>.18){reset();return}
  if(!dt)return;
  if(game.club!==club){reset();club=game.club}
  const shot=gesture.sample(sample,dt,game.shotName());
  if(!shot){
   if(gesture.pose)game.showMotionPose(gesture.pose);
   else game.clearMotionPose();
   return;
  }
  game.playMotionShot(shot);
  message(Math.round(shot.power*100)+'% power · Release R2 to reset');
 }
 async function disconnect(text) {
  const old=device;
  device=null;lastTime=null;lastReport=0;transport='';reset();
  old?.removeEventListener('inputreport',receive);
  button.setAttribute('aria-pressed','false');
  button.textContent='Enable Motion Swing';
  message(text);
  if(old?.opened)await old.close().catch(()=>{});
 }
 button.onclick=async()=>{
  if(pending)return;
  if(device){await disconnect('Motion Swing off');return}
  if(!hid){message('Motion Swing requires desktop Chrome or Edge. Button controls still work.');return}
  pending=true;button.disabled=true;
  try{
   const [selected]=await hid.requestDevice({filters});
   if(!selected){
    message('No DualSense selected. Pair it in your computer’s Bluetooth settings, then retry.');
    return;
   }
   if(!selected.opened)await selected.open();
   device=selected;connectedAt=performance.now();
   device.addEventListener('inputreport',receive);
   button.setAttribute('aria-pressed','true');
   button.textContent='Disable Motion Swing';
   message('Waiting for controller motion…');
   // Over Bluetooth this read switches the pad from buttons-only to full sensor reports.
   void selected.receiveFeatureReport(0x05).catch(()=>{});
  }catch{message('Could not connect. Reconnect the DualSense in Bluetooth settings and retry.')}
  finally{pending=false;button.disabled=false}
 };
 hid?.addEventListener('disconnect',event=>{
  if(event.device===device)void disconnect('DualSense disconnected. Button controls still work.');
 });
 window.addEventListener('blur',reset);
 return ()=>{
  button.parentElement.hidden=!isPlaying();
  if(!device)return;
  if(!isPlaying()){void disconnect('');return}
  const now=performance.now();
  if(now-(lastReport||connectedAt)>1500){
   reset();message('No motion data. Reconnect the DualSense in Bluetooth settings, then disable and re-enable Motion Swing.');return;
  }
  if(!lastReport||!ready()){reset();return}
  const prompts={idle:'Hold R2 and keep still at address',address:'Keep still…',backswing:'Ready · Swing back and through',downswing:'Swing through',release:'Release R2 to reset'};
  if(gesture.phase!=='release'||!status.textContent.includes('% power'))message(transport+' · '+prompts[gesture.phase]);
 };
}
