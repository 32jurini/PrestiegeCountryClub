import * as T from 'three';
import {brandTexture} from './pro-gear.js?v=retail2';

// A single continuous garment silhouette includes the shoulder, sleeve and underarm seams.
export function hangingPolo(item,base){
 const garment=new T.Group(),outline=new T.Shape();
 outline.moveTo(-.215,.08);outline.quadraticCurveTo(0,.054,.215,.08);
 outline.lineTo(.203,.43);outline.lineTo(.241,.40);outline.lineTo(.347,.455);
 outline.lineTo(.292,.594);outline.quadraticCurveTo(.26,.659,.097,.688);
 outline.quadraticCurveTo(0,.605,-.097,.688);outline.quadraticCurveTo(-.26,.659,-.292,.594);
 outline.lineTo(-.347,.455);outline.lineTo(-.241,.40);outline.lineTo(-.203,.43);outline.closePath();
 const cloth=base.clone(),geo=new T.ExtrudeGeometry(outline,{depth:.059,bevelSize:.011,bevelThickness:.009,bevelSegments:3,curveSegments:12});
 const p=geo.attributes.position,u=geo.attributes.uv;
 for(let i=0;i<p.count;i++)u.setXY(i,(p.getX(i)+.36)/.72,(p.getY(i)-.05)/.67);
 const canvas=document.createElement('canvas');canvas.width=384;canvas.height=384;const ctx=canvas.getContext('2d');
 ctx.fillStyle=item.color||'#7eaab3';ctx.fillRect(0,0,384,384);
 if(item.pattern&&base.map){ctx.globalAlpha=.52;ctx.drawImage(base.map.image,0,0,384,384);ctx.globalAlpha=1}
 ctx.fillStyle=item.knit==='stripe'?'#dae5dfab':'#ffffff12';
 for(let y=0;y<384;y+=item.knit==='stripe'?21:4)ctx.fillRect(0,y,384,item.knit==='stripe'?4:1);
 if(item.knit==='jacquard'){ctx.strokeStyle='#cddbc344';for(let i=-384;i<768;i+=17){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i+384,384);ctx.stroke()}}
 if(item.brand){
  const logo=brandTexture(item.brand).image;
  const patch=document.createElement('canvas');patch.width=128;patch.height=64;const pen=patch.getContext('2d');
  pen.drawImage(logo,0,0,128,64);pen.globalCompositeOperation='source-in';
  pen.fillStyle=new T.Color(item.color||'#7eaab3').getHSL({}).l>.49?'#17272b':'#f4f5ee';pen.fillRect(0,0,128,64);ctx.drawImage(patch,235,84,53,26);
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;cloth.color.set('#ffffff');cloth.map=map;cloth.roughness=.94;
 garment.add(new T.Mesh(geo,cloth));
 const seam=new T.MeshStandardMaterial({color:item.color||'#789c9c',roughness:.9,side:T.DoubleSide});seam.color.multiplyScalar(.78);
 for(const side of [-1,1]){
  const fold=new T.Shape();fold.moveTo(0,.636);fold.lineTo(side*.08,.688);fold.lineTo(side*.116,.656);fold.lineTo(side*(item.knit==='blade'?.053:.075),item.knit==='blade'?.635:.581);fold.closePath();
  const flap=new T.Mesh(new T.ShapeGeometry(fold),seam);flap.position.z=.075;garment.add(flap);
 }
 const placket=new T.Mesh(new T.BoxGeometry(.019,.086,.009),seam);placket.position.set(0,.599,.072);garment.add(placket);
 for(const y of [.573,.605]){const b=new T.Mesh(new T.SphereGeometry(.005,8,6),seam);b.position.set(0,y,.081);garment.add(b)}
 return garment;
}

export function fitShop(g,walk,name,side,z,tone,stock,{box,mesh,material,sign,display}){
 const apparel=name==='Nike'||name==='adidas',bags=name==='Bag House',supply=name==='Club Supply';
 const accent=({Nike:'#ac5037',adidas:'#bbc9cf',TaylorMade:'#81afa6',Callaway:'#75a084',PING:'#c68462','Bag House':'#c9a87e'})[name]||'#89aba8';
 // Millwork behind the wall bays, with illuminated upper fascia and timber end walls.
 for(let i=-14;i<=14;i++)box(g,side*13.15,1.93,z+i*.34,.14,3.78,.18,i%2?tone:'#536361');
 const fascia=sign(g,name.toUpperCase()+'   /   '+(apparel?'GOLF APPAREL':bags?'BAG COLLECTION':supply?'CLUB ESSENTIALS':'CUSTOM FITTING'),side*13,3.25,z,7.6,.52,tone);
 fascia.rotation.y=-side*Math.PI/2;
 box(g,side*12.94,2.91,z,.08,.043,9.4,'#e7ece1');
 for(const edge of [-1,1]){
  const pz=z+edge*3.6,x=side*8.2;
  box(g,x,.15,pz,1.46,.28,1.95,'#4a5558');box(g,x,.32,pz,1.52,.08,2.0,accent);
  walk.walls.push([x,pz,1,1.20]);
  const item=stock.filter(i=>apparel?i.slot==='shirt':bags?i.slot==='bag':true).at(edge===1?-1:0);
  if(!item)continue;
  const stand=display(item);stand.scale.setScalar(apparel?1.65:1.12);stand.position.set(x,.37,pz);stand.rotation.y=-side*Math.PI/2;
  if(apparel){stand.position.y=.72;box(g,x+side*.08,.88,pz,.055,1.08,.055,'#656e70');box(g,x+side*.08,1.83,pz,.09,.05,.54,'#7b7566')}
  g.add(stand);
  const station={x:x-side*.8,z:pz,label:'Inspect '+item.name,items:[item],side,shop:name,centerZ:z};
  walk.stations.push(station);
  const bounds=new T.Box3().setFromObject(stand),hit=new T.Mesh(new T.BoxGeometry(...bounds.getSize(new T.Vector3()).toArray()),new T.MeshBasicMaterial({visible:false}));
  bounds.getCenter(hit.position);hit.userData={station,index:0};walk.stockTargets.push(hit);g.add(hit);
  const ticket=sign(g,item.name,x-side*.77,.23,pz,1.72,.18,tone);ticket.rotation.y=-side*Math.PI/2;ticket.userData={station,index:0};walk.stockTargets.push(ticket);
 }
}
