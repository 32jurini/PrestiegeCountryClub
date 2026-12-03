import * as T from 'three';
import {brandTexture} from './pro-gear.js?v=village1';

let crown,bill,logoPatch,panelSeams,button,weave;
function capParts(){
 if(crown)return;
 crown=new T.SphereGeometry(1,42,22,0,Math.PI*2,0,Math.PI/2);
 crown.scale(.292,.232,.29);crown.translate(0,.042,0);
 const outline=new T.Shape();outline.moveTo(-.26,.086);outline.bezierCurveTo(-.286,.245,-.266,.40,-.154,.436);outline.quadraticCurveTo(0,.491,.155,.437);outline.bezierCurveTo(.271,.40,.288,.246,.26,.086);outline.quadraticCurveTo(0,.245,-.26,.086);
 bill=new T.ExtrudeGeometry(outline,{depth:.012,bevelEnabled:true,bevelSegments:2,bevelSize:.004,bevelThickness:.003,curveSegments:22});
 const bp=bill.attributes.position;for(let i=0;i<bp.count;i++){const x=bp.getX(i),z=bp.getY(i);bp.setXYZ(i,x,.052-bp.getZ(i)-.060*(x/.28)**2+.030*(z-.18),z)}bill.computeVertexNormals();
 logoPatch=new T.PlaneGeometry(.218,.107,16,8);
 const lp=logoPatch.attributes.position;for(let i=0;i<lp.count;i++){const x=lp.getX(i),y=lp.getY(i)+.154;lp.setXYZ(i,x,y,.292*Math.sqrt(1-(x/.292)**2-((y-.042)/.232)**2)+.001)}logoPatch.computeVertexNormals();
 const verts=[];for(let j=0;j<6;j++){const a=Math.PI*(j+.5)/3;for(let i=2;i<20;i++){for(const t of [i/20,(i+.64)/20]){const b=t*Math.PI/2;verts.push(.293*Math.sin(a)*Math.sin(b),.043+.233*Math.cos(b),.291*Math.cos(a)*Math.sin(b))}}}
 panelSeams=new T.BufferGeometry();panelSeams.setAttribute('position',new T.Float32BufferAttribute(verts,3));
 button=new T.SphereGeometry(1,16,8);button.scale(.025,.010,.025);button.translate(0,.276,0);
 const canvas=document.createElement('canvas');canvas.width=canvas.height=32;const pen=canvas.getContext('2d');pen.fillStyle='#a5a5a5';pen.fillRect(0,0,32,32);
 for(let x=0;x<32;x+=4)for(let y=0;y<32;y+=4){pen.fillStyle=((x+y)%8)?'#dadada':'#858585';pen.fillRect(x,y,2,3)}
 weave=new T.CanvasTexture(canvas);weave.wrapS=weave.wrapT=T.RepeatWrapping;weave.repeat.set(12,6);
}
export function fittedCap(item){
 capParts();const g=new T.Group(),cloth=new T.MeshStandardMaterial({color:item.color,roughness:.92,bumpMap:weave,bumpScale:.00065});
 const ink=new T.Color(item.color).getHSL({}).l>.41?'#162c32':'#faf5e5';
 g.add(new T.Mesh(crown,cloth),new T.Mesh(bill,cloth),new T.Mesh(button,cloth));
 g.add(new T.LineSegments(panelSeams,new T.LineBasicMaterial({color:cloth.color.clone().lerp(new T.Color(ink),.22)})));
 const patch=new T.Mesh(logoPatch,new T.MeshStandardMaterial({map:brandTexture(item.brand||'Prestiege'),color:ink,transparent:true,alphaTest:.14,roughness:.86}));
 patch.name='Embroidered cap logo';g.add(patch);return g;
}
export function provisionModel(item,{box,mesh,material,sign}){
 const g=new T.Group(),c=item.color;
 if(['market-apple','market-pear','market-orange'].includes(item.id)){
  const body=mesh(g,new T.SphereGeometry(.112,22,14),material(c),0,.104,0);body.scale.set(1,.90,.97);
  if(item.id==='market-orange'){body.scale.setScalar(.98);mesh(g,new T.SphereGeometry(.015,7,5),material('#879353'),0,.211,0);return g}
  if(item.id==='market-pear'){const neck=mesh(g,new T.SphereGeometry(.072,18,10),material(c),0,.182,0);neck.scale.y=1.22}
  mesh(g,new T.CylinderGeometry(.007,.006,.052,7),material('#654b32'),.006,item.id==='market-pear'?.278:.21,0).rotation.z=-.25;
  const leaf=mesh(g,new T.SphereGeometry(1,10,6),material('#556c39'),.025,.217,0);leaf.scale.set(.030,.006,.012);
 }else if(item.id==='market-water'||item.id==='market-coffee'){
  const profile=[[.045,0],[.057,.012],[.059,.18],[.052,.213],[.026,.25],[.026,.273]].map(([x,y])=>new T.Vector2(x,y));
  mesh(g,new T.LatheGeometry(profile,24),material(item.id==='market-coffee'?'#645044':'#a7c6cd'),0,0,0);
  mesh(g,new T.CylinderGeometry(.061,.061,.083,24),material(c),0,.108,0);
  mesh(g,new T.CylinderGeometry(.029,.029,.031,20),material('#345667'),0,.277,0);
  sign(g,item.id==='market-coffee'?'COLD BREW':'SPRING',0,.110,.06,.099,.039,c,'#fff9df');
 }else{
  const bar=item.id==='market-bar',w=bar?.198:.146,h=bar?.072:.20;
  box(g,0,h/2,0,w,h,.054,c);for(const y of [.009,h-.008])box(g,0,y,0,w+.01,.015,.058,'#e6dcbf');
  sign(g,bar?'OAT':item.id==='dog-treat'?'DOG BISCUITS':item.id==='market-granola'?'GRANOLA':'TRAIL MIX',0,h*.50,.028,w*.92,h*.48,c,'#26382e');
 }
 return g;
}

let dimples;
export function ballSleeve(item,{box,mesh,sign}){
 const g=new T.Group(),brand=item.stamp||'PRESTIEGE',ink={Titleist:'#273844',Callaway:'#3a5c52',TaylorMade:'#3a4953'}[brand]||'#335e61';
 box(g,-.058,.072,-.022,.36,.144,.134,'#e5e2cf');box(g,-.061,.014,.049,.354,.024,.009,ink);
 sign(g,brand,-.068,.091,.047,.303,.058,'#e5e2cf',ink);
 sign(g,item.line||item.name,-.068,.045,.048,.293,.028,'#e5e2cf',ink);
 if(!dimples){
  const c=document.createElement('canvas');c.width=192;c.height=96;const p=c.getContext('2d');p.fillStyle='#b6b6b6';p.fillRect(0,0,192,96);
  for(let row=0;row<8;row++)for(let j=-1;j<16;j++){const x=j*12+(row%2)*6,y=row*12+6,grad=p.createRadialGradient(x,y,1,x,y,5.5);grad.addColorStop(0,'#494949');grad.addColorStop(.8,'#777');grad.addColorStop(1,'#b6b6b6');p.fillStyle=grad;p.fillRect(x-5.5,y-5.5,11,11)}
  dimples=new T.CanvasTexture(c);dimples.wrapS=T.RepeatWrapping;
 }
 const shell=new T.MeshStandardMaterial({color:item.color,roughness:.43,bumpMap:dimples,bumpScale:.0018});
 for(const [x,z] of [[.160,.062],[.215,-.075]])mesh(g,new T.SphereGeometry(.065,24,16),shell,x,.065,z);
 return g;
}
