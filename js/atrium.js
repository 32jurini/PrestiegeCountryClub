import {galleryPlanter} from './interior-finishes.js?v=village1';
import * as T from 'three';
import {brandTexture} from './pro-gear.js?v=village1';

// Public gallery, display windows and the barrel-vaulted glass roof share the playable floor plan.
export function fitAtrium(g,walk,{box,mesh,material,sign,display,shops,catalog}){
 const cream='#cbd4d5',trim='#829b9a',dark='#343d42',glass=new T.MeshStandardMaterial({color:0xb8e4e4,transparent:true,opacity:.20,metalness:.15,roughness:.12,depthWrite:false,side:T.DoubleSide});
 const glow=new T.MeshBasicMaterial({color:0xe2f5f6});
 const light=(x,y,z,w,h,d)=>mesh(g,new T.BoxGeometry(w,h,d),glow,x,y,z);
 for(const side of [-1,1]){
  box(g,side*16.45,3.1,6,.30,6.2,68,cream);
  box(g,side*11.55,4.25,6,9.85,.36,68,'#a8b9ba');box(g,side*11.55,6.65,6,9.85,.32,68,cream);
  box(g,side*6.7,4.37,6,.17,.14,68,trim);light(side*6.73,4.05,6,.09,.08,68);
  mesh(g,new T.BoxGeometry(.035,.97,68),glass,side*6.80,4.91,6);box(g,side*6.8,5.42,6,.065,.065,68,trim);
  for(let z=-27;z<40;z+=2.7){box(g,side*6.8,4.93,z,.05,1.02,.05,dark);box(g,side*16.2,5.55,z, .06,1.85,2.25,'#51656a')}
 }
 for(const side of [-1,1])box(g,side*9.69,3.55,39.7,13.52,7.1,.28,cream);
 box(g,0,5.03,39.7,5.87,4.14,.28,cream);box(g,0,3.55,-28,32.9,7.1,.28,cream);
 for(const end of [-28,39.5]){for(let x=-11;x<=12;x+=3.7){if(end>0&&Math.abs(x)<4.3)continue;box(g,x,2.25,end+.17*(end<0?1:-1),2.65,3.9,.12,'#36515a');box(g,x,2.25,end+.27*(end<0?1:-1),.065,3.9,.04,trim)}}
 // A single wall treatment frames the departures desk at the end of the promenade.
 for(let j=-15;j<=15;j++)box(g,j*.37,3.0,-27.52,.17,5.75,.14,j%2?'#526d70':'#607b7d');
 box(g,0,3.86,-27.37,8.3,1.12,.12,'#304b50');
 sign(g,'PRESTIEGE COUNTRY CLUB',0,3.86,-27.28,7.8,.85,'#304b50','#e2eee8');
 light(0,3.24,-27.26,8.28,.045,.065);
 for(const side of [-1,1]){
  for(const z of [-16.6,6.2,29.6]){
   galleryPlanter(g,side*5.93,z,z*.8);walk.walls.push([side*5.93,z,.58,.58]);
  }
  box(g,side*3.35,.14,-6,.68,.28,2.35,'#546c6c');box(g,side*3.35,.37,-6,.78,.16,2.52,'#829590');
  walk.walls.push([side*3.35,-6,.60,1.45]);
 }
 // Build each pane along the arc; cream transverse ribs cast a changing pattern down the gallery.
 const radius=6.8,rise=2.35,base=6.3,slices=14;
 for(let i=0;i<slices;i++){const a=Math.PI*i/slices,b=Math.PI*(i+1)/slices,x1=radius*Math.cos(a),x2=radius*Math.cos(b),y1=base+rise*Math.sin(a),y2=base+rise*Math.sin(b);
  const width=Math.hypot(x2-x1,y2-y1),tilt=Math.atan2(y2-y1,x2-x1);
  mesh(g,new T.BoxGeometry(width,.04,67.7),glass,(x1+x2)/2,(y1+y2)/2,5.9).rotation.z=tilt;
  box(g,x1,y1,5.9,.06,.08,67.7,'#bebfb1');
  for(let z=-28;z<40;z+=3.6)box(g,(x1+x2)/2,(y1+y2)/2,z,width+.04,.16,.12,cream).rotation.z=tilt;
 }
 const rings=[];
 const stone=material('#456569'),water=new T.MeshPhysicalMaterial({color:0x4c9aa9,roughness:.16,metalness:.22,clearcoat:.9,transmission:.12,thickness:.14});
 const basin=(r,h,y,m)=>mesh(g,new T.CylinderGeometry(r,r,h,80),m,0,y,-6);
 basin(2.02,.43,.215,stone);basin(1.89,.04,.444,water);
 const rim=mesh(g,new T.TorusGeometry(1.97,.075,12,80),material('#9ab4b5'),0,.46,-6);rim.rotation.x=Math.PI/2;
 const stream=new T.MeshPhysicalMaterial({color:0xb6e9ed,transparent:true,opacity:.78,roughness:.17});
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6,points=[];for(let j=0;j<=16;j++){
   const t=j/16,r=1.64-t*1.04;
   points.push(new T.Vector3(Math.cos(a)*r,.46+3.2*t*(1-t),-6+Math.sin(a)*r));
  }
  mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(points),18,.023,6,false),stream,0,0,0);
 }
 const droplets=new T.InstancedMesh(new T.SphereGeometry(.016,7,5),new T.MeshPhysicalMaterial({color:'#a9dae1',roughness:.21,clearcoat:.9}),144);
 droplets.frustumCulled=false;g.add(droplets);
 const splash=new T.Object3D();
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6;
  mesh(g,new T.CylinderGeometry(.071,.083,.075,12),material('#59686b'),1.64*Math.cos(a),.466,-6+1.64*Math.sin(a));
 }
 for(let i=0;i<3;i++){const ring=mesh(g,new T.TorusGeometry(1,.009,6,60),new T.MeshBasicMaterial({color:'#b5dce0',transparent:true,depthWrite:false}),0,.472,-6);ring.rotation.x=Math.PI/2;rings.push(ring)}
 walk.walls.push([0,-6,2.22,2.22]);
 for(const [name,,,side,z,tone] of shops){
  const x=side*6.7;
  for(const k of [-1,1]){
   const dz=k*3.47,len=3.33;mesh(g,new T.BoxGeometry(.055,2.96,len),glass,x,1.56,z+dz);
   for(const e of [-1,1])box(g,x,1.52,z+dz+e*len/2,.075,3.05,.07,dark);
   box(g,x,.12,z+dz,.16,.24,len,dark);walk.walls.push([x,z+dz,.21,len/2+.16]);
  }
  box(g,x,3.51,z,.29,.89,10.5,tone);
  const plate=sign(g,name==='adidas'?name:name.toUpperCase(),x-side*.16,3.5,z,5.9,.72,tone);plate.rotation.y=-side*Math.PI/2;
  for(const offset of [-3.6,0,3.6])light(side*10,3.99,z+offset,5.7,.045,.075);
  if(name==='Nike'){
   const mark=mesh(g,new T.PlaneGeometry(1.65,.82),new T.MeshBasicMaterial({map:brandTexture('Nike'),transparent:true,depthWrite:false}),x-side*.18,3.51,z+side*3.48);mark.rotation.y=-side*Math.PI/2;
  }else if(name==='adidas'){
   for(let i=0;i<3;i++){const h=.19+i*.14;box(g,x-side*.18,3.40+h/2,z+side*(3.08+i*.16),.05,h,.11,'#f0f6f5').rotation.x=side*.34}
   for(let i=0;i<3;i++){const h=.78+i*.33;box(g,side*15.66,2.12,z+(i-1)*.55,.10,h,.32,'#e9f1ed').rotation.x=-.35}
   const word=sign(g,'adidas',side*15.56,1.09,z,3.1,.62,tone);word.rotation.y=-side*Math.PI/2;
  }
 }
 return t=>{
  for(let i=0;i<144;i++){
   const a=Math.floor(i/12)*Math.PI/6,u=(t*1.28+i%12/12+Math.floor(i/12)*.31)%1;
   const r=1.64-u*1.04,spread=Math.sin(i*17.2+t*6)*u*.055;
   splash.position.set(Math.cos(a+spread)*r,.476+3.2*u*(1-u),-6+Math.sin(a+spread)*r);
   splash.scale.setScalar(.63+(i%4)*.17);splash.updateMatrix();droplets.setMatrixAt(i,splash.matrix);
  }
  droplets.instanceMatrix.needsUpdate=true;
  rings.forEach((ring,i)=>{const phase=(t*.55+i/3)%1;ring.scale.setScalar(.60+phase*1.24);ring.material.opacity=(1-phase)*.29});
 };
}
