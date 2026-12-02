import * as T from 'three';

// This lane approaches the first tee from behind, outside the playable tee box.
export function courseArrival(world){
 const tee=world.teePosition;
 const point=t=>{
  const z=tee.z+9+(1-t)*49;
  const x=-2.8-2.2*Math.sin((1-t)*2.2);
  return new T.Vector3(x,world.groundHeight(x,z)+.075,z);
 };
 const vertices=[],indices=[];
 for(let i=0;i<=98;i++){
  const {x,z}=point(i/98);
  for(const offset of [-1.35,1.35])vertices.push(x+offset,world.groundHeight(x+offset,z)+.055,z);
  if(i){const j=i*2;indices.push(j-2,j-1,j,j-1,j+1,j)}
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 geometry.setIndex(indices);geometry.computeVertexNormals();
 const path=world.mesh(geometry,new T.MeshStandardMaterial({color:world.current==='ocean'?0xc5b694:0x9e957f,roughness:.96}));
 path.castShadow=false;
 return point;
}
