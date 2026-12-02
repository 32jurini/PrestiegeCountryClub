import * as T from 'three';

// Public gallery, display windows and the barrel-vaulted glass roof share the playable floor plan.
export function fitAtrium(g,walk,{box,mesh,material,sign,display,shops,catalog}){
 const cream='#cbd4d5',trim='#829b9a',dark='#343d42',glass=new T.MeshStandardMaterial({color:0xb8e4e4,transparent:true,opacity:.20,metalness:.15,roughness:.12,depthWrite:false,side:T.DoubleSide});
 const glow=new T.MeshBasicMaterial({color:0xe2f5f6});
 const light=(x,y,z,w,h,d)=>mesh(g,new T.BoxGeometry(w,h,d),glow,x,y,z);
 for(const side of [-1,1]){
  box(g,side*14,3.1,-6,.30,6.2,44,cream);
  box(g,side*10.3,4.25,-6,7.4,.36,44,'#a8b9ba');box(g,side*10.3,6.65,-6,7.4,.32,44,cream);
  box(g,side*6.7,4.37,-6,.17,.14,44,trim);light(side*6.73,4.05,-6,.09,.08,44);
  mesh(g,new T.BoxGeometry(.035,.97,44),glass,side*6.80,4.91,-6);box(g,side*6.8,5.42,-6,.065,.065,44,trim);
  for(let z=-27;z<16;z+=2.7){box(g,side*6.8,4.93,z,.05,1.02,.05,dark);box(g,side*13.75,5.55,z, .06,1.85,2.25,'#51656a')}
 }
 box(g,0,3.55,15.7,28,7.1,.28,cream);box(g,0,3.55,-28,28,7.1,.28,cream);
 for(const end of [-28,15.5]){for(let x=-11;x<=12;x+=3.7){box(g,x,2.25,end+.17*(end<0?1:-1),2.65,3.9,.12,'#36515a');box(g,x,2.25,end+.27*(end<0?1:-1),.065,3.9,.04,trim)}}
 // A single wall treatment frames the departures desk at the end of the promenade.
 for(let j=-15;j<=15;j++)box(g,j*.37,3.0,-27.52,.17,5.75,.14,j%2?'#526d70':'#607b7d');
 box(g,0,3.86,-27.37,8.3,1.12,.12,'#304b50');
 sign(g,'PRESTIEGE COUNTRY CLUB',0,3.86,-27.28,7.8,.85,'#304b50','#e2eee8');
 light(0,3.24,-27.26,8.28,.045,.065);
 for(const side of [-1,1]){
  box(g,side*3.35,.14,-6,.68,.28,2.35,'#546c6c');box(g,side*3.35,.37,-6,.78,.16,2.52,'#829590');
  walk.walls.push([side*3.35,-6,.60,1.45]);
 }
 // Build each pane along the arc; cream transverse ribs cast a changing pattern down the gallery.
 const radius=6.8,rise=2.35,base=6.3,slices=14;
 for(let i=0;i<slices;i++){const a=Math.PI*i/slices,b=Math.PI*(i+1)/slices,x1=radius*Math.cos(a),x2=radius*Math.cos(b),y1=base+rise*Math.sin(a),y2=base+rise*Math.sin(b);
  const width=Math.hypot(x2-x1,y2-y1),tilt=Math.atan2(y2-y1,x2-x1);
  mesh(g,new T.BoxGeometry(width,.04,43.7),glass,(x1+x2)/2,(y1+y2)/2,-6.1).rotation.z=tilt;
  box(g,x1,y1,-6.1,.06,.08,43.7,'#bebfb1');
  for(let z=-28;z<16;z+=3.6)box(g,(x1+x2)/2,(y1+y2)/2,z,width+.04,.16,.12,cream).rotation.z=tilt;
 }
 const jets=[],rings=[];
 const stone=material('#456569'),water=new T.MeshPhysicalMaterial({color:0x4c9aa9,roughness:.16,metalness:.22,clearcoat:.9});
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
 for(let i=0;i<5;i++){const a=i*2.4;jets.push(mesh(g,new T.CylinderGeometry(.018,.068,1,10),stream,.19*Math.cos(a),1,-6+.19*Math.sin(a)))}
 for(let i=0;i<3;i++){const ring=mesh(g,new T.TorusGeometry(1,.009,6,60),material('#a1d1cf'),0,.472,-6);ring.rotation.x=Math.PI/2;rings.push(ring)}
 walk.walls.push([0,-6,2.22,2.22]);
 const photo=(file,w,h,x,y,z,side)=>{
  const tex=new T.TextureLoader().load('./assets/galleria/'+file+'.webp');tex.colorSpace=T.SRGBColorSpace;
  mesh(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}),x,y,z).rotation.y=-side*Math.PI/2;
 };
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
   const swoosh=new T.Shape();swoosh.moveTo(-.72,.06);swoosh.bezierCurveTo(-.94,-.28,-.66,-.34,-.32,-.23);swoosh.lineTo(.79,.22);swoosh.lineTo(-.34,-.06);swoosh.quadraticCurveTo(-.67,-.18,-.72,.06);
   const mark=mesh(g,new T.ShapeGeometry(swoosh),new T.MeshBasicMaterial({color:'#f4fbf9',side:T.DoubleSide}),x-side*.18,3.56,z+side*3.28);mark.rotation.y=-side*Math.PI/2;
   photo('nike-shop',3.45,2.36,side*13.16,2.15,z,side);
   photo('nike-facade',3.0,1.94,side*7.36,1.86,z-3.49,side);
  }else if(name==='adidas'){
   for(let i=0;i<3;i++){const h=.19+i*.14;box(g,x-side*.18,3.40+h/2,z+side*(3.08+i*.16),.05,h,.11,'#f0f6f5').rotation.x=side*.34}
   for(let i=0;i<3;i++){const h=.78+i*.33;box(g,side*13.13,2.12,z+(i-1)*.55,.10,h,.32,'#e9f1ed').rotation.x=-.35}
   const word=sign(g,'adidas',side*13.04,1.09,z,3.1,.62,tone);word.rotation.y=-side*Math.PI/2;
  }
 }
 return t=>{
  jets.forEach((j,i)=>{const h=1.05+.43*Math.sin(t*2.1+i);j.scale.y=h;j.position.y=.46+h/2});
  rings.forEach((r,i)=>r.scale.setScalar(.50+((t*.28+i/3)%1)*1.33));
 };
}
