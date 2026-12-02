import {furnishHome} from './residence.js?v=journey1';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {plantTrees} from './course-detail.js?v=rockpath1';

const cache=new Map();
const mat=(color,metalness=0)=>{const k=color+':'+metalness;if(!cache.has(k))cache.set(k,new T.MeshStandardMaterial({color,metalness,roughness:metalness?.3:.78}));return cache.get(k)};
function part(g,geo,m,x,y,z){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o}
function box(g,x,y,z,w,h,d,m){return part(g,new T.BoxGeometry(w,h,d),typeof m==='string'?mat(m):m,x,y,z)}
function textured(base,kind,rx,ry){
 const c=document.createElement('canvas');c.width=c.height=256;const p=c.getContext('2d');p.fillStyle=base;p.fillRect(0,0,256,256);
 let seed=19;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<7600;i++){p.fillStyle=rand()>.5?'#fff9cb19':'#261c1721';p.fillRect(rand()*256,rand()*256,1+rand()*4,1+rand()*2)}
 if(kind==='shingle')for(let y=0;y<256;y+=16){p.fillStyle='#332e2e50';p.fillRect(0,y,256,1);for(let x=y%32?0:-16;x<256;x+=32){p.fillRect(x,y,1,16);p.fillStyle='rgba(255,255,255,'+rand()*.12+')';p.fillRect(x+1,y+1,30,14);p.fillStyle='#332e2e50'}}
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(rx,ry);tex.anisotropy=4;
 return new T.MeshStandardMaterial({map:tex,roughness:.9});
}
function bake(group){
 const bins=new Map();
 for(const o of [...group.children]){if(!o.isMesh||o.isInstancedMesh)continue;o.updateMatrix();let geo=o.geometry.clone().applyMatrix4(o.matrix);if(geo.index){const tri=geo.toNonIndexed();geo.dispose();geo=tri}if(!bins.has(o.material))bins.set(o.material,[]);bins.get(o.material).push(geo);o.removeFromParent();o.geometry.dispose()}
 for(const [m,geos] of bins){const geo=mergeGeometries(geos);if(geo)part(group,geo,m,0,0,0);geos.forEach(g=>g.dispose())}
}
function gable(g,x,y,z,w,h,d,m){
 const shape=new T.Shape();shape.moveTo(-w/2,0);shape.lineTo(0,h);shape.lineTo(w/2,0);shape.closePath();
 return part(g,new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false}),m,x,y,z-d/2);
}
function building(g,x,z,large){
 const w=large?42:9,d=large?12:7,h=large?6.8:3.6;
 const walls=textured(large?'#a3937a':'#aeb8b0','shingle',large?8:3,2),roof=textured('#514e49','shingle',6,3),trim='#f3ead6',glass='#314c54',front=z+d/2;
 if(large)box(g,x,h/2,z,w,h,d,walls);
 else {
  box(g,x,h/2,z-d/2,w,h,.19,walls);
  for(const side of [-1,1]){
   box(g,x+side*(w/2-.09),h/2,z,.19,h,d,walls);
   box(g,x+side*(w/4+.46),h/2,front,w/2-.92,h,.19,walls);
  }
  box(g,x,3.18,front,1.84,.84,.19,walls);
 }
 const pitch=.52,rise=d/2*Math.tan(pitch);
 for(const side of [-1,1])box(g,x,h+rise/2,z+side*d/4,w+.75,.22,(d/2+.6)/Math.cos(pitch),roof).rotation.x=side*pitch;
 for(const end of [-1,1])gable(g,x+end*(w/2-.10),h,z,d,rise,.20,walls).rotation.y=Math.PI/2;
 const window=(cx,cy,cz,width,height)=>{
  box(g,cx,cy,cz,width+.16,height+.15,.12,trim);box(g,cx,cy,cz+.09,width,height,.08,glass);
  box(g,cx,cy,cz+.16,.065,height,.055,trim);box(g,cx,cy,cz+.16,width,.065,.055,trim);
 };
 const n=large?16:4;
 for(let i=0;i<n;i++){const wx=x+(i+.5)*w/n-w/2;if(Math.abs(wx-x)>1.75)window(wx,1.85,front+.03,large?1.4:1.12,1.9);if(large)window(wx,5.45,front+.03,1.3,1.52)}
 const pw=large?w+3:w+1,ph=large?3.55:2.85,pd=large?3.45:2.1;
 box(g,x,.18,front+pd/2,pw,.36,pd,trim);box(g,x,ph,front+pd/2,pw+.4,.27,pd+.55,trim);
 for(let i=0;i<(large?15:4);i++){const px=x+(i/((large?15:4)-1)-.5)*(pw-.6);if(Math.abs(px-x)<1.35)continue;
  box(g,px,ph/2,front+pd-.23,.21,ph,.21,trim);box(g,px,.35,front+pd-.23,.38,.67,.38,trim)}
 if(large)for(const side of [-1,1]){box(g,x+side*.68,1.48,front+.12,1.28,2.85,.14,'#4b4539');window(x+side*.68,1.82,front+.25,.87,1.57)}
 for(let i=0;i<3;i++)box(g,x,.045+i*.055,front+pd+.9-i*.35,4.5-i*.2,.1+i*.10,.62,trim);
 if(large){
  for(const dx of [-13,0,13]){const fw=dx?5.8:7.5;gable(g,x+dx,h-.42,front-.4,fw,2.7,2.5,walls);for(const k of [-1,1])box(g,x+dx+k*fw/4,h+.96,front-.4,Math.hypot(fw/2,2.7)+.4,.20,3.1,roof).rotation.z=-k*Math.atan2(2.7,fw/2);window(x+dx,h+.45,front+1,1.35,1.45)}
  for(const dx of [-16,12])box(g,x+dx,h+2.4,z-1,1.05,4.2,1.3,'#8d7059');
  for(const side of [-1,1]){box(g,x+side*15,.68,front+pd+.5,16,1.3,.85,'#4b6141');const fx=x+side*22;box(g,fx,5,front+4,.1,10,.1,'#d7d6c6');box(g,fx+1.2,9.15,front+4,2.4,1.15,.04,side<0?'#314963':'#9e5c49')}
 }
}
export const roadX=z=>3.1*Math.sin((65-z)*Math.PI/74);
function road(g){
 const verts=[],uv=[],idx=[];for(let i=0;i<=160;i++){const z=75-i,x=roadX(z);for(const side of [-1,1]){verts.push(x+side*5.25,.035,z);uv.push(side<0?0:1,i/160)}if(i){const a=i*2;idx.push(a-2,a-1,a,a,a-1,a+1)}}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();part(g,geo,textured('#6e6c65','stone',3,38),0,0,0);
 for(let i=0;i<150;i+=3){const z=68-i,x=roadX(z);for(const side of [-1,1])box(g,x+side*5.3,.06,z,.18,.12,3.1,'#c4bba4').rotation.y=Math.atan2(roadX(z+1)-x,1)}
}
export function wheel(g,x,y,z,r){
 const pivot=new T.Group();pivot.position.set(x,y,z);g.add(pivot);
 part(pivot,new T.CylinderGeometry(r,r,.22,24),mat('#25272a'),0,0,0).rotation.z=Math.PI/2;
 const side=Math.sign(x),face=side*.12;part(pivot,new T.CylinderGeometry(r*.67,r*.67,.045,24),mat('#67707a',.48),face,0,0).rotation.z=Math.PI/2;
 for(let j=0;j<5;j++){const a=j*Math.PI*2/5;box(pivot,face+side*.027,Math.cos(a)*r*.29,Math.sin(a)*r*.29,.035,r*.55,r*.095,'#d2d7d8').rotation.x=a}
 return pivot;
}
function car(){
 const g=new T.Group(),paint=mat('#234b58',.40),windows=mat('#263b48',.24);
 // Side profile is extruded across the chassis, with a separate glazed passenger cabin.
 function shell(points,width,m){
  const s=new T.Shape();points.forEach(([z,y],i)=>i?s.lineTo(-z,y):s.moveTo(-z,y));s.closePath();const geo=new T.ExtrudeGeometry(s,{depth:width,bevelEnabled:true,bevelThickness:.08,bevelSize:.075,bevelSegments:3});geo.rotateY(Math.PI/2);geo.translate(-width/2,0,0);part(g,geo,m,0,0,0);
 }
 shell([[-2.24,.43],[-2.24,.76],[-1.95,.92],[-.9,1.02],[1.85,1.0],[2.18,.88],[2.19,.45]],1.72,paint);
 shell([[-.94,1.01],[-.43,1.58],[.72,1.58],[1.47,1.02]],1.48,windows);
 box(g,0,1.64,.14,1.54,.095,1.14,paint);
 for(const k of [-1,1]){box(g,k*.79,1.32,.24,.07,.63,.09,paint);box(g,k*.97,1.03,-.63,.32,.16,.25,paint);box(g,k*.64,.79,-2.26,.47,.13,.05,'#fff4c7');box(g,k*.64,.79,2.22,.49,.125,.05,'#a73530')}
 box(g,0,.60,-2.28,.93,.17,.04,'#192627');box(g,0,.66,2.27,.48,.16,.04,'#e4ddc6');
 const wheels=[];for(const x of [-.88,.88])for(const z of [-1.42,1.39])wheels.push(wheel(g,x,.37,z,.37));
 return {g,wheels};
}
export class Estate{
 constructor(walk){
  this.walk=walk;this.mode='foot';this.scene=new T.Scene();this.scene.background=new T.Color('#b5cbd1');this.scene.fog=new T.FogExp2('#d4c9b3',.0065);
  const sky=new T.Mesh(new T.SphereGeometry(188,36,18),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 dir;
   float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float noise(vec2 p){vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(a),h(a+vec2(1,0)),f.x),mix(h(a+vec2(0,1)),h(a+1.),f.x),f.y);}
   void main(){vec3 d=normalize(dir);vec2 u=d.xz/max(.07,d.y)*2.;float n=.55*noise(u)+.3*noise(u*2.)+.15*noise(u*4.);vec3 col=mix(vec3(.88,.72,.52),vec3(.30,.55,.76),smoothstep(-.04,.65,d.y));col=mix(col,vec3(.94,.86,.75),smoothstep(.46,.74,n)*smoothstep(.01,.18,d.y)*.74);gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
   }` }));sky.frustumCulled=false;this.sky=sky;this.scene.add(sky);
  const g=new T.Group();this.scene.add(g);this.scene.add(new T.HemisphereLight(0xfff1d9,0x777855,1.9));const sun=new T.DirectionalLight(0xffdfa9,2.6);sun.position.set(-33,32,11);this.scene.add(sun);
  box(g,0,-.20,0,350,.34,400,textured('#8b9861','grass',70,80));road(g);
  box(g,-6,.015,65,22,.06,14,'#c7bda7');box(g,0,.02,-79,25,.08,15,'#c3b8a6');
  building(g,-12,64,false);building(g,0,-100,true);
  box(g,0,.03,-89,5,.10,10,'#c8bda5');
  // Trim and flagstone outline the motor court before the front steps.
  for(const side of [-1,1]){box(g,side*12.45,.09,-79,.24,.19,15,'#b8b09d');box(g,side*8.0,.09,-86.5,8.9,.18,.25,'#b8b09d')}
  for(let z=-84;z<-72;z+=2.8)box(g,8.9,.067,z,4.7,.025,.08,'#eeebd8');
  for(const side of [-1,1])for(let i=0;i<12;i++){const z=55-i*11,x=roadX(z)+side*(8+i%3);box(g,x,1.3,z,.13,2.6,.13,'#414743');box(g,x,2.68,z,.44,.36,.44,'#f2dfab')}
  bake(g);
  const trees=[];for(let i=0;i<180;i++){const z=92-(i%90)*2.5,x=(i%2?-1:1)*(14+((i*47)%37));if((z<-68&&Math.abs(x)<30)||(z>54&&Math.abs(x)<21))continue;trees.push([x,z,7+(i*7)%8,(i*.618)%1])}
  plantTrees({root:g,groundHeight:()=>0,treeContact:{add(){}}},trees,'oak');
  const auto=car();this.car=auto.g;this.wheels=auto.wheels;this.scene.add(this.car);this.car.position.set(0,0,65);
  this.home=furnishHome(this.scene,box,part,mat);this.pos=new T.Vector3(-12,.075,64.9);this.walk.viewYaw=Math.PI;this.yaw=0;this.speed=0;
 }
 inside(){return Math.abs(this.pos.x+12)<4.5&&Math.abs(this.pos.z-64)<3.5}
 nearDog(){return this.inside()&&Math.hypot(this.pos.x+9,this.pos.z-65.42)<1.55}
 canWalk(x,z){
  if(x<-22||x>22||z<-90.2||z>76)return false;
  const dx=Math.abs(x+12);
  const sideWall=Math.abs(dx-4.4)<.30&&z>60.3&&z<67.8;
  const endWall=dx<4.6&&(Math.abs(z-60.5)<.27||(Math.abs(z-67.5)<.27&&dx>.76));
  const furniture=(x<-14.45&&x>-16.2&&z>60.75&&z<64.2)||(Math.abs(x+13.1)<.66&&Math.abs(z-62.5)<.99)||(x>-10.6&&x<-7.8&&z>60.65&&z<62);
  return !sideWall&&!endWall&&!furniture;
 }
 get driving(){return this.mode==='drive'}
 nearCar(){return this.pos.distanceTo(this.car.position)<3.6}
 atDoor(){return Math.abs(this.pos.x)<3&&this.pos.z<-88.7}
 interact(){
  if(this.driving){if(Math.abs(this.speed)>.65)return;this.speed=0;this.mode='foot';this.walk.viewYaw=this.walk.facing=this.yaw;this.walk.motionKey='';const v=new T.Vector3(-1.9,0,0).applyAxisAngle(new T.Vector3(0,1,0),this.yaw);this.pos.copy(this.car.position).add(v);return}
  if(this.nearDog()){this.home.greet();return}
  if(this.atDoor()){this.walk.enterArcade();return}
  if(this.nearCar()){this.mode='drive';this.walk.keys.clear()}
 }
 allowed(x,z){return z>=-84.7&&z<73&&(Math.abs(x-roadX(z))<4.45||(z<-71&&Math.abs(x)<11)||(z>58&&x>-5.5&&x<4.8))}
 tick(dt,active){
  const walk=this.walk,k=walk.keys,pressed=(a,b)=>active&&(k.has(a)||k.has(b));
  const forward=Number(pressed('KeyW','ArrowUp'))-Number(pressed('KeyS','ArrowDown')),side=Number(pressed('KeyD','ArrowRight'))-Number(pressed('KeyA','ArrowLeft'));
  const a=walk.lobby.local,cam=walk.lobby.camera;
  if(this.driving){
   if(!active||k.has('Space'))this.speed=T.MathUtils.damp(this.speed,0,7,dt);
   else if(forward){this.speed=T.MathUtils.clamp(this.speed+forward*dt*(this.speed*forward<0?14:6.8),-4.5,17)}
   else this.speed=T.MathUtils.damp(this.speed,0,1.45,dt);
   if(Math.abs(this.speed)<.035)this.speed=0;
   this.yaw-=side*dt*this.speed*.19/(1+.08*Math.abs(this.speed));const dist=this.speed*dt;
   const nx=this.car.position.x-Math.sin(this.yaw)*dist,nz=this.car.position.z-Math.cos(this.yaw)*dist;
   if(this.allowed(nx,nz)){this.car.position.set(nx,0,nz);this.wheels.forEach(w=>w.rotation.x-=dist/.37)}else this.speed=0;
   this.car.rotation.y=this.yaw;a.root.visible=false;
   const chase=new T.Vector3(0,2.85,6.85).applyAxisAngle(new T.Vector3(0,1,0),this.yaw);cam.position.copy(this.car.position).add(chase);
   cam.lookAt(this.car.localToWorld(new T.Vector3(0,1.35,-5)));
  }else{
   const {x,z}=walk.motion(dt,active);const step=dt*4.8,nx=this.pos.x+x*step,nz=this.pos.z+z*step;
   if(this.canWalk(nx,this.pos.z))this.pos.x=nx;
   if(this.canWalk(this.pos.x,nz))this.pos.z=nz;
   this.home.animate(walk.time,this.home.greetUntil>performance.now());
   const moving=!!(x||z);if(moving)walk.face(a.root,x,z,dt);
   if(a.root.parent!==this.scene)this.scene.add(a.root);a.root.position.copy(this.pos);a.club.visible=false;const clip=moving?'walk':'idle';a.animate(clip,a.actions.has(clip)&&!a.actions.get(clip).isRunning());a.update(dt);a.root.visible=!!a.model&&!!a.actions.get(a.mode)?.time;
   const sn=Math.sin(walk.viewYaw),cs=Math.cos(walk.viewYaw);
   let back=this.inside()?2.3:5.4;
   for(let d=.18;d<back;d+=.18){if(!this.canWalk(this.pos.x+sn*d,this.pos.z+cs*d)){back=Math.max(.14,d-.17);break}}
   cam.position.copy(this.pos).add(new T.Vector3(sn*back,1.78+back*Math.sin(walk.lookPitch),cs*back));cam.lookAt(this.pos.x-sn,1.65-.8*Math.sin(walk.lookPitch),this.pos.z-cs);
  }
  this.sky.position.copy(cam.position);this.sky.scale.setScalar(.87);
  const label=this.driving?(Math.abs(this.speed)<.65?'Exit car':null):this.nearDog()?'Greet your dog':this.atDoor()?'Enter clubhouse':this.nearCar()?'Get in car':null;
  walk.actions.hint(label?{label}:null,false,0);
  if(this.inside())document.getElementById('walkStatus').textContent=this.home.greetUntil>performance.now()?'Your dog wags its tail.':'Walk out the front door to reach your car.';
  else if(this.wasInside)document.getElementById('walkStatus').textContent='';
  this.wasInside=this.inside();
 }
}
