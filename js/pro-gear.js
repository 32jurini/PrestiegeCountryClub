import * as T from 'three';

const textures=new Map();
function texture(key,draw){
 if(!textures.has(key)){
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=256;
  draw(canvas.getContext('2d'));
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;textures.set(key,map);
 }
 return textures.get(key);
}
function badge(ctx,brand){
 ctx.fillStyle='white';
 if(brand==='adidas'){
  for(let i=0;i<3;i++){ctx.save();ctx.translate(144+i*73,190);ctx.rotate(-.49);ctx.fillRect(0,-50-i*47,42,50+i*47);ctx.restore()}
 }else if(brand==='Nike'){
  // Nike Swoosh outline, from the Simple Icons Nike glyph (24-unit viewBox).
  ctx.save();ctx.translate(30,-102);ctx.scale(19,19);
  ctx.fill(new Path2D('M24 7.8L6.442 15.276c-1.456.616-2.679.925-3.668.925-1.12 0-1.933-.392-2.437-1.177-.317-.504-.41-1.143-.28-1.918.13-.775.476-1.6 1.036-2.478.467-.71 1.232-1.643 2.297-2.8a6.122 6.122 0 0 0 -.784 1.848c-.28 1.195-.028 2.072.756 2.632.373.261.886.392 1.54.392.522 0 1.11-.084 1.764-.252L24 7.8z'));ctx.restore();
 }else if(brand==='Prestiege'){
  ctx.strokeStyle='white';ctx.lineWidth=12;ctx.beginPath();ctx.ellipse(256,128,94,99,0,0,Math.PI*2);ctx.stroke();
  ctx.fillRect(225,70,8,97);ctx.beginPath();ctx.moveTo(232,69);ctx.lineTo(303,85);ctx.lineTo(232,105);ctx.fill();
  ctx.font='bold 30px Georgia';ctx.textAlign='center';ctx.fillText('PCC',259,187);
 }else{
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=(brand==='Callaway'?'bold italic 82px Georgia':'bold 80px Arial');ctx.fillText(brand,256,129,450);
 }
}
export const brandTexture=brand=>texture(brand,c=>badge(c,brand));
export function apparelMark(mat,brand,cap,knit='solid'){
 if(cap&&!brand)brand='Prestiege';
 if(!mat||mat.userData.brand===brand&&mat.userData.knit===knit)return;
 mat.userData.brand=brand;mat.userData.knit=knit;mat.customProgramCacheKey=()=>brand+knit+cap;
 mat.onBeforeCompile=s=>{
  if(!brand)return;
  s.uniforms.brandPatch={value:brandTexture(brand)};
  s.vertexShader='varying vec3 garmentPoint;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n garmentPoint=position;');
  const coords=cap?'(garmentPoint.xy-vec2(-.055,1.747))/vec2(.11,.056)':'(garmentPoint.xy-vec2(.055,1.36))/vec2(.072,.036)';
  s.fragmentShader='varying vec3 garmentPoint;uniform sampler2D brandPatch;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   ${knit==='stripe'?'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.68,.74,.73),.62*(1.-smoothstep(.09,.17,fract(garmentPoint.y*38.))));':knit==='jacquard'||knit==='knit'?'diffuseColor.rgb*=.95+.05*cos(garmentPoint.y*530.)*cos(garmentPoint.x*420.);':''}
   vec2 uvBadge=${coords};
   if(garmentPoint.z>0.045 && all(greaterThanEqual(uvBadge,vec2(0.))) && all(lessThanEqual(uvBadge,vec2(1.)))){
    float ink=texture2D(brandPatch,uvBadge).a;
    vec3 stitch=mix(vec3(.94),vec3(.025,.045,.06),smoothstep(.25,.55,dot(diffuse,vec3(.21,.72,.07))));
    diffuseColor.rgb=mix(diffuseColor.rgb,stitch,ink);
   }`);
 };mat.needsUpdate=true;
}
export function fitEquipment(game,cap,ball,bag){
 const capMat=game.golfer.outfit?.mesh.material[7];
 if(capMat){capMat.color.set(cap.color);apparelMark(capMat,cap.brand||'',true)}
 game.ball.material.map=ball.stamp?texture(ball.id,c=>{
  c.fillStyle='#fffcf6';c.fillRect(0,0,512,256);c.textAlign='center';
  for(const x of [128,384]){
   c.fillStyle='#172231';c.font='italic bold 25px Georgia';c.fillText(ball.stamp,x,126);
   c.font='bold 11px sans-serif';c.fillText('— '+ball.line+' —',x,145);
  }
 }):null;game.ball.material.needsUpdate=true;
 fitBag(game.bag,bag);
}
export function fitBag(model,bag){
 model.getObjectByName('bagShell').material.color.set(bag.color);
 for(const part of model.children){
  if(part.name==='standLeg')part.visible=bag.style==='stand'||bag.id==='stand-bag';
  if(part.name==='staffPocket')part.visible=bag.style==='staff'||bag.id==='staff-bag';
 }
}
