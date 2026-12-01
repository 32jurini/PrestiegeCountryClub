import * as T from 'three';

// Deterministic planting and rock silhouettes on the rough outside each routed hole.
export function desertScenery(world,canyon){
 const id=world.holeIndex,root=world.root;
 let seed=143+id*931+(canyon?5000:0);
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const columns=[],arms=[],crowns=[],stones=[],layers=[];
 const pose=new T.Object3D();
 function add(list,x,y,z,sx,sy,sz,turn=0,tilt=0){
  pose.position.set(x,y,z);pose.scale.set(sx,sy,sz);pose.rotation.set(0,turn,tilt);pose.updateMatrix();list.push(pose.matrix.clone());
 }
 function batch(list,geo,color){
  const mesh=new T.InstancedMesh(geo,new T.MeshStandardMaterial({color,roughness:.96,flatShading:true}),list.length);
  list.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh);
  return mesh;
 }
 for(let i=0;i<70;i++){
  const z=62-rand()*(world.length-12),side=i%2?1:-1,x=world.fairwayX(z)+side*(world.station(z,2)+8+rand()*48);
  if(world.lie(x,z)!=='ROUGH')continue;
  const y=world.groundHeight(x,z),h=1.5+rand()*3.3,r=h*.064;
  add(columns,x,y+h*.5,z,r,h,r);add(crowns,x,y+h,z,r,r,r);
  for(const k of [-1,1]){
   const a=.24+rand()*.24,base=y+h*(.34+rand()*.18),ah=h*(.16+rand()*.17);
   add(arms,x+k*a*.5,base,z,r*.69,a,r*.69,0,Math.PI/2);
   add(columns,x+k*a,base+ah*.5,z,r*.69,ah,r*.69);add(crowns,x+k*a,base+ah,z,r*.69,r*.69,r*.69);
  }
  world.treeContact.add(x,y,z,h,'pine');
  const bx=x+2+rand()*3,bz=z+rand()*3;add(stones,bx,world.groundHeight(bx,bz),bz,1.4+rand(),.7+rand(),1.2,rand()*5);
 }
 const cactus=new T.CylinderGeometry(.87,1,1,11);
 batch(columns,cactus,0x527153);batch(arms,cactus,0x627c53);batch(crowns,new T.SphereGeometry(1,10,7),0x6a8259);
 batch(stones,new T.IcosahedronGeometry(1,1),canyon?0xa06146:0xb18a65).userData.rocks=true;
 for(let i=0;i<(canyon?24:9);i++){
  const z=125-rand()*(world.length+190),x=(i%2?1:-1)*(102+rand()*90),y=world.groundHeight(x,z);
  const w=12+rand()*24,h=(canyon?20:7)+rand()*(canyon?25:11),turn=rand()*Math.PI;
  for(let j=0;j<3;j++)add(layers,x,y+(j+.48)*h/3,z,w*(1-j*.12),h*.37,w*(.7-j*.07),turn);
 }
 batch(layers,new T.CylinderGeometry(.84,1,1,7),canyon?0xad6548:0xc49369);
 if(id%3!==0)return null;
 // A raptor circles the playing corridor and alternates gliding with short wingbeats.
 const bird=new T.Group(),plumage=new T.MeshStandardMaterial({color:0x52392b,side:T.DoubleSide});
 const body=new T.Mesh(new T.SphereGeometry(1,12,8),plumage);
 body.scale.set(.16,.13,.46);bird.add(body);
 const wings=[];
 for(const side of [-1,1]){
  const joint=new T.Group(),g=new T.BufferGeometry(),positions=[
   0,0,.20, side*.64,.07,.24, side*.82,0,-.18,
   0,0,.20,side*.82,0,-.18,0,0,-.23,
   side*.64,.07,.24,side*1.30,-.06,-.13,side*.82,0,-.18
  ];
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.computeVertexNormals();joint.add(new T.Mesh(g,plumage));bird.add(joint);wings.push(joint);
 }
 const tail=new T.Mesh(new T.ConeGeometry(.22,.52,5),plumage);tail.rotation.x=Math.PI/2;tail.position.z=-.46;bird.add(tail);bird.scale.setScalar(1.35);bird.traverse(o=>{o.castShadow=true});root.add(bird);
 const z0=47-id%5*4,x0=world.fairwayX(z0)+16,y0=world.groundHeight(x0,z0)+11;
 function fly(time){
  const a=time*.23+id;bird.position.set(x0+12*Math.cos(a),y0+1.1*Math.sin(a*.8),z0+8*Math.sin(a));
  bird.rotation.set(0,Math.atan2(-12*Math.sin(a),8*Math.cos(a)),.19);
  const flap=.1+.35*Math.max(0,Math.sin(time*.72))*Math.sin(time*6);
  wings[0].rotation.z=-flap;wings[1].rotation.z=flap;
 }
 fly(0);return fly;
}
