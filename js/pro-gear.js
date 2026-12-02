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
 }else{
  ctx.beginPath();ctx.moveTo(80,102);ctx.bezierCurveTo(38,210,122,207,172,181);ctx.lineTo(449,65);ctx.lineTo(157,147);ctx.quadraticCurveTo(64,170,80,102);ctx.fill();
 }
}
export function apparelMark(mat,brand,cap){
 if(!mat||mat.userData.brand===brand)return;
 mat.userData.brand=brand;mat.customProgramCacheKey=()=>brand||'plain-cap';
 mat.onBeforeCompile=s=>{
  if(!brand)return;
  s.uniforms.brandPatch={value:texture(brand,c=>badge(c,brand))};
  s.vertexShader='varying vec3 garmentPoint;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n garmentPoint=position;');
  const coords=cap?'(garmentPoint.xy-vec2(-.035,1.758))/vec2(.07,.035)':'(garmentPoint.xy-vec2(.055,1.36))/vec2(.072,.036)';
  s.fragmentShader='varying vec3 garmentPoint;uniform sampler2D brandPatch;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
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
