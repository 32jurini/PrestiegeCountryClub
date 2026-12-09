import {poloTrim,fitFace,smoothSeams} from './golfer-detail.js?v=human1';
import * as T from 'three';
import JSZip from 'jszip';

const models=new Map(), textures=new Map();
const asset=name=>new URL('../assets/characters/tour/'+name,import.meta.url).href;
function texture(name) {
 if(!textures.has(name)){
  const ready=new T.TextureLoader().loadAsync(asset(name+'.webp')).then(map=>{
   map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map;
  }).catch(error=>{textures.delete(name);throw error});
  textures.set(name,ready);
 }
 return textures.get(name);
}
export function loadFittedModel(frame) {
 if(!models.has(frame)){
  const geometry=fetch(asset(frame+'-human.zip?v=human1')).then(response=>{
   if(!response.ok)throw Error('Could not load golfer geometry');
   return response.arrayBuffer();
  }).then(bytes=>JSZip.loadAsync(bytes)).then(zip=>zip.file('mesh.json').async('string')).then(JSON.parse);
  const maps=geometry.then(data=>Promise.all(data.textures.map(texture)));
  models.set(frame,Promise.all([geometry,maps]).catch(error=>{models.delete(frame);throw error}));
 }
 return models.get(frame);
}

export function fitToRig(actor,[data,maps]) {
 const bones=[...actor.basePose.keys()];
 const joints=data.bones.map(name=>bones.find(b=>b.name.replace(/^mixamorig\d*[:_]?/,'')===name));
 if(joints.some(b=>!b))throw Error('Golfer rig mismatch');
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(data.p.map(n=>n/10000),3));
 // Reshape the rest mesh continuously across material seams, including the polo.
 const points=geometry.getAttribute('position');
 for(let i=0;data.version!==2&&i<points.count;i++){
  const x=points.getX(i),y=points.getY(i),z=points.getZ(i);
  const trunk=1-T.MathUtils.smoothstep(Math.abs(x),.18,.33);
  const waist=Math.exp(-((y-1.08)**2)/.014)*trunk;
  const chest=Math.exp(-((y-1.34)**2)/.012)*trunk;
  points.setXYZ(i,x*(1-.055*waist+.025*chest),y,z*(1-.048*waist+.032*chest));
 }
 geometry.setAttribute('uv',new T.Float32BufferAttribute(data.uv.map(n=>n/10000),2));
 geometry.setAttribute('skinIndex',new T.Uint16BufferAttribute(data.j,4));
 geometry.setAttribute('skinWeight',new T.Float32BufferAttribute(data.w.map(n=>n/255),4));
 let offset=0;
 data.groups.forEach((group,index)=>{
  geometry.addGroup(offset,group.length,index);offset+=group.length;
 });
 fitFace(data,geometry);
 geometry.setIndex(data.groups.flat());geometry.computeVertexNormals();smoothSeams(geometry,data.groups);
 const surface=(map,roughness,extra={})=>new T.MeshStandardMaterial({map,roughness,...extra});
 const skin=surface(maps[0],.73),shirt=surface(maps[1],.94),pants=surface(maps[1],.95);
 const shoes=surface(maps[2],.78),eyes=new T.MeshPhysicalMaterial({map:maps[3],roughness:.29,alphaTest:.25,clearcoat:1,clearcoatRoughness:.09});
 const strands={side:T.DoubleSide,alphaTest:.28};
 const brows=surface(maps[4],.92,strands),hair=surface(maps[5],.84,strands);
 const cap=new T.MeshStandardMaterial({color:0x213b45,roughness:.9,side:T.DoubleSide});
 const leather=new T.MeshStandardMaterial({color:0x433027,roughness:.65,side:T.DoubleSide});
 const buckle=new T.MeshStandardMaterial({color:0xb8b8ac,metalness:.55,roughness:.34,side:T.DoubleSide});
 const ponytail=new T.MeshStandardMaterial({roughness:.78,side:T.DoubleSide});
 const lashes=surface(maps[6],.85,strands);
 const neck=new T.MeshStandardMaterial({color:0xba8c70,roughness:.73});
 const mesh=new T.SkinnedMesh(geometry,[skin,shirt,pants,shoes,eyes,brows,hair,cap,leather,buckle,ponytail,lashes,neck]);
 actor.model.traverse(o=>{if(o.isSkinnedMesh)o.visible=false});
 actor.root.add(mesh);actor.model.attach(mesh);actor.root.updateMatrixWorld(true);
 mesh.bind(new T.Skeleton(joints));mesh.normalizeSkinWeights();
 const collar=new T.MeshStandardMaterial({roughness:.92,side:T.DoubleSide});
 const buttons=new T.MeshStandardMaterial({color:0xbab4a1,roughness:.45,side:T.DoubleSide});
 const trim=new T.SkinnedMesh(poloTrim(data),[collar,buttons]);
 mesh.add(trim);trim.bind(mesh.skeleton,mesh.bindMatrix);trim.normalizeSkinWeights();
 trim.frustumCulled=false;trim.castShadow=true;trim.receiveShadow=true;
 trim.userData.fitted=true;
 mesh.morphTargetInfluences[0]=data.version===2?0:.18;mesh.userData.human=data.version===2;
 // Scale about each wrist and knuckle after binding. The finger chains keep their
 // animated curl, and a grip attached at the wrist keeps its original pivot.
 for(const joint of data.version===2?[]:new Set(joints)){
  if(/(?:Left|Right)Hand$/.test(joint.name))joint.scale.multiplyScalar(.91);
  if(/Hand(?:Index|Middle|Ring|Pinky|Thumb)1$/.test(joint.name))joint.scale.multiplyScalar(.81);
 }
 actor.root.updateMatrixWorld(true);
 mesh.frustumCulled=false;mesh.castShadow=true;mesh.receiveShadow=true;mesh.userData.fitted=true;
 // Keep the lowest sole vertex in each small patch, including the toes and heels.
 const patches=new Map(),position=geometry.getAttribute('position');
 for(const i of data.groups[3]){
  const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
  if(y>.115)continue;
  const key=Math.floor(x/.045)+','+Math.floor(z/.045),previous=patches.get(key);
  if(previous===undefined||position.getY(previous)>y)patches.set(key,i);
 }
 actor.soles={mesh,indices:[...patches.values()],point:new T.Vector3()};
 return {skin,shirt,pants,eyes,hair,brows,ponytail,collar,neck,mesh,blinkTime:Math.random()*2};
}

export function tintGolfer(materials,colors) {
 if(!materials)return;
 for(const part of ['skin','shirt','pants','hair','eyes']){
  if(!colors[part])continue;
  const c=new T.Color(colors[part]);
  // Preserve the diffuse portrait's highlights and natural lip color while tinting complexion.
  if(part==='skin'){const base=new T.Color('#ba8c70');c.setRGB(c.r/base.r,c.g/base.g,c.b/base.b)}
  if(part==='eyes')c.lerp(new T.Color(0xffffff),.82);
  materials[part].color.copy(c);
 }
 if(colors.skin&&materials.neck)materials.neck.color.set('#d0ac8a').multiply(materials.skin.color);
 materials.collar.color.copy(materials.shirt.color).multiplyScalar(.82);
 materials.ponytail.color.copy(materials.hair.color);
 materials.brows.color.copy(materials.hair.color);
}
