import {northernResidents,northernScenery,lakeWater} from './uptown.js?v=north1';
import {buildMetro,blocksAt,metroResidents,metroWater} from './metro.js?v=north1';
import {coastBounds,discover} from './coast.js?v=north1';
import {buildMansion,mansionObstacle} from './mansion.js?v=estatehouse1';
import {driveStep} from './village-motion.js?v=village2';
import {vehicles} from './vehicles.js?v=showroom1';
import {EngineSound,roadsideGrass} from './village-detail.js?v=motors1';
import {homes,homePlotX} from './club-life.js?v=village2';
import {finish} from './interior-finishes.js?v=village1';
import {SlidingEntrance} from './club-fixtures.js?v=metro1';
import {VillageShops} from './village-shops.js?v=north1';
import {roadX,branchSurface,clearOfVillage,makeStreets,regionalRoads} from './village-roads.js?v=north1';
export {roadX} from './village-roads.js?v=north1';
import {furnishHome} from './residence.js?v=estatehouse1';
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
function building(g,x,z,large,tier=0){
 const w=large?42:9,d=large?12:7,h=large?6.8:3.6;
 const walls=textured(large?'#a3937a':homes[tier].tone,'shingle',large?8:3,2),roof=textured('#514e49','shingle',6,3),trim='#f3ead6',glass='#314c54',front=z+d/2;
 if(large){
  const opening=5.86;
  for(const k of [-1,1])box(g,x+k*(w+opening)/4,h/2,z,(w-opening)/2,h,d,walls);
  box(g,x,(h+3.27)/2,z,opening,h-3.27,d,walls);
  box(g,x,1.55,front-3.5,opening,3.1,.15,'#576d6b');
  box(g,x,.16,front-1.75,opening,.32,3.5,'#c4c1ad');
 }
 else {
  box(g,x,h/2,z-d/2,w,h,.19,walls);
  for(const side of [-1,1]){
   box(g,x+side*(w/2-.09),h/2,z,.19,h,d,walls);
   box(g,x+side*(w/4+.46),h/2,front,w/2-.92,h,.19,walls);
  }
  box(g,x,3.18,front,1.84,.84,.19,walls);
 }
 if(!large&&tier){
  for(const side of [-1,1]){
   box(g,x+side*5.12,1.23,z,1.3,2.46,5.2,walls);
   box(g,x+side*5.12,2.54,z,1.55,.22,5.55,roof);
  }

 }
 const pitch=.52,rise=d/2*Math.tan(pitch);
 for(const side of [-1,1])box(g,x,h+rise/2,z+side*d/4,w+.75,.22,(d/2+.6)/Math.cos(pitch),roof).rotation.x=side*pitch;
 for(const end of [-1,1])gable(g,x+end*(w/2-.10),h,z,d,rise,.20,walls).rotation.y=Math.PI/2;
 const window=(cx,cy,cz,width,height)=>{
  box(g,cx,cy,cz,width+.16,height+.15,.12,trim);box(g,cx,cy,cz+.09,width,height,.08,glass);
  box(g,cx,cy,cz+.16,.065,height,.055,trim);box(g,cx,cy,cz+.16,width,.065,.055,trim);
 };
 const n=large?16:4;
 for(let i=0;i<n;i++){const wx=x+(i+.5)*w/n-w/2;if(Math.abs(wx-x)>(large?3.55:1.75))window(wx,1.85,front+.03,large?1.4:1.12,1.9);if(large)window(wx,5.45,front+.03,1.3,1.52)}
 const pw=large?w+3:w+1,ph=large?3.55:2.85,pd=large?3.45:2.1;
 box(g,x,.18,front+pd/2,pw,.36,pd,trim);box(g,x,ph,front+pd/2,pw+.4,.27,pd+.55,trim);
 for(let i=0;i<(large?15:4);i++){const px=x+(i/((large?15:4)-1)-.5)*(pw-.6);if(Math.abs(px-x)<1.35)continue;
  box(g,px,ph/2,front+pd-.23,.21,ph,.21,trim);box(g,px,.35,front+pd-.23,.38,.67,.38,trim)}
 for(let i=0;i<3;i++)box(g,x,.045+i*.055,front+pd+.9-i*.35,4.5-i*.2,.1+i*.10,.62,trim);
 if(large){
  for(const dx of [-13,0,13]){const fw=dx?5.8:7.5;gable(g,x+dx,h-.42,front-.4,fw,2.7,2.5,walls);for(const k of [-1,1])box(g,x+dx+k*fw/4,h+.96,front-.4,Math.hypot(fw/2,2.7)+.4,.20,3.1,roof).rotation.z=-k*Math.atan2(2.7,fw/2);window(x+dx,h+.45,front+1,1.35,1.45)}
  for(const dx of [-16,12])box(g,x+dx,h+2.4,z-1,1.05,4.2,1.3,'#8d7059');
  for(const side of [-1,1]){box(g,x+side*15,.68,front+pd+.5,16,1.3,.85,'#4b6141');const fx=x+side*22;box(g,fx,5,front+4,.1,10,.1,'#d7d6c6');box(g,fx+1.2,9.15,front+4,2.4,1.15,.04,side<0?'#314963':'#9e5c49')}
 }
}
function estateLawn(){
 const map=new T.TextureLoader().load(new URL('../assets/course/cut-grass.webp',import.meta.url).href);
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(105,120);map.anisotropy=8;map.colorSpace=T.SRGBColorSpace;
 return new T.MeshStandardMaterial({map,color:0xb6c393,roughness:.96});
}
function road(g){
 const verts=[],uv=[],idx=[];for(let i=0;i<=160;i++){const z=75-i,x=roadX(z);for(const side of [-1,1]){verts.push(x+side*5.25,.035,z);uv.push(side<0?0:1,i/160)}if(i){const a=i*2;idx.push(a-2,a-1,a,a,a-1,a+1)}}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();part(g,geo,textured('#6e6c65','stone',3,38),0,0,0);
 for(let i=0;i<150;i+=3){const z=68-i,x=roadX(z);for(const side of [-1,1]){if(branchSurface(x+side*5.3,z,1.5))continue;box(g,x+side*5.3,.06,z,.18,.12,3.1,'#c4bba4').rotation.y=Math.atan2(roadX(z+1)-x,1)}}
}
export function wheel(g,x,y,z,r){
 const pivot=new T.Group();pivot.position.set(x,y,z);g.add(pivot);
 part(pivot,new T.CylinderGeometry(r,r,.22,24),mat('#25272a'),0,0,0).rotation.z=Math.PI/2;
 const side=Math.sign(x),face=side*.12;part(pivot,new T.CylinderGeometry(r*.67,r*.67,.045,24),mat('#67707a',.48),face,0,0).rotation.z=Math.PI/2;
 for(let j=0;j<5;j++){const a=j*Math.PI*2/5;box(pivot,face+side*.027,Math.cos(a)*r*.29,Math.sin(a)*r*.29,.035,r*.55,r*.095,'#d2d7d8').rotation.x=a}
 return pivot;
}
export function car(spec=vehicles.club,options=spec){
 const g=new T.Group(),paint=mat(options.color,.40),windows=mat('#263b48',.24),dark='#182227';
 const sculpted=['wedge','sculpted','stingray'].includes(spec.style);
 const longHood=['longhood','muscle','coupe'].includes(spec.style);
 const cabin=longHood?.44:sculpted?-.20:0;
 const hood=sculpted?.83:spec.style==='gt3'?.95:1.08;
 const rear=sculpted?.94:1.05;
 const half=spec.body/2;
 function shell(points,width,material,canopy=false){
  const shape=new T.Shape();shape.moveTo(-points[0][0],points[0][1]);
  for(let i=1;i<points.length;i++){
   const [z,y]=points[i],next=points[(i+1)%points.length];
   shape.quadraticCurveTo(-z,y,-(z+next[0])/2,(y+next[1])/2);
  }
  shape.closePath();
  const geo=new T.ExtrudeGeometry(shape,{depth:width,bevelEnabled:true,bevelThickness:.09,bevelSize:.075,bevelSegments:4,curveSegments:6});
  geo.rotateY(Math.PI/2);geo.translate(-width/2,0,0);
  const pos=geo.attributes.position;
  for(let i=0;i<pos.count;i++){
   const z=pos.getZ(i),y=pos.getY(i);
   const taper=1-Math.max(0,Math.abs(z)/2.24-.6)*(sculpted?.35:.23);
   const rake=canopy?1-Math.max(0,y-hood)*.39:1;
   pos.setX(i,pos.getX(i)*taper*rake);
  }
  geo.computeVertexNormals();part(g,geo,material,0,0,0);
 }
 shell([[-2.19,.46],[-2.23,.69],[-2.02,hood-.10],[-1.45,hood],[-.75,hood],[.82,rear],[1.78,rear],[2.20,.84],[2.20,.46],[-2.19,.46]],spec.body-.12,paint);
 shell([[-1.10+cabin,hood-.06],[-.54+cabin,spec.roof],[.44+cabin,spec.roof],[1.38+cabin,rear-.07],[-1.10+cabin,hood-.06]],spec.body*.77,windows,true);
 box(g,0,spec.roof-.015,cabin,half*(sculpted?1.16:1.22),.07,.66,paint);
 const chrome='#adb6bb',white='#fff4d1',red='#e7584f';
 for(const side of [-1,1]){
  const x=side*half;
  box(g,x*.98,.88,cabin-.60,.24,.105,.21,paint);
  box(g,x*.96,.57,.20,.05,.12,2.31,dark);
  box(g,x*.98,.85,cabin+.37,.035,.026,.18,chrome);
  if(sculpted)box(g,x*.982,.73,.84,.047,.24,.55,dark).rotation.x=.25;
  const lampX=side*half*.70;
  if(spec.style==='gt3'){
   const lamp=part(g,new T.SphereGeometry(.127,14,8),mat(white),lampX,.89,-1.95);lamp.scale.set(.87,.60,1);
  }else{
   const socket=box(g,lampX,hood-.105,-2.05,.42,.102,.14,spec.style==='sculpted'?dark:white);
   socket.rotation.y=side*(sculpted?.27:.12);
   if(sculpted)box(g,lampX,hood-.077,-2.104,.31,.025,.06,white).rotation.y=side*.28;
  }
  if(spec.style==='gtr'){
   for(const offset of [-.08,.08])part(g,new T.CylinderGeometry(.061,.061,.029,16),mat(red),lampX+offset,.79,2.13).rotation.x=Math.PI/2;
  }else if(spec.style==='muscle'){
   for(const offset of [-.13,0,.13])box(g,lampX+offset,.79,2.136,.069,.126,.04,red);
  }else{
   box(g,lampX,.79,2.135,.42,.055,.043,red).rotation.y=-side*.09;
  }
  const tips=['muscle','gtr','coupe'].includes(spec.style)?[-.06,.06]:[0];
  for(const offset of tips)part(g,new T.CylinderGeometry(.043,.048,.16,12),mat(chrome,.6),side*.54+offset,.46,2.10).rotation.x=Math.PI/2;
 }
 if(['wedge','gt3'].includes(spec.style)){
  const height=spec.style==='gt3'?1.27:1.10;
  for(const side of [-1,1])box(g,side*.43,(height+rear)/2,1.83,.052,height-rear,.16,dark);
  box(g,0,height,1.83,spec.body*.84,.048,.29,paint);
 }
 if(spec.style==='coupe'){
  for(const side of [-1,1]){
   box(g,side*.205,.69,-2.13,.34,.33,.16,chrome);
   box(g,side*.205,.69,-2.226,.27,.277,.05,dark);
  }
 }else{
  const tall=spec.style==='longhood',width=tall?.89:sculpted?1.34:1.10;
  box(g,0,tall?.68:.57,-2.19,width,tall?.32:.15,.084,dark);
  if(tall)for(let i=-5;i<=5;i++)box(g,i*.07,.68,-2.242,.018,.288,.028,chrome);
 }
 box(g,0,.66,2.18,.42,.10,.04,'#e4ddc6');
 const wheels=[];for(const x of [-spec.body/2,spec.body/2])for(const z of [-1.42,1.39])wheels.push(wheel(g,x,.37,z,.37));
 if(options.wheels)for(const w of wheels)for(const mesh of w.children.slice(1))mesh.material=mat('#c7a35c',.6);
 return {g,wheels};
}
export class Estate{
 constructor(walk,{sign,display}){
  this.walk=walk;this.mode='foot';this.scene=new T.Scene();this.scene.background=new T.Color('#b5cbd1');this.scene.fog=new T.FogExp2('#d4c9b3',.0065);
  const sky=new T.Mesh(new T.SphereGeometry(188,36,18),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{night:{value:0},wet:{value:0}},vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 dir;uniform float night;uniform float wet;
   float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float noise(vec2 p){vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(a),h(a+vec2(1,0)),f.x),mix(h(a+vec2(0,1)),h(a+1.),f.x),f.y);}
   void main(){vec3 d=normalize(dir);vec2 u=d.xz/max(.07,d.y)*2.;float n=.55*noise(u)+.3*noise(u*2.)+.15*noise(u*4.);vec3 col=mix(vec3(.88,.72,.52),vec3(.30,.55,.76),smoothstep(-.04,.65,d.y));col=mix(col,vec3(.94,.86,.75),smoothstep(.46,.74,n)*smoothstep(.01,.18,d.y)*.74);col=mix(col,vec3(.37,.44,.49),wet*.78);col=mix(col,vec3(.014,.028,.073),night*.93);gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
   }` }));sky.frustumCulled=false;this.sky=sky;this.scene.add(sky);
  const g=new T.Group();this.scene.add(g);this.scene.add(new T.HemisphereLight(0xfff1d9,0x777855,1.9));const sun=new T.DirectionalLight(0xffdfa9,2.6);sun.position.set(-27,36,21);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-29,right:29,top:29,bottom:-29,near:.5,far:110});sun.shadow.normalBias=.032;this.sun=sun;this.scene.add(sun,sun.target);
  box(g,174,-.20,-310,575,.34,830,estateLawn());road(g);
  box(g,-6,.015,65,22,.06,14,'#c7bda7');box(g,0,.02,-79,25,.08,15,'#c3b8a6');
  this.lots=Array.from({length:4},(_,i)=>{
   const variants=homes.map((_,tier)=>{const house=new T.Group();if(tier===2)buildMansion(house,{box,part,mat});else building(house,0,0,false,tier);house.position.set(homePlotX(i),0,64);house.scale.set(homes[tier].width,1,homes[tier].depth);house.visible=false;this.scene.add(house);return house});
   return variants;
  });
  this.lots[0][0].visible=true;building(g,0,-100,true);
  this.door=new SlidingEntrance(this.scene,0,-93.9,.36);
  box(g,0,.335,-95.70,5.70,.035,3.42,finish('tile',3,2));
  box(g,0,.362,-94.78,2.95,.024,1.55,'#536968');
  for(const k of [-1,1]){box(g,k*2.65,1.62,-95.69,.13,2.55,3.3,finish('oak',2,1));box(g,k*1.73,2.99,-95.65,.12,.06,2.95,'#f4dfad')}
  for(let j=-11;j<=11;j++)box(g,j*.22,1.60,-97.36,.13,2.58,.07,j%2?'#807765':'#978773');
  sign(g,'MEMBERS ENTRANCE',0,1.92,-97.30,3.64,.54,'#354f4a','#efe9cf');
  box(g,169,-.025,-31,35,.06,144,'#4496a3');
  box(g,151,.003,-31,8,.034,140,'#d6c7a2');
  box(g,146,.046,-31,2.7,.046,70,'#ada68b');
  for(let z=-64;z<=3;z+=4)box(g,147,.43,z,.10,.78,.10,'#586563');
  box(g,147,.79,-31,.085,.069,69,'#586563');
  sign(g,'BREAKWATER COAST',79,2.1,-17,6,.68,'#345761','#f3ebd9');
  box(g,79,1,-17,.15,2,.17,'#4e5754');
  buildMetro(g,{box,sign});
  northernScenery(g,{box,part,mat,sign,three:T});
  makeStreets(g,{box,part,mat,sign});
  this.village=new VillageShops(this,g,{box,part,mat,sign,display});
  this.storeLights=[new T.PointLight(0xffe6b7,32,15,2),new T.PointLight(0xe8f2ef,26,15,2)];this.scene.add(...this.storeLights);
  box(g,0,.03,-89,5,.10,10,'#c8bda5');
  // Trim and flagstone outline the motor court before the front steps.
  for(const side of [-1,1]){box(g,side*12.45,.09,-79,.24,.19,15,'#b8b09d');box(g,side*8.0,.09,-86.5,8.9,.18,.25,'#b8b09d')}
  for(let z=-84;z<-72;z+=2.8)box(g,8.9,.067,z,4.7,.025,.08,'#eeebd8');
  for(const side of [-1,1])for(let i=0;i<12;i++){const z=55-i*11,x=roadX(z)+side*(8+i%3);if(!clearOfVillage(x,z))continue;box(g,x,1.3,z,.13,2.6,.13,'#414743');box(g,x,2.68,z,.44,.36,.44,'#f2dfab')}
  bake(g);
  const trees=[];for(let i=0;i<180;i++){const z=92-(i%90)*2.5,x=(i%2?-1:1)*(14+((i*47)%37));if(!clearOfVillage(x,z)||(z<-68&&Math.abs(x)<30)||(z>56&&z<72&&x<12))continue;trees.push([x,z,7+(i*7)%8,(i*.618)%1])}
  plantTrees({root:g,groundHeight:()=>0,treeContact:{add(){}}},trees,'oak');
  this.houseLight=new T.PointLight(0xffdfab,38,12);this.houseLight.position.set(-12,2.7,64);this.scene.add(this.houseLight);
  this.drops=new Float32Array(360*6);this.rainSeeds=Array.from({length:360},()=>[Math.random()*23-11.5,Math.random()*14,Math.random()*23-11.5]);
  const rainGeo=new T.BufferGeometry();rainGeo.setAttribute('position',new T.BufferAttribute(this.drops,3));
  this.rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0xbcd2e1,transparent:true,opacity:.53,depthWrite:false}));this.rain.frustumCulled=false;this.scene.add(this.rain);
  roadsideGrass(g,(x,z)=>Math.abs(x-roadX(z))>6.1&&clearOfVillage(x,z)&&!(z>54||z<-70));
  this.traffic=Object.values(vehicles).slice(1).map((spec,i)=>{const auto=car(spec);auto.g.position.set(12+i*2.8,0,60-i*.1);this.scene.add(auto.g);return auto});
  this.regionalTrafficPaths=regionalRoads.filter(road=>!road.lot).map(road=>new T.CatmullRomCurve3(road.route));
  this.engine=new EngineSound();
  Object.values(vehicles).slice(1,5).forEach((spec,i)=>{
   const display=car(spec).g;display.position.set(39+i*4,0,42.8);display.rotation.y=Math.PI;this.scene.add(display);
  });
  this.garageDisplay=new T.Group();this.scene.add(this.garageDisplay);
  this.neighbors=[
   {x:8,z:-83,name:'Morgan',line:'Course departures are inside the clubhouse. Pick up your bag at Member Lockers first.'},
   {x:42,z:9,name:'Sam',line:'The market stocks food for your next round and biscuits for your dog.'},
   {x:39,z:55,name:'Avery',line:'Buy your car at Prestiege Motors, then pick its paint and wheels at Club Garage.'},
   {x:-40,z:14,name:'Jordan',line:'Your owned cars stay in the garage. Select one to make it your active ride.'}
  ];
  this.neighbors.push(...metroResidents(),...northernResidents());
  for(const [i,n] of this.neighbors.entries()){
   const colors=['#647f88','#a86d58','#6b805d','#6d6583','#a39b68'];
   const skins=['#bc8e71','#925f48','#dbab85','#704a3b'];
   n.actor=walk.staff.post(this.scene,n.x,n.z,n.name,i%2?'female':'male',colors[i%colors.length],skins[i%skins.length],'talk',true);
   if(n.patrol)n.actor.patrol={x:n.x,z:n.z,radius:n.patrol,phase:n.phase};
  }
  const auto=car();this.car=auto.g;this.wheels=auto.wheels;this.scene.add(this.car);this.car.position.set(0,0,65);
  this.home=furnishHome(this.scene,box,part,mat);this.pos=new T.Vector3(-12,.075,64.9);this.walk.viewYaw=Math.PI;this.yaw=0;this.speed=0;this.steering=0;
 }
 showGarage(cars,active){
  const stamp=JSON.stringify([cars,active]);if(stamp===this.garageStamp)return;
  this.garageDisplay.traverse(mesh=>mesh.geometry?.dispose());this.garageDisplay.clear();
  Object.keys(vehicles).filter(id=>cars[id]&&id!==active).forEach((id,i)=>{
   const parked=car(vehicles[id],cars[id]).g;parked.position.set(-53+3.8*(i%4),0,2.6+5.1*Math.floor(i/4));parked.rotation.y=Math.PI;this.garageDisplay.add(parked);
  });
  this.garageStamp=stamp;
 }
 selectVehicle(id,options){
  const stamp=JSON.stringify([id,options]);if(this.vehicleStamp===stamp)return;
  const spec=vehicles[id]||vehicles.club,auto=car(spec,options||spec),old=this.car;
  auto.g.position.copy(old.position);auto.g.rotation.copy(old.rotation);this.scene.add(auto.g);old.removeFromParent();
  old.traverse(mesh=>mesh.geometry?.dispose());
  this.car=auto.g;this.wheels=auto.wheels;this.vehicleStamp=stamp;this.carSpeed=spec.speed;
 }
 setLife(tier,time,profiles){
  this.life=time;this.village.closed=time.night;
  const layouts=[tier,...[...profiles.entries()].sort(([a],[b])=>String(a).localeCompare(String(b))).map(([,data])=>JSON.parse(data).home??0)];
  if(this.homePlots?.[0]!==tier){
   const old=this.homeLayout||homes[0],layout=homes[tier]||homes[0];
   if(this.inside()){this.pos.x=-12+(this.pos.x+12)*layout.width/old.width;this.pos.z=64+(this.pos.z-64)*layout.depth/old.depth}
   this.homeLayout=layout;this.home.setLayout(tier,layout);this.walk.lastMode=null;
  }
  this.homePlots=layouts;
  this.lots.forEach((lot,i)=>lot.forEach((house,j)=>{house.visible=layouts[i]===j}));
 }
 neighbor(){
  return this.neighbors.find(n=>Math.hypot(this.pos.x-(n.actor?.x??n.x),this.pos.z-(n.actor?.z??n.z))<2.4);
 }
 homeStation(){
  if(!this.inside())return;
  const stations=[[-11.62,61.78,'fridge','Open fridge'],[-9.6,63.35,'sleep','Bed'],[-14.5,65.95,'tv','Toggle TV'],[-9,65.42,'dog','Visit your dog']];
  const found=stations.find(([x,z])=>Math.hypot((this.pos.x+12)/(this.homeLayout?.width??1)-12-x,(this.pos.z-64)/(this.homeLayout?.depth??1)+64-z)<1.25);
  if(found)return {id:found[2],label:found[3]};
 }
 inside(){return Math.abs(this.pos.x+12)<(this.homePlots?.[0]===2?5.73:4.5)*(this.homeLayout?.width??1)&&Math.abs(this.pos.z-64)<3.5*(this.homeLayout?.depth??1)}
 nearDog(){return this.inside()&&Math.hypot(this.pos.x+9,this.pos.z-65.42)<1.55}
 canWalk(x,z){
  if(x<coastBounds.west||x>coastBounds.east||z<coastBounds.north||z>coastBounds.south||lakeWater(x,z)||metroWater(x,z)||!this.village.canWalk(x,z))return false;
  if(z<-90.12&&z>-107&&Math.abs(x)<22&&(Math.abs(x)>1.13||z<-93.63&&!this.door.allows(x)))return false;
  if(x>146&&z>-103&&z<42)return false;
  if(z<-90.04&&z>-90.85&&Math.abs(x)>1.5&&Math.abs(x/3.17-Math.round(x/3.17))<.12)return false;
  for(let i=1;i<(this.homePlots?.length||1);i++){
   const layout=homes[this.homePlots[i]]||homes[0];
   if(Math.abs(x-homePlotX(i))<(this.homePlots[i]>0?6.05:4.78)*layout.width&&Math.abs(z-64)<3.80*layout.depth)return false;
  }
  x=(x+12)/(this.homeLayout?.width??1)-12;
  z=(z-64)/(this.homeLayout?.depth??1)+64;
  if(this.homePlots?.[0]===2&&mansionObstacle(x+12,z-64))return false;
  if(this.homePlots?.[0]===1&&Math.abs(x+12)>4.28&&Math.abs(x+12)<6.04&&Math.abs(z-64)<2.83)return false;
  const dx=Math.abs(x+12);
  const sideWall=Math.abs(dx-4.4)<.30&&z>60.3&&z<67.8;
  const endWall=dx<4.6&&(Math.abs(z-60.5)<.27||(Math.abs(z-67.5)<.27&&dx>.76));
  const furniture=(Math.abs(x+11.62)<.47&&z<61.63&&z>60.5)||(Math.abs(x+9.5)<.75&&Math.abs(z-64.12)<1.10)||(x<-14.45&&x>-16.2&&z>60.75&&z<64.2)||(Math.abs(x+13.1)<.66&&Math.abs(z-62.5)<.99)||(x>-10.6&&x<-7.8&&z>60.65&&z<62);
  return !furniture&&(this.homePlots?.[0]===2||!sideWall&&!endWall);
 }
 get driving(){return this.mode==='drive'}
 nearCar(){return this.pos.distanceTo(this.car.position)<3.6}
 atDoor(){return Math.abs(this.pos.x)<1.13&&this.pos.z<-92.65&&this.door.allows(this.pos.x)}
 interact(){
  if(this.driving){if(Math.abs(this.speed)>.65)return;this.speed=0;this.mode='foot';this.walk.viewYaw=this.walk.facing=this.yaw;this.walk.motionKey='';const v=new T.Vector3(-1.9,0,0).applyAxisAngle(new T.Vector3(0,1,0),this.yaw);this.pos.copy(this.car.position).add(v);return}
  const station=this.village.station(this.pos);if(station)return station;
  const home=this.homeStation();if(home)return home;
  const neighbor=this.neighbor();if(neighbor)return {...neighbor,id:'neighbor'};
  if(this.atDoor()){discover('prestiege');this.walk.enterArcade();return}
  if(this.nearCar()){this.mode='drive';this.walk.keys.clear()}
 }
 allowed(x,z){return branchSurface(x,z,-1.25)||z>=-84.7&&z<73&&(Math.abs(x-roadX(z))<4.45||(z<-71&&Math.abs(x)<11)||(z>58&&x>-5.5&&x<4.8))}
 canDrive(x,z){
  if(x<coastBounds.west+1||x>coastBounds.east-1||z<coastBounds.north+1||z>75||lakeWater(x,z)||metroWater(x+1,z)||blocksAt(x,z,1)||Math.abs(x)<22&&z<-87&&z>-109||x>144&&z>-104&&z<43||this.village.buildingAt(x,z))return false;
  if((this.homePlots||[0]).some((tier,i)=>{
   const layout=homes[tier]||homes[0];
   return Math.abs(x-homePlotX(i))<6*layout.width+.7&&Math.abs(z-64)<4.1*layout.depth+1;
  }))return false;
  return !this.traffic.some(({g})=>g.visible&&Math.abs(x-g.position.x)<1.9&&Math.abs(z-g.position.z)<4.2);
 }
 tick(dt,active){
  const walk=this.walk,k=walk.keys,pressed=(a,b)=>active&&(k.has(a)||k.has(b));
  const pad=active?walk.controller:null;
  const forward=(pad?.throttle||0)+Number(pressed('KeyW','ArrowUp'))-Number(pressed('KeyS','ArrowDown')),side=(pad?.lx||0)+Number(pressed('KeyD','ArrowRight'))-Number(pressed('KeyA','ArrowLeft'));
  const a=walk.lobby.local,cam=walk.lobby.camera,focus=this.driving?this.car.position:this.pos;
  const shop=this.village.buildingAt(focus.x,focus.z);
  this.storeLights.forEach((l,i)=>{l.visible=!!shop;if(shop)l.position.set(shop.x+(i?1:-1)*shop.w*.22,3.50,shop.z+(i?1.1:-1.4))});
  this.door.update(dt,focus.x,focus.z);
  for(const place of this.village.locations)place.door.update(dt,focus.x,focus.z);
  walk.staff.update(this.scene,focus,dt);
  this.sun.target.position.set(focus.x,0,focus.z);this.sun.position.set(focus.x-27,36,focus.z+21);
  if(this.driving){
   const grass=!this.allowed(focus.x,focus.z);
   const motion=driveStep(this.speed,this.steering,T.MathUtils.clamp(forward,-1,1),T.MathUtils.clamp(side,-1,1),!active||k.has('Space')||pad?.brake,grass,this.carSpeed||17,dt);
   this.speed=motion.speed;this.steering=motion.steering;this.yaw+=motion.yawDelta;
   const dist=this.speed*dt,nx=focus.x-Math.sin(this.yaw)*dist,nz=focus.z-Math.cos(this.yaw)*dist;
   if(this.canDrive(nx,nz)){
    this.car.position.set(nx,0,nz);this.wheels.forEach(w=>w.rotation.x-=dist/.37);
   }else this.speed=0;
   this.wheels.forEach(w=>{if(w.position.z<0)w.rotation.y=-this.steering});
   this.car.rotation.y=this.yaw;a.root.visible=false;
   walk.followCamera(focus,this.yaw,5.6,dt,null,.18);
   walk.syncPose(dt,focus,false,true,true);
  }else{
   const {x,z}=walk.motion(dt,active);const step=dt*(walk.sprinting()?8:4.8),nx=this.pos.x+x*step,nz=this.pos.z+z*step;
   if(this.canWalk(nx,this.pos.z))this.pos.x=nx;
   if(this.canWalk(this.pos.x,nz))this.pos.z=nz;
   if(this.pos.z<-94.04&&this.pos.z>-95&&Math.abs(this.pos.x)<1.14){discover('prestiege');walk.enterArcade(true);return}
   const porch=this.pos.z<-89.4&&this.pos.z>-96&&Math.abs(this.pos.x)<22;
   const location=this.village.buildingAt(this.pos.x,this.pos.z);
   if(location?.id&&discover(location.id)){const status=document.getElementById('walkStatus');status.textContent='Discovered '+location.name;}
   this.pos.y=location ? .12 : .075;
   if(porch)this.pos.y=.075+.29*T.MathUtils.smoothstep(-this.pos.z,89.4,90.8);
   this.home.animate(walk.time,this.home.greetUntil>performance.now());
   const moving=!!(x||z);if(moving)walk.face(a.root,x,z,dt);
   if(a.root.parent!==this.scene)this.scene.add(a.root);a.root.position.copy(this.pos);a.club.visible=false;const clip=moving?(walk.sprinting()&&a.actions.has('run')?'run':'walk'):'idle';a.animate(clip,a.actions.has(clip)&&!a.actions.get(clip).isRunning());a.update(dt);a.root.visible=!!a.model&&!!a.actions.get(a.mode)?.time;
   const sn=Math.sin(walk.viewYaw),cs=Math.cos(walk.viewYaw);
   walk.holdPurchase(a);
   let back=this.inside()?2.3:location?3.4:5.4;
   for(let d=.18;d<back;d+=.18){if(!this.canWalk(this.pos.x+sn*d,this.pos.z+cs*d)){back=Math.max(.14,d-.17);break}}
   cam.position.copy(this.pos).add(new T.Vector3(sn*back,1.78+back*Math.sin(walk.lookPitch),cs*back));cam.lookAt(this.pos.x-sn,1.65-.8*Math.sin(walk.lookPitch),this.pos.z-cs);
   walk.syncPose(dt,this.pos,moving,true);
  }
  const night=!!this.life?.night,wet=!!this.life?.rain;
  this.sky.material.uniforms.night.value=Number(night);this.sky.material.uniforms.wet.value=Number(wet);
  this.sun.intensity=night?.18:wet?1.2:2.6;
  this.scene.children.find(o=>o.isHemisphereLight).intensity=night?.40:wet?1.45:1.9;
  this.scene.fog.color.set(night?'#152238':wet?'#8a9ba6':'#d4c9b3');
  this.houseLight.visible=night||wet;
  this.rain.visible=wet&&!this.inside()&&!shop;
  if(this.rain.visible){
   for(const [i,[x,y,z]] of this.rainSeeds.entries()){
    const height=(y+140-(walk.time*13)%14)%14;
    this.drops.set([focus.x+x,height,focus.z+z,focus.x+x+.094,height-.47,focus.z+z+.035],i*6);
   }
   this.rain.geometry.attributes.position.needsUpdate=true;
  }
  this.engine.update(this.speed,this.driving&&document.querySelector('#soundBtn')?.textContent.includes('ON'));
  this.traffic.forEach((auto,i)=>{
   if(i>=4&&this.regionalTrafficPaths.length){
    const path=this.regionalTrafficPaths[i%this.regionalTrafficPaths.length];
    const phase=(walk.time*(.025+i*.001)+i*.187)%2;
    const forwards=phase<1,u=forwards?phase:2-phase;
    const point=path.getPointAt(u),tangent=path.getTangentAt(u).multiplyScalar(forwards?1:-1);
    auto.g.position.set(point.x-tangent.z*2.45,0,point.z+tangent.x*2.45);
    auto.g.rotation.y=Math.atan2(-tangent.x,-tangent.z);
    auto.g.visible=auto.g.position.distanceToSquared(focus)>10;
    auto.wheels.forEach(w=>w.rotation.x-=dt*5.5/.37);
    return;
   }
   const z=57-(walk.time*(3.1+i*.25)+i*34)%126;
   auto.g.position.set(roadX(z)+2.75,0,z);auto.g.rotation.y=Math.atan2(roadX(z+.1)-roadX(z-.1),.2);
   auto.g.visible=Math.abs(z-focus.z)>3.4||Math.abs(auto.g.position.x-focus.x)>2.0;
   auto.wheels.forEach(w=>w.rotation.x-=dt*(3.1+i*.25)/.37);
  });
  this.sky.position.copy(cam.position);this.sky.scale.setScalar(.87);
  const label=this.driving?(Math.abs(this.speed)<.65?'Exit car':null):this.homeStation()?.label||(this.neighbor()?'Talk to '+this.neighbor().name:null)||(this.atDoor()?'Enter clubhouse':this.village.station(this.pos)?.label||(this.nearCar()?'Get in car':null));
  walk.actions.hint(label?{label}:null,walk.hasBag,walk.basket.size);
  if(this.inside())document.getElementById('walkStatus').textContent=this.home.greetUntil>performance.now()?'Your dog wags its tail.':'Walk out the front door to reach your car.';
  else if(this.wasInside)document.getElementById('walkStatus').textContent='';
  this.wasInside=this.inside();
 }
}
