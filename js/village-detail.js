import * as T from 'three';
export function roadsideGrass(scene,clear){
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute([-.035,0,0,.035,0,0,.045,.24,.02,0,0,-.028,0,0,.028,-.035,.18,.01],3));
 geometry.computeVertexNormals();
 const grass=new T.InstancedMesh(geometry,new T.MeshStandardMaterial({color:0xffffff,side:T.DoubleSide,roughness:1}),3200);
 const blade=new T.Object3D();let i=0;
 for(let n=0;n<9000&&i<grass.count;n++){
  const x=Math.sin(n*17.172)*22,z=75-(n*1.721%157);
  if(!clear(x,z))continue;
  blade.position.set(x,0,z);blade.rotation.y=n*1.17;blade.scale.setScalar(.44+(n%13)/17);blade.updateMatrix();
  grass.setMatrixAt(i,blade.matrix);grass.setColorAt(i,new T.Color().setHSL(.19+n%9*.008,.33,.17+n%7*.012));i++;
 }
 grass.count=i;scene.add(grass);
}
export class EngineSound{
 update(speed,enabled){
  if(!enabled){this.volume?.gain.setTargetAtTime(0,this.audio.currentTime,.07);return}
  if(!this.audio){
   if(!window.AudioContext)return;
   this.audio=new AudioContext();
   this.audio.resume().catch(()=>{});
   const motor=this.audio.createOscillator(),filter=this.audio.createBiquadFilter();this.volume=this.audio.createGain();
   motor.type='triangle';filter.type='lowpass';filter.frequency.value=230;motor.connect(filter).connect(this.volume).connect(this.audio.destination);
   this.volume.gain.value=0;motor.start();this.motor=motor;
  }
  const now=this.audio.currentTime;this.motor.frequency.setTargetAtTime(37+Math.abs(speed)*3.7,now,.08);
  this.volume.gain.setTargetAtTime(.030+Math.abs(speed)*.0018,now,.08);
 }
}
