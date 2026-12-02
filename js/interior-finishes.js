import * as T from 'three';

const maps=new Map(),finishes=new Map();
function surfaceMap(kind){
 if(maps.has(kind))return maps.get(kind);
 const c=document.createElement('canvas');c.width=c.height=512;
 const p=c.getContext('2d');let seed=35031;const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 p.fillStyle=kind==='oak'?'#ac8b67':kind==='brick'?'#aaa99c':kind==='slate'?'#859293':kind==='asphalt'?'#616564':'#c6c4b7';p.fillRect(0,0,512,512);
 if(kind==='asphalt'){
  for(let i=0;i<36500;i++){p.fillStyle=rand()>.53?'#dcdfd832':'#19252249';const w=.5+rand()*2.1;p.fillRect(rand()*512,rand()*512,w,w*.75)}
  p.strokeStyle='#42474372';p.lineWidth=.8;p.beginPath();p.moveTo(71,0);p.lineTo(75,41);p.lineTo(69,69);p.lineTo(80,98);p.lineTo(78,118);p.stroke();
 }else if(kind==='brick'){
  for(let row=0;row<8;row++)for(let j=-1;j<5;j++){const x=j*128+(row%2)*64,y=row*64,v=180+Math.floor(rand()*18);p.fillStyle='rgb('+v+','+(v-2)+','+(v-12)+')';p.fillRect(x+2,y+2,125,60);p.fillStyle='#fffae74a';p.fillRect(x+3,y+3,121,1)}
 }else if(kind==='oak'){
  for(let i=0;i<800;i++){
   const x=rand()*512,y=rand()*512,k=rand();p.strokeStyle=k>.46?'#f7d4aa30':'#644b3442';p.lineWidth=.4+rand()*1.3;p.beginPath();p.moveTo(x,y);p.bezierCurveTo(x+20,y-2,x+54,y+2,x+80+rand()*100,y);p.stroke();
  }
  for(let j=0;j<4;j++){p.fillStyle='#65543e88';p.fillRect(0,j*128,512,1.5);p.fillRect((j%2)*222+54,j*128,1,128)}
 }else{
  for(let i=0;i<14500;i++){const k=rand();p.fillStyle=k>.73?'#fffae98a':k>.42?'#635d5445':'#c1ae936e';const x=rand()*512,y=rand()*512,w=.6+rand()*3.4;p.beginPath();p.moveTo(x,y);p.lineTo(x+w,y+.35*w);p.lineTo(x+w*.52,y+w*.87);p.fill()}
  p.strokeStyle='#77797195';p.lineWidth=1.5;p.strokeRect(.75,.75,510.5,510.5);p.beginPath();p.moveTo(256,0);p.lineTo(256,512);p.moveTo(0,256);p.lineTo(512,256);p.stroke();
 }
 const tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;maps.set(kind,tex);return tex;
}
export function finish(kind,rx=1,ry=1){
 const key=[kind,rx,ry].join('/');if(finishes.has(key))return finishes.get(key);
 const map=surfaceMap(kind).clone();map.repeat.set(rx,ry);map.needsUpdate=true;
 const m=new T.MeshStandardMaterial({map,roughness:kind==='tile'||kind==='slate'?.50:kind==='oak'?.62:.88,metalness:.02,bumpMap:map,bumpScale:kind==='brick'?.012:.0025});
 finishes.set(key,m);return m;
}
let shade;
export function contactPatch(g,x,y,z,w,d){
 if(!shade){
  const c=document.createElement('canvas');c.width=c.height=64;const pen=c.getContext('2d'),gradient=pen.createRadialGradient(32,32,3,32,32,32);
  gradient.addColorStop(0,'rgba(38,43,34,.43)');gradient.addColorStop(.52,'rgba(38,43,34,.25)');gradient.addColorStop(1,'rgba(38,43,34,0)');pen.fillStyle=gradient;pen.fillRect(0,0,64,64);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;shade=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
 }
 const patch=new T.Mesh(new T.PlaneGeometry(w,d),shade);patch.rotation.x=-Math.PI/2;patch.position.set(x,y,z);g.add(patch);return patch;
}

let planterLeaves;
function foliage(){
 if(planterLeaves)return planterLeaves;
 const pos=[],colors=[],indices=[];
 for(let i=0;i<32;i++){
  const a=i*2.39996,n=(Math.sin(i*15.37)+1)*.5,reach=.29+n*.28,height=.45+(1-n)*.52,first=pos.length/3;
  const tone=new T.Color().setHSL(.28+.068*n,.22+.13*n,.19+.10*n);
  for(let j=0;j<=7;j++){
   const t=j/7,r=.03+reach*t*t,y=.68+height*t+.19*Math.sin(Math.PI*t);
   const w=.073*(.035+Math.sin(Math.PI*t)**.70);
   for(const side of [-1,0,1]){
    pos.push(Math.cos(a)*r-Math.sin(a)*w*side,y-Math.abs(side)*.026,Math.sin(a)*r+Math.cos(a)*w*side);
    const l=side===0?1.25:side===1?.92:1;colors.push(tone.r*l,tone.g*l,tone.b*l);
   }
   if(j){const k=first+j*3;indices.push(k-3,k,k-2,k,k+1,k-2,k-2,k+1,k-1,k+1,k+2,k-1)}
  }
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(indices);geo.computeVertexNormals();
 planterLeaves=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.69,side:T.DoubleSide}));return planterLeaves;
}
export function galleryPlanter(g,x,z,yaw){
 const profile=[[.23,0],[.27,.035],[.32,.49],[.34,.57],[.34,.62],[.30,.62],[.295,.57]].map(([r,y])=>new T.Vector2(r,y));
 const pot=new T.Mesh(new T.LatheGeometry(profile,32),finish('slate',1,1));pot.position.set(x,.03,z);g.add(pot);
 const soil=new T.Mesh(new T.CylinderGeometry(.302,.30,.03,28),new T.MeshStandardMaterial({color:'#493f32',roughness:1}));soil.position.set(x,.607,z);g.add(soil);
 const leaves=foliage().clone();leaves.position.set(x,.02,z);leaves.rotation.y=yaw;g.add(leaves);contactPatch(g,x,.041,z,1.24,1.14);
}
