export const touchLayout=matchMedia('(any-pointer: coarse)');
export function bindTouchControls(game){
 const el=id=>document.getElementById(id),swing=el('touchSwing'),playing=el('playing');
 const cartLabels=['Steer left','Accelerate','Steer right'],cartKeys=['← A','W · ACCELERATE','D →'];
 function labels(){
  el('openBag').textContent=touchLayout.matches?'Club bag':'C · CLUB BAG';
  el('shotHelp').textContent=touchLayout.matches?'HOLD · LIFT TO HIT':'HOLD SPACE FOR POWER · RELEASE TO SWING';
  playing.querySelectorAll('[data-cart]').forEach((b,i)=>b.textContent=(touchLayout.matches?cartLabels:cartKeys)[i]);
 }
 labels();touchLayout.addEventListener('change',labels);
 let finger=null,drag=null,lastX=0;
 swing.onpointerdown=e=>{
  if(finger!==null||game.charging)return;
  e.preventDefault();game.startCharge();
  if(game.charging){finger=e.pointerId;swing.setPointerCapture(finger);swing.textContent='Lift to hit'}
 };
 function end(e,hit){
  if(finger===null||(e?.pointerId!==undefined&&finger!==e.pointerId))return;
  finger=null;swing.textContent='Hold to swing';
  if(hit)game.releaseShot();
  else if(game.charging){game.charging=false;game.charge=0;game.refresh();game.notify('ADDRESS THE BALL')}
 }
 swing.onpointerup=e=>end(e,true);swing.onlostpointercapture=swing.onpointercancel=e=>end(e,false);
 window.addEventListener('blur',()=>end(null,false),true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)end(null,false)});
 swing.oncontextmenu=e=>e.preventDefault();
 for(const [id,degrees] of [['aimLeft',-1],['aimRight',1]]){
  const button=el(id);
  button.onpointerdown=e=>{if(e.button===0){e.preventDefault();game.aimDelta(degrees)}};
  button.onclick=e=>{if(e.detail===0)game.aimDelta(degrees)};
 }
 playing.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='touch'||!e.isPrimary||!game.started||game.ride||game.bagPhase||game.modal||game.spectating||game.charging||
    e.target.closest('button,select,.modal,.tutorial-overlay,.game-bottom,#bagPanel'))return;
  drag=e.pointerId;lastX=e.clientX;playing.setPointerCapture(drag);
 });
 playing.addEventListener('pointermove',e=>{
  if(drag!==e.pointerId||game.charging)return;
  const delta=Math.trunc((e.clientX-lastX)/6);
  if(delta){game.aimDelta(delta);lastX+=delta*6}
 });
 playing.addEventListener('lostpointercapture',e=>{if(drag===e.pointerId)drag=null});
}
