import * as T from 'three';

// Public gallery, display windows and the barrel-vaulted glass roof share the playable floor plan.
export function fitAtrium(g,walk,{box,mesh,material,sign,display,shops,catalog}){
 const cream='#e7dfcd',trim='#a48a60',dark='#343d42',glass=new T.MeshStandardMaterial({color:0xb8e4e4,transparent:true,opacity:.20,metalness:.15,roughness:.12,depthWrite:false,side:T.DoubleSide});
 const glow=new T.MeshBasicMaterial({color:0xffe5ac});
 const light=(x,y,z,w,h,d)=>mesh(g,new T.BoxGeometry(w,h,d),glow,x,y,z);
 for(const side of [-1,1]){
  box(g,side*14,3.1,-6,.30,6.2,44,cream);
  box(g,side*9.4,4.25,-6,10.9,.36,44,'#d7cbb7');box(g,side*9.4,6.65,-6,10.9,.32,44,cream);
  box(g,side*4.0,4.37,-6,.17,.14,44,trim);light(side*4.03,4.05,-6,.09,.08,44);
  mesh(g,new T.BoxGeometry(.035,.97,44),glass,side*4.10,4.91,-6);box(g,side*4.1,5.42,-6,.065,.065,44,trim);
  for(let z=-27;z<16;z+=2.7){box(g,side*4.1,4.93,z,.05,1.02,.05,dark);box(g,side*13.75,5.55,z, .06,1.85,2.25,'#51656a')}
 }
 box(g,0,3.55,15.7,28,7.1,.28,cream);box(g,0,3.55,-28,28,7.1,.28,cream);
 for(const end of [-28,15.5]){for(let x=-11;x<=12;x+=3.7){box(g,x,2.25,end+.17*(end<0?1:-1),2.65,3.9,.12,'#36515a');box(g,x,2.25,end+.27*(end<0?1:-1),.065,3.9,.04,trim)}}
 // Build each pane along the arc; cream transverse ribs cast a changing pattern down the gallery.
 const radius=4.7,rise=2.35,base=6.3,slices=14;
 for(let i=0;i<slices;i++){const a=Math.PI*i/slices,b=Math.PI*(i+1)/slices,x1=radius*Math.cos(a),x2=radius*Math.cos(b),y1=base+rise*Math.sin(a),y2=base+rise*Math.sin(b);
  const width=Math.hypot(x2-x1,y2-y1),tilt=Math.atan2(y2-y1,x2-x1);
  mesh(g,new T.BoxGeometry(width,.04,43.7),glass,(x1+x2)/2,(y1+y2)/2,-6.1).rotation.z=tilt;
  box(g,x1,y1,-6.1,.06,.08,43.7,'#bebfb1');
  for(let z=-28;z<16;z+=3.6)box(g,(x1+x2)/2,(y1+y2)/2,z,width+.04,.16,.12,cream).rotation.z=tilt;
 }
 const jets=[];
 for(const z of [-8]){
  box(g,0,.2,z,1.6,.38,4.3,trim);box(g,0,.405,z,1.43,.045,4.1,'#508f9f');
  for(let i=0;i<8;i++){const j=mesh(g,new T.CylinderGeometry(.019,.055,1,8),new T.MeshBasicMaterial({color:0xa4e2f0,transparent:true,opacity:.73}),i%2?.33:-.33,.8,z-1.4+Math.floor(i/2)*.9);jets.push(j)}
  walk.walls.push([0,z,1.04,2.35]);
 }
 for(const [name,,slots,side,z,tone] of shops){
  const x=side*3.55;
  for(const offset of [-3,3.7]){
   const length=offset<0?3.4:1.8;mesh(g,new T.BoxGeometry(.045,2.75,length),glass,x,1.43,z+offset);
   for(const e of [-1,1])box(g,x,1.45,z+offset+e*length/2,.09,2.9,.09,dark);
   box(g,x,.14,z+offset,.16,.28,length,dark);walk.walls.push([x,z+offset,.21,length/2+.16]);
  }
  box(g,x,3.30,z,.26,.78,9.4,tone);
  const nameplate=sign(g,name.toUpperCase(),x-side*.145,3.29,z,6.2,.62,tone);nameplate.rotation.y=-side*Math.PI/2;
  for(const zz of [-3.6,-1.3,1,3.3])light(side*8,3.96,z+zz,7.7,.07,.10);
  const stock=catalog.filter(i=>slots.includes(i.slot)&&i.price);
  for(let rank=0;rank<2;rank++){
   const shelfY=.85+rank*1.10;box(g,side*12.05,shelfY,z,.79,.065,8.4,'#a5a29a');light(side*11.65,shelfY-.03,z,.035,.03,8.4);
   for(let j=0;j<6;j++){const m=display(stock[(rank*6+j)%stock.length]);m.position.set(side*12,shelfY+.05,z-3.45+j*1.35);m.scale.setScalar(.62);m.rotation.y=-side*Math.PI/2;g.add(m)}
  }
 }
 return t=>jets.forEach((j,i)=>{const h=.62+.32*Math.sin(t*3+i*1.7);j.scale.y=h;j.position.y=.42+h/2});
}
