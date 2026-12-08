import * as T from 'three';
import {Golfer} from './actors.js?v=motors1';
import {apparelMark,fitBag} from './pro-gear.js?v=village1';
import {itemById} from './locker.js?v=north1';
import {buildBag,setBagDriver} from './golf-bag.js?v=journey1';
import {Pavilion,shoulderBag} from './pavilion.js?v=clubs1';

export class Clubhouse{
 constructor(local,stage,finish){
  Object.assign(this,{local,stage,finish,actors:new Map(),profiles:new Map(),poses:new Map(),tags:new Map(),bags:new Map()});
  this.scene=new T.Scene();this.camera=new T.PerspectiveCamera(48,1,.1,180);
  this.scene.add(new T.HemisphereLight(0xe6f2fb,0x789492,2.15));
  const sun=new T.DirectionalLight(0xeaf3f3,2.15);sun.position.set(-14,26,9);sun.target.position.set(0,0,-7);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-25,right:25,top:27,bottom:-27,near:.5,far:65});sun.shadow.normalBias=.025;this.scene.add(sun,sun.target);
 }
 build(actions){this.actions=actions;this.walk=new Pavilion(this,actions)}
 enter(){this.scene.add(this.local.root);this.local.stanceGround=null;this.local.setVisible(true);this.local.club.visible=false;this.local.root.rotation.y=this.walk.outside&&this.walk.estate.inside()?0:Math.PI;this.local.animate('idle',true)}
 async roster(members,self){
  for(const k of this.profiles.keys())if(!members[k]||k===self){
   this.profiles.delete(k);this.actors.get(k)?.root.removeFromParent();this.actors.delete(k);this.tags.get(k)?.remove();this.tags.delete(k);this.poses.delete(k);this.bags.get(k)?.removeFromParent();this.bags.delete(k);
  }
  await Promise.all(Object.entries(members).filter(([k])=>k!==self).map(async ([k,p])=>{
   const key=JSON.stringify(p);if(this.profiles.get(k)===key)return;this.profiles.set(k,key);
   const actor=new Golfer(new T.Group());await actor.load(p.frame==='female'?'female':'male');await actor.loadAllAnimations(['idle','walk']);
   if(this.profiles.get(k)!==key)return;
   actor.applyAppearance(p.colors);actor.driverModel=itemById(p.driver)?.slot==='driver'?p.driver:undefined;actor.bagStyle=itemById(p.bag)?.slot==='bag'?itemById(p.bag):itemById('club-bag');
   const cap=itemById(p.cap),mat=actor.outfit?.mesh.material[7];if(mat&&cap?.slot==='cap'){mat.color.set(cap.color);apparelMark(mat,cap.brand||'',true)}
   this.finish(actor,p.pattern);actor.club.visible=false;this.actors.get(k)?.root.removeFromParent();this.scene.add(actor.root);this.actors.set(k,actor);
   const tag=this.tags.get(k)||document.createElement('span');tag.className='member-label';tag.textContent='@'+p.name;this.stage.append(tag);this.tags.set(k,tag);
   const bag=this.bags.get(k)||buildBag().bag;fitBag(bag,actor.bagStyle);setBagDriver(bag,actor.driverModel);this.bags.set(k,bag);this.scene.add(bag);
  }));
 }
 draw(renderer,dt,render=null){
  const w=this.stage.clientWidth,h=this.stage.clientHeight;if(!w||!h)return;
  this.camera.aspect=w/h;this.camera.updateProjectionMatrix();this.walk.tick(dt,this.actions.active());this.camera.updateMatrixWorld();
  const scene=this.walk.outside?this.walk.estate.scene:this.scene;
  for(const [k,a] of this.actors){
   if(this.walk.drive||this.poses.get(k)?.driving||!this.poses.has(k)||!!this.poses.get(k).outside!==this.walk.outside||(!this.walk.outside&&(this.poses.get(k).venue||'prestiege')!==this.walk.venue.id)){a.root.visible=false;this.bags.get(k).visible=false;this.tags.get(k).hidden=true;continue}
   if(a.root.parent!==scene)scene.add(a.root);a.root.visible=true;const p=this.poses.get(k);
   if(p){const v=new T.Vector3(p.x,Number.isFinite(p.y)?Math.max(0,Math.min(.45,p.y)):0,p.z);if(a.root.position.distanceToSquared(v)>225)a.root.position.copy(v);else a.root.position.lerp(v,1-Math.exp(-dt*18));a.root.rotation.y=p.yaw;a.animate(p.moving&&performance.now()-p.time<450?'walk':'idle')}
   a.club.visible=false;a.update(dt);const bag=this.bags.get(k);bag.visible=!!p?.bag;if(bag.visible)shoulderBag(bag,a);
   const point=a.root.position.clone();point.y+=2.05;point.project(this.camera);const tag=this.tags.get(k);tag.hidden=Math.abs(point.x)>1||Math.abs(point.y)>1||point.z>1;tag.style.left=(50+50*point.x)+'%';tag.style.top=(50-50*point.y)+'%';
  }
  if(render)render(this.walk.drive?.scene||scene,this.camera);
  else renderer.render(this.walk.drive?.scene||scene,this.camera);
 }
}
