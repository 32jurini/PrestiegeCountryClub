// Browser-standard gamepad layout: DualSense and other mapped controllers.
export function controller(game,walk,getPage,walkingActive){
 let previous=[],index=null,charging=false,aimClock=0;
 function prompts(usingController){
  if(!!walk.controllerPrompts===usingController)return;
  walk.controllerPrompts=game.controllerPrompts=usingController;
  walk.lastMode=null;
  const labels={
   openClubPhone:['Phone · Q','Phone · △'],
   openBag:['C · CLUB BAG','□ · CLUB BAG'],
   shotHelp:['HOLD SPACE FOR POWER · RELEASE TO SWING','HOLD × FOR POWER · RELEASE TO SWING'],
   controlFooter:['SPACE: SWING · LEFT / RIGHT: AIM · C: CLUB BAG · MOUSE DRAG: CAMERA','×: SWING · LEFT STICK: AIM · □: CLUB BAG']
  };
  for(const [id,[keyboard,pad]] of Object.entries(labels))document.getElementById(id).textContent=usingController?pad:keyboard;
  document.getElementById('sprintToggle').textContent=(walk.sprintToggle?'Sprint on':'Sprint')+' · '+(usingController?'L3':'Shift');
 }
 window.addEventListener('keydown',event=>{if(event.isTrusted)prompts(false)});
 window.addEventListener('pointerdown',event=>{if(event.isTrusted)prompts(false)});
 const status=document.querySelector('#controllerStatus');
 const axis=value=>Math.abs(value||0)<.18?0:Math.sign(value)*(Math.abs(value)-.18)/.82;
 function cancel(){
  if(charging&&game.charging){game.charging=false;game.charge=0;game.refresh()}
  charging=false;
 }
 function key(code){
  document.body.dispatchEvent(new KeyboardEvent('keydown',{code,bubbles:true}));
 }
 return dt=>{
  let pads=[];
  try{pads=Array.from(navigator.getGamepads?.()||[])}catch{}
  const pad=document.hasFocus()&&!document.hidden&&(pads[index]?.mapping==='standard'?pads[index]:pads.find(p=>p?.mapping==='standard'));
  walk.controller=null;game.controllerCart=null;
  if(!pad){
   cancel();previous=[];index=null;status.hidden=true;prompts(false);return;
  }
  if(pad.buttons.some(b=>b.pressed)||pad.axes.some(value=>Math.abs(value)>.25))prompts(true);
  const held=i=>!!pad.buttons[i]?.pressed;
  if(pad.index!==index){cancel();previous=pad.buttons.map(b=>b.pressed);index=pad.index}
  const prior=previous;
  const pressed=i=>held(i)&&!prior[i];
  const released=i=>!held(i)&&prior[i];
  previous=pad.buttons.map(b=>b.pressed);
  status.hidden=false;
  const playing=getPage()==='playing';
  const menu=document.querySelector('dialog[open]')||
   (playing&&game.bagPhase==='select'?document.querySelector('#bagPanel'):null)||
   document.querySelector('#onlinePanel:not(.hidden), #accountGate:not(.hidden), #roundModal:not(.hidden)')||
   (getPage()!=='home'&&!playing?document.querySelector('.page.active'):null);
  if(menu){
   cancel();
   const controls=[...menu.querySelectorAll('button, a[href], select, input')].filter(b=>!b.disabled&&b.getClientRects().length);
   const current=controls.indexOf(document.activeElement);
   const direction=pressed(12)||pressed(14)?-1:pressed(13)||pressed(15)?1:0;
   if(pressed(1)){
    if(menu.id==='bagPanel')game.returnFromBag(game.club);
    else if(menu instanceof HTMLDialogElement)menu.close();
   }else if(direction&&controls.length){
    controls[current<0?(direction>0?0:controls.length-1):(current+direction+controls.length)%controls.length].focus();
   }else if(pressed(0)){
    const control=controls[current]||controls[0];
    if(control?.matches('button,a'))control.click();else control?.focus();
   }
   return;
  }
  const lx=axis(pad.axes[0]),ly=axis(pad.axes[1]),rx=axis(pad.axes[2]),ry=axis(pad.axes[3]);
  if(walkingActive()&&!walk.drive){
   cancel();
   walk.controller={lx,ly,rx,ry,sprint:held(10),brake:held(1),throttle:(pad.buttons[7]?.value||0)-(pad.buttons[6]?.value||0)};
   if(pressed(0))key('KeyE');
   if(pressed(3))key('KeyQ');
   return;
  }
  if(!playing||game.spectating||game.modal){cancel();return}
  if(game.ride){
   cancel();game.controllerCart={left:lx<-.35,right:lx>.35,boost:held(7)};
   return;
  }
  if(pressed(2))game.openBag();
  aimClock=Math.max(0,aimClock-dt);
  const aim=lx||Number(held(15))-Number(held(14));
  if(aim&&aimClock===0){game.aimDelta(aim*2);aimClock=.08}
  if(pressed(0)&&!game.charging){game.startCharge();charging=game.charging}
  if(released(0)&&charging){charging=false;game.releaseShot()}
 };
}
