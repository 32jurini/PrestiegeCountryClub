import * as T from 'three';
import {VRPanel} from './vr-panel.js?v=vr2';
import {drawMap} from './club-map.js?v=clubs1';
import {outdoorMapPoint,discovered} from './coast.js?v=clubs1';

const $=id=>document.getElementById(id);

export class VRPhone extends VRPanel {
 constructor(walk,onExternalAction){
  super();
  this.walk=walk;
  this.onExternalAction=onExternalAction;
  this.mesh.name='Handheld club phone';
  this.mesh.scale.setScalar(.26);
  this.frame=new T.Mesh(new T.BoxGeometry(.264,.31,.016),new T.MeshStandardMaterial({color:0x14232b,roughness:.5}));
  this.mesh.position.z=.011;this.frame.add(this.mesh);
  this.mesh.scale.setScalar(.26);
  this.destination=null;this.lastDraw=0;
  this.mapCanvas=document.createElement('canvas');this.mapCanvas.width=1104;this.mapCanvas.height=984;
 }
 get visible(){return this.mesh.visible}
 toggle(){
  if(this.visible){this.hide();return}
  const dialog=$('clubPhone');
  if(!dialog.open)$('openClubPhone').click();
  if(!dialog.open)return;
  this.mesh.visible=true;this.frame.visible=true;
  this.signature='';
 }
 hide(){
  this.mesh.visible=false;this.frame.visible=false;
  this.editing=null;this.choosing=null;
  const dialog=$('clubPhone');if(dialog?.open)dialog.close();
 }
 activate(uv){
  this.setHover(uv);
  let result;
  if(this.mapMode&&this.hoverPin){this.hoverPin.run();this.signature='';result=true}
  else result=super.activate(uv);
  if(!$('clubPhone').open){
   this.mesh.visible=false;this.frame.visible=false;
   this.onExternalAction();
  }
  return result;
 }
 shell(title){
  const c=this.context;
  c.fillStyle='#102c38';c.fillRect(0,0,1024,1200);
  c.fillStyle='#e9fff7';c.font='600 42px sans-serif';c.fillText(title,42,75);
  this.hits=[];
  this.action('×',()=>this.hide(),900,22,80,72);
 }
 update(world,hand,camera){
  if(!this.visible)return;
  if(!$('clubPhone').open||!hand){this.hide();return}
  if(this.frame.parent!==world)world.add(this.frame);
  const head=camera.getWorldPosition(new T.Vector3());
  const palm=hand.grip.getWorldPosition(new T.Vector3());
  // Keep the phone attached to the hand and face its screen toward the wearer.
  this.frame.position.copy(palm).add(new T.Vector3(0,.05,0)).add(palm.clone().sub(head).normalize().multiplyScalar(.08));
  this.frame.lookAt(head);
  this.frame.updateMatrixWorld(true);
  if(performance.now()-this.lastDraw<80&&this.signature)return;
  this.lastDraw=performance.now();
  const root=$('clubPhone'),home=root.querySelector('.phone-launcher');
  if(home){
   this.mapMode=false;this.shell('Club phone');
   const icons=[...root.querySelectorAll('.phone-apps button')];
   icons.forEach((button,i)=>{
    const x=50+(i%2)*475,y=210+Math.floor(i/2)*330;
    this.action('',()=>button.click(),x,y,440,280);
    const c=this.context,glyph=button.querySelector('span');
    c.fillStyle=glyph?.style.background||'#407e86';c.beginPath();c.arc(x+220,y+110,72,0,Math.PI*2);c.fill();
    c.fillStyle='#f4fffb';c.textAlign='center';c.font='70px sans-serif';c.fillText(glyph?.textContent||'•',x+220,y+134);
    c.font='600 33px sans-serif';c.fillText(button.lastChild.textContent,x+220,y+235,400);c.textAlign='left';
   });
   this.context.font='28px sans-serif';this.context.fillStyle='#a3ccc8';
   this.context.fillText('Point at an app · Pull trigger',50,1110);
  }else if(root.querySelector('.phone-map canvas')){
   this.drawMap(root);
  }else{
   this.mapMode=false;this.signature='';
   super.draw({title:root.querySelector('h2')?.textContent||'Club phone',text:root.querySelector('p')?.textContent||'',root,close:()=>this.hide()});
  }
  this.signature='phone';
  this.texture.needsUpdate=true;
 }
 setHover(uv){
  this.hoverPin=null;
  if(this.mapMode&&uv){
   const x=uv.x*1024,y=(1-uv.y)*1200;
   let nearest=26*26;
   for(const pin of this.hits.filter(hit=>hit.pin)){
    const d=(pin.x+pin.w/2-x)**2+(pin.y+pin.h/2-y)**2;
    if(d<nearest){nearest=d;this.hoverPin=pin}
   }
   if(this.hoverPin){
    const key=this.hoverPin.x+':'+this.hoverPin.y;
    if(key!==this.hoverKey){this.hoverKey=key;this.signature=''}
    return;
   }
  }
  super.setHover(uv);
 }
 drawMap(root){
  this.mapMode=true;
  this.shell('Map & destinations');
  const c=this.context;
  const mapContext=this.mapCanvas.getContext('2d');mapContext.setTransform(6,0,0,6,0,0);
  drawMap(this.walk,this.mapCanvas,true);
  c.drawImage(this.mapCanvas,42,155,940,838);
  const places=[{id:'prestiege',name:'Prestiege Clubhouse',short:'Clubhouse',x:0,z:-94,courses:true},...this.walk.estate.village.locations];
  const pins=[...root.querySelectorAll('.map-pin')];
  for(const place of places){
   if(place.courses&&!discovered(place.id))continue;
   const point=outdoorMapPoint(place.x,place.z);
   const x=42+point.x/184*940,y=155+point.y/164*838;
   const key=(x-19)+':'+(y-19);
   c.fillStyle=this.hoverKey===key?'#ffe2a3':place.courses?'#8ce7bd':'#8dbfdf';
   c.beginPath();c.arc(x,y,17,0,Math.PI*2);c.fill();
   c.font='bold 22px sans-serif';c.fillStyle='#102b35';c.textAlign='center';c.fillText(place.courses?'C':'•',x,y+7);c.textAlign='left';
   this.hits.push({pin:true,label:place.name,x:x-19,y:y-19,w:38,h:38,run:()=>{
    const native=pins.find(pin=>pin.title.endsWith(place.name));
    if(place.courses&&native){native.click();this.destination=null;return}
    this.destination={name:place.name,x:place.x,z:place.front??place.z};
    this.walk.waypoint=place.name;
   }});
  }
  const pos=this.walk.estate.driving?this.walk.estate.car.position:this.walk.estate.pos;
  const player=outdoorMapPoint(pos.x,pos.z);
  const px=42+player.x/184*940,py=155+player.y/164*838;
  c.fillStyle='#ffffff';c.beginPath();c.arc(px,py,10,0,Math.PI*2);c.fill();
  if(this.destination){
   const target=outdoorMapPoint(this.destination.x,this.destination.z);
   c.strokeStyle='#ffe2a3';c.lineWidth=5;c.setLineDash([10,10]);c.beginPath();c.moveTo(px,py);c.lineTo(42+target.x/184*940,155+target.y/164*838);c.stroke();c.setLineDash([]);
   const distance=Math.round(Math.hypot(pos.x-this.destination.x,pos.z-this.destination.z));
   c.font='28px sans-serif';c.fillStyle='#e7f4ed';this.wrap(this.destination.name+' · '+distance+' m',42,1040,940,32,2);
  }else{
   c.font='26px sans-serif';c.fillStyle='#c6e4e0';this.wrap(this.hoverPin?.label||'C · Clubhouse fast travel   • · Mark a city destination',42,1040,940,32,2);
  }
  this.action('Apps',()=>{[...root.querySelectorAll('button')].find(b=>b.textContent==='Back')?.click()},42,1100,300,70);
  if(this.destination)this.action('Clear destination',()=>{this.destination=null;this.walk.waypoint=null},365,1100,610,70);
 }
}
