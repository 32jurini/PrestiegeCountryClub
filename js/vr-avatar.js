import * as T from 'three';

const UP=new T.Vector3(0,1,0);

// Controller-driven hands and estimated elbows. These are visual only:
// tracked controller poses and golf contact remain authoritative.
export class VRArms {
 constructor(){
  this.sides=new Map();
  this.skin=new T.MeshStandardMaterial({color:0xc99b79,roughness:.78});
  this.sleeve=new T.MeshStandardMaterial({color:0x234f61,roughness:.85});
  this.jointGeometry=new T.SphereGeometry(1,12,8);
  this.boneGeometry=new T.CylinderGeometry(1,1,1,12);
  this.palmGeometry=new T.BoxGeometry(.075,.028,.085,3,1,3);
  this.head=new T.Vector3();this.forward=new T.Vector3();this.right=new T.Vector3();
  this.q=new T.Quaternion();this.axis=new T.Vector3();
 }
 ball(parent,x,y,z,sx,sy,sz,material=this.skin){
  const mesh=new T.Mesh(this.jointGeometry,material);
  mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);parent.add(mesh);return mesh;
 }
 segment(parent,radius,material=this.skin){
  const mesh=new T.Mesh(this.boneGeometry,material);mesh.userData.radius=radius;parent.add(mesh);return mesh;
 }
 createHand(grip){
  const hand=new T.Group();hand.name='VR articulated hand';
  const palm=new T.Mesh(this.palmGeometry,this.skin);hand.add(palm);
  this.ball(hand,0,0,.026,.037,.018,.033);
  this.ball(hand,0,0,.065,.023,.018,.027);
  const fingers=[];
  for(let i=0;i<4;i++){
   const root=new T.Group();root.position.set((i-1.5)*.018,0,-.037);hand.add(root);
   const joints=[];let parent=root;
   const lengths=[.031,.023,.018].map(n=>n*[.91,1,.95,.76][i]);
   for(const length of lengths){
    const pivot=new T.Group();parent.add(pivot);joints.push(pivot);
    this.ball(pivot,0,0,-length/2,.008,.008,length/2+.004);
    const end=new T.Group();end.position.z=-length;pivot.add(end);parent=end;
   }
   fingers.push({root,joints});
  }
  const thumb=new T.Group();hand.add(thumb);
  this.ball(thumb,0,0,-.017,.012,.012,.025);
  const tip=new T.Group();tip.position.z=-.035;thumb.add(tip);
  this.ball(tip,0,0,-.014,.010,.010,.021);
  grip.add(hand);hand.userData.fingers=fingers;hand.userData.thumb=thumb;hand.userData.thumbTip=tip;
  return hand;
 }
 update(scene,camera,hands,dt,colors={}){
  if(colors.skin)this.skin.color.set(colors.skin);
  if(colors.shirt)this.sleeve.color.set(colors.shirt);
  camera.getWorldPosition(this.head);camera.getWorldQuaternion(this.q);
  this.forward.set(0,0,-1).applyQuaternion(this.q);this.forward.y=0;
  if(this.forward.lengthSq()<.001)this.forward.set(0,0,-1);
  this.forward.normalize();this.right.crossVectors(this.forward,UP).normalize();
  for(const hand of hands){
   const side=hand.source?.handedness;
   hand.palm.visible=hand.tracked&&(side==='left'||side==='right');
   if(!hand.palm.visible){this.sides.get(hand)?.root.removeFromParent();continue}
   let arm=this.sides.get(hand);
   if(!arm){
    const root=new T.Group();root.name='VR '+side+' arm';
    arm={root,upper:this.segment(root,.045,this.sleeve),lower:this.segment(root,.032),elbow:this.ball(root,0,0,0,.035,.035,.035),shoulder:new T.Vector3()};
    this.sides.set(hand,arm);
   }
   if(arm.root.parent!==scene)scene.add(arm.root);
   const sign=side==='left'?-1:1;
   const target=this.head.clone().addScaledVector(this.right,sign*.18).addScaledVector(this.forward,-.07);target.y-=.29;
   if(!arm.ready||arm.shoulder.distanceTo(target)>1){arm.shoulder.copy(target);arm.ready=true}
   else arm.shoulder.lerp(target,1-Math.exp(-Math.max(0,dt)*12));
   hand.palm.updateWorldMatrix(true,true);
   const wrist=hand.palm.localToWorld(new T.Vector3(0,0,.075));
   const shoulder=arm.shoulder.clone();
   const line=wrist.clone().sub(shoulder),distance=line.length();
   // Let the shoulder yield at extreme reach rather than stretch the arm.
   if(distance>.62)shoulder.addScaledVector(line,(distance-.62)/distance);
   this.axis.copy(wrist).sub(shoulder);const span=this.axis.length();this.axis.normalize();
   const bend=this.right.clone().multiplyScalar(sign*.65).addScaledVector(this.forward,-.55).add(new T.Vector3(0,-.8,0));
   bend.addScaledVector(this.axis,-bend.dot(this.axis));
   if(bend.lengthSq()<.0001)bend.crossVectors(this.axis,this.forward);
   bend.normalize();
   const elbow=shoulder.clone().addScaledVector(this.axis,span*.5).addScaledVector(bend,Math.sqrt(Math.max(0,.32*.32-span*span/4)));
   arm.elbow.position.copy(elbow);
   for(const [mesh,a,b] of [[arm.upper,shoulder,elbow],[arm.lower,elbow,wrist]]){
    const vector=b.clone().sub(a);mesh.position.copy(a).add(b).multiplyScalar(.5);
    mesh.quaternion.setFromUnitVectors(UP,vector.clone().normalize());
    mesh.scale.set(mesh.userData.radius,Math.max(.001,vector.length()),mesh.userData.radius);
   }
   const pad=hand.source?.gamepad,grip=pad?.buttons[1]?.value||0,trigger=pad?.buttons[0]?.value||0;
   const curl=hand.holdingClub?1:grip;
   for(let i=0;i<4;i++){
    const finger=hand.palm.userData.fingers[i];
    const value=i===0?Math.max(curl,trigger):curl;
    finger.root.rotation.z=(i-1.5)*.035*(1-value);
    finger.joints.forEach((joint,j)=>joint.rotation.x=-(.10+value*(j===0?.95:1.15)));
   }
   const thumb=hand.palm.userData.thumb;
   thumb.position.set(sign*.036,-.003,.002);thumb.rotation.set(-.35-curl*.5,sign*(.65-curl*.35),sign*.35);
   hand.palm.userData.thumbTip.rotation.x=-curl*.7;
  }
 }
 remove(){for(const arm of this.sides.values()){arm.root.removeFromParent();arm.ready=false}}
}
