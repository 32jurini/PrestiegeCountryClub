import {apparelMark} from './pro-gear.js';
import {itemById} from './locker.js?v=outfitter1';
import * as T from 'three';
import {Golfer} from './actors.js?v=portrait1';

export class Clubhouse {
 constructor(local,stage,finish){
  this.local=local;this.stage=stage;this.finish=finish;
  this.scene=new T.Scene();this.camera=new T.PerspectiveCamera(33,1,.1,30);
  this.scene.add(new T.HemisphereLight(0xe2eefb,0x746b68,1.48));
  const key=new T.DirectionalLight(0xffe4cd,2.05);key.position.set(-2,4,4);this.scene.add(key);
  const rim=new T.DirectionalLight(0xb6dcef,1.65);rim.position.set(2,2,-2);this.scene.add(rim);
  for(const [i,x,z] of [[0,0,0],[1,.79,-.95]]){
   const mat=new T.MeshStandardMaterial({color:i?0x343e40:0x3c484b,roughness:.83});
   const plinth=new T.Mesh(new T.CylinderGeometry(.65,.67,.065,80),mat);
   plinth.position.set(x,-.04,z);this.scene.add(plinth);
   const band=new T.Mesh(new T.TorusGeometry(.635,.006,8,80),new T.MeshBasicMaterial({color:0xaacbc2}));
   band.rotation.x=Math.PI/2;plinth.add(band);band.position.y=.033;
   const ticks=[];
   for(let n=0;n<64;n++){
    const a=n*Math.PI/32,r=n%8===0?.571:.594;
    ticks.push(r*Math.sin(a),.034,r*Math.cos(a),.61*Math.sin(a),.034,.61*Math.cos(a));
   }
   const etching=new T.BufferGeometry();
   etching.setAttribute('position',new T.Float32BufferAttribute(ticks,3));
   plinth.add(new T.LineSegments(etching,new T.LineBasicMaterial({color:0x91a9a5,transparent:true,opacity:.48})));
   if(i)this.secondPad=plinth;
  }
  this.secondPad.visible=false;
  const actions=stage.parentElement.querySelector('.home-actions');
  actions.addEventListener('pointermove',e=>{
   const card=e.target.closest('button');
   if(!card||e.pointerType!=='mouse')return;
   const rect=card.getBoundingClientRect();
   card.style.setProperty('--glow-x',(e.clientX-rect.left)+'px');
   card.style.setProperty('--glow-y',(e.clientY-rect.top)+'px');
  });
 }
 enter(){
  this.scene.add(this.local.root);this.local.stanceGround=null;this.local.setVisible(true);
  this.local.club.visible=false;this.local.root.position.set(0,0,0);this.local.root.rotation.set(0,-.13,0);
  this.local.animate('idle',true);
 }
 async member(profile){
  const key=profile?JSON.stringify(profile):'';
  if(key===this.memberKey)return;this.memberKey=key;
  const previous=this.remote;this.remote=null;previous?.root.removeFromParent();
  const ticket=this.ticket=Symbol();this.secondPad.visible=!!profile;
  document.getElementById('guestTag').hidden=!profile;
  document.getElementById('guestTag').textContent=profile?'@'+profile.name:'';
  if(!profile)return;
  const remote=new Golfer(new T.Group());
  await remote.load(profile.frame);await remote.loadAllAnimations(['idle']);
  if(this.ticket!==ticket)return;
  remote.applyAppearance(profile.colors);
  remote.bagStyle=itemById(profile.bag)?.slot==='bag'?itemById(profile.bag):itemById('club-bag');
  const cap=itemById(profile.cap),mat=remote.outfit?.mesh.material[7];
  if(mat&&cap?.slot==='cap'){mat.color.set(cap.color);apparelMark(mat,cap.brand||'',true)}this.finish(remote,profile.pattern);
  remote.club.visible=false;remote.root.position.set(.79,0,-.95);remote.root.rotation.y=-.22;
  this.scene.add(remote.root);this.remote=remote;
 }
 draw(renderer,dt){
  const idle=this.local.actions.get('idle');

  if(idle&&!idle.isRunning())this.local.animate('idle',true);
  this.local.update(dt);this.remote?.update(dt);
  if(idle&&idle.time>=.18)this.readyModel=this.local.model;
  this.local.root.visible=!!this.local.model&&this.readyModel===this.local.model;
  const w=this.stage.clientWidth,h=this.stage.clientHeight;if(!w||!h)return;
  const cam=this.camera;cam.aspect=w/h;cam.updateProjectionMatrix();
  const center=this.secondPad.visible?.28:0;
  cam.position.set(center,1.06,Math.max(4.5,2.62/cam.aspect));cam.lookAt(center,.82,0);cam.updateMatrixWorld();
  for(const [id,x,z] of [['localTag',0,.18],['guestTag',.79,-.8]]){
   const p=new T.Vector3(x,-.06,z).project(cam),tag=document.getElementById(id);
   tag.style.left=(50+50*p.x)+'%';tag.style.top=(50-50*p.y)+'%';
  }
  renderer.render(this.scene,cam);
 }
}
