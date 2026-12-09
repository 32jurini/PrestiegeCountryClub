import * as T from 'three';
import {contactPatch} from './interior-finishes.js?v=village1';
import {Golfer} from './actors.js?v=motors1';
import {apparelMark} from './pro-gear.js?v=village1';

const trim=new T.MeshStandardMaterial({color:'#4c6466',metalness:.60,roughness:.32});
const pane=new T.MeshPhysicalMaterial({color:'#b7dfde',transparent:true,opacity:.27,metalness:.12,roughness:.14,side:T.DoubleSide,depthWrite:false});
const frit=new T.MeshStandardMaterial({color:'#c2d5cc',roughness:.50});
const sensor=new T.MeshBasicMaterial({color:'#96e7af'});
function block(parent,x,y,z,w,h,d,mat){
 const o=new T.Mesh(new T.BoxGeometry(w,h,d),mat);o.position.set(x,y,z);parent.add(o);return o;
}
export class SlidingEntrance{
 constructor(scene,x,z,base=0){
  const root=new T.Group();root.name='Automatic glass entrance';root.position.set(x,base,z);scene.add(root);
  this.leaves=[];this.root=root;this.open=0;this.hold=0;
  const frame=(g,width)=>{
   block(g,0,1.39,0,width-.04,2.69,.034,pane);
   for(const s of [-1,1])block(g,s*(width/2-.019),1.39,0,.040,2.75,.065,trim);
   block(g,0,.105,0,width,.16,.07,trim);block(g,0,2.72,0,width,.065,.07,trim);
   for(const y of [1.02,1.12])block(g,0,y,0,width-.04,.024,.038,frit);
  };
  for(const side of [-1,1]){
   const fixed=new T.Group();fixed.position.set(side*2.16,0,0);root.add(fixed);frame(fixed,1.44);
   const leaf=new T.Group();leaf.position.set(side*.72,0,.086);root.add(leaf);frame(leaf,1.44);this.leaves.push(leaf);
  }
  block(root,0,2.85,0,5.84,.22,.25,trim);block(root,0,2.83,.139,.30,.079,.034,sensor);
  block(root,0,.012,0,5.80,.024,.16,trim);
 }
 position(t){this.open=t;this.leaves.forEach((leaf,i)=>leaf.position.x=(i?1:-1)*(.72+1.43*t))}
 update(dt,x,z){
  const d=this.root.position;
  if(Math.abs(x-d.x)<2.3&&Math.abs(z-d.z)<3.35)this.hold=.82;else this.hold=Math.max(0,this.hold-dt);
  this.position(T.MathUtils.damp(this.open,this.hold>0?1:0,this.hold>0?5.6:3.5,dt));
 }
 allows(x){return Math.abs(x-this.root.position.x)+.23<this.open*1.43}
}

export function serviceCounter(g,walk,x,z,text,color,tools,width=4.3){
 const {box,sign}=tools;
 box(g,x,.47,z,width,.94,.93,color);box(g,x,.99,z,width+.25,.115,1.12,'#dbd9c8');
 box(g,x,.15,z+.472,width-.07,.14,.028,'#43514d');
 for(let dx=-width/2+.10;dx<=width/2-.09;dx+=.18)box(g,x+dx,.55,z+.476,.066,.65,.034,'#8f806a');
 sign(g,text,x,.68,z+.507,Math.min(width-.22,2.48),.32,color,'#f1edd7');
 // Articulated point-of-sale terminal, card reader and receipt printer.
 box(g,x+.78,1.065,z,.36,.06,.28,'#2e383c');box(g,x+.78,1.19,z,.085,.26,.085,'#4f6062');
 box(g,x+.78,1.36,z,.52,.32,.059,'#26363b').rotation.x=-.20;
 const back=sign(g,'SALE    /    TOTAL',x+.78,1.36,z-.041,.45,.22,'#2c4249','#dde4bb');back.rotation.set(.20,Math.PI,0);
 const ticket=sign(g,'PRESTIEGE',x+.78,1.36,z+.038,.45,.22,'#577f80','#f4efd9');ticket.rotation.x=-.20;
 box(g,x-width*.11,1.053,z-.11,.42,.017,.28,'#526163');
 box(g,x-width*.11,1.065,z-.11,.32,.012,.19,'#a6b3ac');
 box(g,x+.23,1.073,z+.28,.18,.059,.24,'#293f42').rotation.x=.16;
 box(g,x-width*.28,1.12,z,.24,.16,.29,'#425154');box(g,x-width*.28,1.205,z+.055,.13,.009,.07,'#e7e7d9');
 walk.walls.push([x,z,width/2+.25,.81]);
}

