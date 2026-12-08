import * as T from 'three';

// The exterior cars use an opaque canopy. A separate open cockpit gives VR an unobstructed view.
export class VRCockpit {
 constructor(){
  this.root=new T.Group();this.root.name='VR driver cockpit';
  const dark=new T.MeshStandardMaterial({color:0x1c292e,roughness:.86});
  const trim=new T.MeshStandardMaterial({color:0x719193,metalness:.5,roughness:.3});
  const add=(x,y,z,w,h,d,material=dark)=>{
   const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),material);mesh.position.set(x,y,z);this.root.add(mesh);return mesh;
  };
  add(0,.72,-.65,1.42,.20,.40);
  add(0,.48,-.18,1.42,.10,1.6);
  for(const x of [-.76,.76]){
   add(x,.68,.12,.09,.42,1.6);
   add(x,1.14,-.82,.045,.63,.05,trim).rotation.x=-.30;
  }
  // An open windscreen and low hood preserve sight of the road and the next corner.
  add(0,.77,-1.30,1.40,.13,.72);
  add(-.35,.61,.47,.51,.12,.51);
  add(-.35,.77,.68,.51,.40,.10);
  this.wheel=new T.Group();this.wheel.position.set(-.35,.94,-.46);this.wheel.rotation.x=-.30;
  const rim=new T.Mesh(new T.TorusGeometry(.18,.018,10,40),trim);this.wheel.add(rim);
  for(let i=0;i<3;i++){
   const spoke=new T.Mesh(new T.BoxGeometry(.025,.16,.025),trim);
   spoke.rotation.z=i*Math.PI*2/3;spoke.position.set(Math.sin(-spoke.rotation.z)*.08,Math.cos(spoke.rotation.z)*.08,0);this.wheel.add(spoke);
  }
  this.root.add(this.wheel);
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=160;
  this.canvas=canvas;this.texture=new T.CanvasTexture(canvas);this.texture.colorSpace=T.SRGBColorSpace;
  const dashboard=new T.Mesh(new T.PlaneGeometry(.40,.125),new T.MeshBasicMaterial({map:this.texture,toneMapped:false}));
  dashboard.position.set(-.35,.91,-.77);this.root.add(dashboard);
  this.car=null;this.lastSpeed=-1;
 }
 restore(){
  if(this.car)this.car.visible=this.originalVisibility;
  this.car=null;this.root.removeFromParent();
 }
 update(world,car,steering,speed,destination){
  if(car!==this.car){
   this.restore();
   if(!car)return;
   this.car=car;this.originalVisibility=car.visible;
  }
  if(!car)return;
  car.visible=false;
  if(this.root.parent!==world)world.add(this.root);
  this.root.position.copy(car.position);this.root.quaternion.copy(car.quaternion);
  this.wheel.rotation.z=-steering*1.8;
  const mph=Math.round(Math.abs(speed)*2.237);
  let navigation='';
  if(destination){
   const dx=destination.x-car.position.x,dz=destination.z-car.position.z;
   const angle=T.MathUtils.euclideanModulo(Math.atan2(-dx,-dz)-car.rotation.y+Math.PI,Math.PI*2)-Math.PI;
   navigation=(Math.abs(angle)<.4?'AHEAD':angle>0?'LEFT':'RIGHT')+' · '+Math.round(Math.hypot(dx,dz))+' m';
  }
  const key=mph+navigation;
  if(key===this.lastSpeed)return;
  this.lastSpeed=key;
  const c=this.canvas.getContext('2d');c.fillStyle='#102830';c.fillRect(0,0,512,160);c.fillStyle='#9bf0cd';c.font='600 76px sans-serif';c.textAlign='center';c.fillText(mph+' MPH',256,95);
  c.font='26px sans-serif';c.fillText(navigation||'DRIVE',256,140);
  this.texture.needsUpdate=true;
 }
}
