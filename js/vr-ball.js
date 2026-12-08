import * as T from 'three';

const RADIUS=.02135;
const finite=point=>point&&[point.x,point.y,point.z].every(Number.isFinite);

export class VRBall {
 constructor(){
  this.ray=new T.Raycaster();
  this.key='';
  this.ring=new T.Mesh(new T.RingGeometry(.046,.060,40),new T.MeshBasicMaterial({
   color:0xbbe5d6,transparent:true,opacity:.65,depthTest:false,depthWrite:false,toneMapped:false
  }));
  this.ring.name='Resting ball locator';this.ring.rotation.x=-Math.PI/2;this.ring.renderOrder=40;
  const canvas=document.createElement('canvas');canvas.width=64;canvas.height=64;
  const c=canvas.getContext('2d');c.strokeStyle='rgba(255,255,245,.95)';c.lineWidth=3;
  c.beginPath();c.arc(32,32,20,0,Math.PI*2);c.stroke();
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  this.halo=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,fog:false,toneMapped:false}));
  this.halo.name='Flight ball highlight';
  this.ring.visible=this.halo.visible=false;
 }
 hide(){this.ring.visible=this.halo.visible=false;this.key='';this.floor=undefined}
 remove(){this.hide();this.ring.removeFromParent();this.halo.removeFromParent()}
 update(scene,camera,game){
  if(this.ring.parent!==scene)scene.add(this.ring,this.halo);
  if(!game.started||game.ride||game.modal||game.placing||game.waterWait||game.bagPhase){
   this.hide();return;
  }
  if(!game.spectating&&!finite(game.position)){
   const origin=finite(game.shotOrigin)?game.shotOrigin:game.world.teePosition;
   if(!finite(origin)){this.hide();return}
   game.position.copy(origin);game.position.y=game.world.ground(origin.x,origin.z)+RADIUS+.003;
   game.vel.set(0,0,0);game.swinging=false;
   game.placeGolfer();game.refresh();game.notify('Ball restored to its last playable position.');
  }
  if(!game.spectating&&!game.swinging){
   game.ball.visible=true;
   const key=game.world.root?.uuid+':'+game.position.x+':'+game.position.z+':'+game.shots;
   if(key!==this.key){
    this.key=key;this.floor=undefined;
    const floor=game.world.ground(game.position.x,game.position.z);
    if(Number.isFinite(floor)){
     const bunker=game.world.lie(game.position.x,game.position.z)==='BUNKER';
     const surfaces=game.world.root?.children.filter(mesh=>mesh.userData.vrGround&&(!bunker||mesh.userData.vrBunker))||[];
     game.world.root?.updateMatrixWorld(true);
     this.ray.set(new T.Vector3(game.position.x,Math.max(game.position.y,floor)+5,game.position.z),new T.Vector3(0,-1,0));
     this.ray.far=10;
     const hit=this.ray.intersectObjects(surfaces,false)[0];
     this.floor=Math.max(floor,hit?.point.y??floor);
    }
   }
   if(Number.isFinite(this.floor))game.position.y=Math.max(game.position.y,this.floor+RADIUS+.002);
   game.ball.position.copy(game.position);
  }else this.key='';
  if(!game.ball.visible||!finite(game.ball.position)){this.hide();return}
  const point=game.ball.position;
  const distance=camera.getWorldPosition(new T.Vector3()).distanceTo(point);
  const floor=game.world.ground(point.x,point.z);
  const airborne=game.swinging||(game.spectating&&Number.isFinite(floor)&&point.y>floor+.18);
  this.ring.visible=!airborne;
  this.ring.position.copy(point);this.ring.position.y-=RADIUS-.005;
  this.halo.visible=!!airborne&&distance>8;
  this.halo.position.copy(point);
  const size=Math.max(.05,distance*.0028);
  this.halo.scale.set(size,size,1);
 }
}