// Start the fitted rig on approach. Distant staff keep their last pose without updating a skeleton.
export class Attendants{
 constructor(){this.people=[]}
 post(scene,x,z,role,frame,tone,skin,gesture,shop=false){
  const person={scene,x,z,role,frame,tone,skin,gesture,shop,pulse:0,beat:0};this.people.push(person);return person;
 }
 async load(p){
  p.loading=true;
  try{
   const a=new Golfer(new T.Group());await a.load(p.frame);
   await a.loadAllAnimations(p.patrol?['idle',p.gesture,'walk']:['idle',p.gesture]);
   a.applyAppearance({skin:p.skin,hair:'#443932',shirt:p.tone,pants:'#39444b',eyes:'#584d3c'});
   const cap=a.outfit?.mesh.material[7];if(cap){cap.color.set('#314a4b');apparelMark(cap,'Prestiege',true)}
   a.root.name=p.role;a.root.position.set(p.x,(p.floorHeight??.052)-.006,p.z);a.club.visible=false;a.animate('idle',true);
   a.update(.10);p.scene.add(a.root);p.actor=a;
   if(!p.patrol)contactPatch(p.scene,p.x,p.floorHeight??.059,p.z,.91,.68);
  }catch(error){p.retryAt=performance.now()+15000;console.warn('Could not load '+p.role,error)}
  finally{p.loading=false}
 }
 update(scene,pos,dt){
  for(const p of this.people){
   if(p.scene!==scene)continue;
   const dist=Math.hypot(pos.x-p.x,pos.z-p.z);
   if(!p.actor){if(!p.loading&&dist<(p.shop?8.5:34)&&performance.now()>=(p.retryAt||0))this.load(p);continue}
   const a=p.actor;a.root.visible=dist<(p.shop?14:42);if(!a.root.visible||dist>25)continue;
   const serving=p.patrol?dist<2.5:dist<3.7&&pos.z>p.z-.4;
   let walking=false,direction=0;
   if(p.patrol&&!serving&&!p.pulse){
    p.pathTime=(p.pathTime||0)+dt;
    const angle=p.pathTime*.75+p.patrol.phase;
    const next=p.patrol.x+Math.sin(angle)*p.patrol.radius;
    direction=next>p.x?Math.PI/2:-Math.PI/2;
    p.x=next;a.root.position.x=next;
    walking=Math.abs(Math.cos(angle))>.16;
   }
   p.beat+=dt;
   if(serving&&!p.near)p.pulse=2.4;
   if(p.beat>8&&dist<19){p.beat=0;p.pulse=Math.max(p.pulse,1.25)}
   p.near=serving;
   p.pulse=Math.max(0,p.pulse-dt);const clip=p.pulse?p.gesture:walking?'walk':'idle';if(a.mode!==clip)a.animate(clip);
   const facing=serving?T.MathUtils.clamp(Math.atan2(pos.x-p.x,Math.max(.22,pos.z-p.z)),-.98,.98):walking?direction:.33*Math.sin(p.beat*.7+p.x);
   a.root.rotation.y=T.MathUtils.damp(a.root.rotation.y,facing,4,dt);
   a.update(dt);a.club.visible=false;
  }
 }
 greet(role){const p=this.people.find(v=>v.role===role);if(p)p.pulse=3.0}
}
