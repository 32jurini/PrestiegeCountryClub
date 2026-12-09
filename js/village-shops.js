import {retailStock} from './city-retail.js?v=clubs1';
import {urbanBusinesses} from './metro.js?v=clubs1';
import {finish,contactPatch} from './interior-finishes.js?v=village1';
import * as T from 'three';
import {buildings} from './village-roads.js?v=clubs1';
import {SlidingEntrance,serviceCounter} from './club-fixtures.js?v=human1';
import {catalog,itemById} from './locker.js?v=north1';

const clearGlass=new T.MeshStandardMaterial({color:0xb3d6d7,transparent:true,opacity:.23,side:T.DoubleSide,depthWrite:false,roughness:.2});
const invisible=new T.MeshBasicMaterial({visible:false});
function stockCopies(group,product,placements){
 product.updateMatrixWorld(true);const transform=new T.Object3D(),matrix=new T.Matrix4();
 product.traverse(mesh=>{
  if(!mesh.isMesh)return;
  const copies=new T.InstancedMesh(mesh.geometry,mesh.material,placements.length);
  placements.forEach(([x,y,z,scale,yaw],i)=>{
   transform.position.set(x,y,z);transform.scale.setScalar(scale);transform.rotation.y=yaw;transform.updateMatrix();
   copies.setMatrixAt(i,matrix.multiplyMatrices(transform.matrix,mesh.matrixWorld));
  });
  copies.castShadow=true;copies.receiveShadow=true;group.add(copies);
 });
}
function shopLighting(g,b,tools){
 const {box,sign}=tools,{x,z,w,d,tone}=b,back=z-d/2,market=b.short==='Market'||b.type==='market';
 for(const k of [-1,1]){
  const cx=x+k*w*.30;
  for(let j=-3;j<=3;j++)box(g,cx+j*.43,1.29,back+.135,.37,2.44,.11,j%2?'#aa9376':'#b6a083');
  sign(g,market?(k<0?'ORCHARD PRODUCE':'THE PANTRY'):(k<0?'CLUB FITTING':'THE WORKBENCH'),cx,2.03,back+.21,3.10,.47,tone,'#f1ead5');
  box(g,cx,.81,back+.53,3.20,.12,.80,'#c5ad8b');
  for(let j=-2;j<=2;j++){
   if(market){box(g,cx+j*.47,.97,back+.54,.38,.24,.41,'#967e61');box(g,cx+j*.47,1.11,back+.54,.38,.04,.41,'#c0a57b')}
   else{const bx=cx+j*.43;box(g,bx,1.48,back+.28,.031,.72,.031,'#c1c3b5').rotation.z=.13;box(g,bx+.012,1.83,back+.28,.12,.07,.05,'#607276');box(g,bx,1.18,back+.28,.052,.17,.05,'#695d4c')}
  }
  box(g,x+k*(w/2-.14),.20,z,.09,.32,d-.08,'#627269');
  box(g,x+k*(w/2-.19),2.78,z,.13,.23,d-.12,tone);
  for(let j=-1;j<=1;j++){
   const cz=z+j*d*.31;
   box(g,x+k*w*.25,3.64,cz,1.7,.065,.54,'#67746e');
   box(g,x+k*w*.25,3.60,cz,1.56,.019,.43,'#fff2d4');
   for(const a of [-1,1])box(g,x+k*w*.25+a*.61,3.81,cz,.025,.35,.025,'#5e6866');
  }
 }
}
export class VillageShops{
 constructor(estate,group,tools){
  this.locations=[];this.targets=[];this.stations=[];this.walls=[];
  const {box,part,mat,sign,display}=tools;
  for(const b of [...buildings,...urbanBusinesses]){
   const {x,z,w,d,front,tone,name}=b,market=b.short==='Market'||b.type==='market',back=z-d/2;
   const building={...b,door:new SlidingEntrance(estate.scene,x,front,.13)};this.locations.push(building);
   const oak=market?'#a79273':'#8c7b68',stone='#c5c3b3',frame='#4b5b5b';
   box(group,x,.05,z,w,.12,d,finish(market?'tile':'slate',w/2,d/2));box(group,x,4.1,z,w+.55,.25,d+.7,frame);
   box(group,x,1.96,back,w,3.92,.16,finish('brick',w/3,1.4));
   for(const k of [-1,1]){
    box(group,x+k*w/2,1.96,z,.16,3.92,d,finish('brick',d/3,1.4));
    for(let j=.3;j<d;j+=.45)box(group,x+k*(w/2+.10),1.84,front-j,.075,3.62,.11,oak);
    const span=w/2-2.93,wx=x+k*(2.93+span/2);
    box(group,wx,.30,front,span,.6,.19,stone);
    part(group,new T.BoxGeometry(span,2.26,.050),clearGlass,wx,1.72,front);
    for(let j=0;j<=3;j++)box(group,x+k*(2.93+j*span/3),1.70,front,.075,2.36,.09,frame);
    box(group,wx,2.86,front,span,.11,.17,frame);
   }
   box(group,x,3.46,front,w,1.03,.24,tone);box(group,x,3.05,front+.46,w+.54,.12,1.20,oak);
   sign(group,name.toUpperCase(),x,3.55,front+.135,market?8.1:7.8,.73,tone,'#f6f0dc');
   for(const k of [-1,0,1])box(group,x+k*w*.32,3.87,z,.13,.05,d*.78,'#eee8ce');
   if(b.courses){
    box(group,x,3.02,front+.9,w+.65,.19,2.24,'#e1dbca');
    for(const side of [-1,1])for(const span of [.23,.46]){
     const px=x+side*w*span;
     box(group,px,1.5,front+1.55,.24,3,.24,'#dfdccc');
     this.walls.push([px,front+1.55,.25,.25]);
    }
   }
   shopLighting(group,b,tools);
   for(const k of [-1,1])this.walls.push([x+k*w*.30,back+.53,1.82,.63]);
   // Cashier and terminal sit on the customer side of the back wall under the lane number.
   const deskZ=back+2.10;
   serviceCounter(group,this,x,deskZ,b.courses?'Clubhouse reception':b.service==='hotel'||b.service==='info'?'Reception':'Checkout',tone,{box,sign});
   this.walls.push([x,deskZ-.88,.40,.37]);
   this.stations.push({x,z:deskZ+1,site:building,id:b.courses?'coast-courses':b.departments?'retail':b.service|| (b.id==='harbor-outfitters'||b.stock?'pay':market?'pay':b.short==='Realty'?'realty':b.short==='Motors'?'motors':b.short==='Garage'?'garage':'fitting'),label:b.courses?'Enter clubhouse':b.departments?'Browse gear & checkout':b.service==='hotel'?'Front desk':b.service==='info'?'Visitor information':b.service==='motors'?'Browse cars':b.service==='garage'?'Open garage':b.service==='fitting'?'Equipment fitting':b.id==='harbor-outfitters'||b.stock?'Checkout':market?'Checkout':b.short==='Realty'?'Browse houses':b.short==='Motors'?'Browse cars':b.short==='Garage'?'Open garage':'Club fitting & checkout'});
   estate.walk.staff.post(estate.scene,x,deskZ-.88,name+' cashier',market?'female':'male',market?'#56715d':'#607389',market?'#8a5b46':'#bb8b69','talk').floorHeight=.120;
   sign(group,b.courses?'MEMBER SERVICES  /  TEE TIMES':b.id==='harbor-outfitters'?'COASTAL GOLF  /  OUTFITTERS':b.departments?'GEAR  /  CHECKOUT':market?'PRODUCE  /  PANTRY':b.short==='Realty'?'HOMES  /  PROPERTY':'FITTING  /  REPAIRS',x,2.40,back+.102,5.4,.44,tone,'#eae4ca');
   const samples=b.departments?.flatMap(name=>retailStock(name,catalog).slice(0,2).map(item=>item.id));
   const ids=samples||b.stock||(b.service==='fitting'?['pg-s159']:b.id==='harbor-outfitters'?['tm-mg4','pg-s159','studio-links','sm-c130']:!market&&b.short!=='Workshop'?[]:market?(b.id?.startsWith('metro-business-')?['market-water','market-coffee','market-bar']:['market-water','market-coffee','market-trail','market-granola','market-apple','market-orange','market-pear','market-bar','dog-treat']):['tm-mg4','pg-s159','studio-links','sm-c130']);
   for(const [j,id] of ids.entries()){
    const item=itemById(id),center=j>=4,side=j===8?-1:(j%4<2)?-1:1,face=-side;
    const sx=x+side*(center?(j===8?5.3:3.45):w/2-1.75),sz=j===8?z-4.60:z+(j%2?2.64:-1.97),sy=market?.79:.81;
    const h=market&&!center?2.14:market?.73:1.29,stockZ=j===8?1.30:center?2.93:3.72;
    box(group,sx,.36,sz,1.30,.70,stockZ,tone);box(group,sx,sy-.062,sz,1.51,.124,stockZ+.12,finish('oak',2,1));
    for(const k of [-1,1])box(group,sx+k*.62,.44,sz,.058,.53,stockZ-.06,'#a89c83');
    contactPatch(estate.scene,sx,.122,sz,2.3,stockZ+1.18);
    const goods=new T.Group();goods.name=item.name;goods.position.set(sx,sy,sz);goods.rotation.y=face*Math.PI/2;estate.scene.add(goods);
    const tiers=market&&!center?3:1,placements=[];
    if(market&&!center){
     box(group,sx+side*.66,1.46,sz,.08,2.35,stockZ,'#617470');
     for(const k of [-1,1])box(group,sx,1.50,sz+k*stockZ/2,1.49,2.24,.07,'#798984');
     const header=sign(group,(j<2?'CHILLED  /  ':'PANTRY  /  ')+item.name.toUpperCase(),sx+face*.74,2.54,sz,stockZ-.05,.24,tone);header.rotation.y=face*Math.PI/2;
     box(group,sx,2.66,sz,1.53,.10,stockZ+.13,'#a4b1a9');
     for(let row=1;row<tiers;row++){box(group,sx,sy+row*.54-.035,sz,1.46,.07,stockZ-.035,'#c3c9be');box(group,sx+face*.73,sy+row*.54-.025,sz,.024,.050,stockZ,'#d1c4a8')}
    }else if(center){
     // Shallow timber bins, with the fruit exposed above the lip.
     for(const k of [-1,1]){
      box(group,sx+k*.723,sy+.063,sz,.055,.16,stockZ+.05,'#977952');box(group,sx,sy+.063,sz+k*stockZ*.5,1.47,.16,.06,'#977952');
     }
     box(group,sx,sy+.07,sz,1.43,.14,.055,'#977952');
    }
    const cols=market?(center?7:9):3,depth=market?3:1;
    for(let row=0;row<tiers;row++)for(let c=0;c<cols;c++)for(let n=0;n<depth;n++){
     const wobble=market&&center?Math.sin(c*17+n*4)*.036:0;
     placements.push([((c+.5)/cols-.5)*(stockZ-.21)+wobble,row*.54,.04+(n-(depth-1)/2)*.34+wobble,market?1.23:.91,center?wobble*3:0]);
    }
    stockCopies(goods,display(item),placements);
    const station={site:building,x:sx+face*1.22,z:sz,shop:name,label:'Inspect '+item.name,items:[item]};this.stations.push(station);
    this.walls.push([sx,sz,1.00,stockZ/2+.25]);
    const ticket=sign(estate.scene,item.name+'  ·  $'+item.price,sx+face*.77,sy-.122,sz,Math.min(stockZ-.1,2.82),.21,tone,'#f3ecd7');ticket.rotation.y=face*Math.PI/2;
    const hit=part(estate.scene,new T.BoxGeometry(1.48,h,stockZ),invisible,sx,sy+h/2-.14,sz);
    for(const o of [ticket,hit]){o.userData={station,index:0};this.targets.push(o)}
   }
  }
 }
 buildingAt(x,z){
  return this.locations.find(b=>Math.abs(x-b.x)<b.w/2-.12&&Math.abs(z-b.z)<b.d/2+.12);
 }
 canWalk(x,z){
  for(const b of this.locations){
   const dx=Math.abs(x-b.x);
   if(Math.abs(dx-b.w/2)<.27&&Math.abs(z-b.z)<b.d/2+.23)return false;
   if(dx<b.w/2+.21&&(Math.abs(z-(b.z-b.d/2))<.26||Math.abs(z-b.front)<.26&&!b.door.allows(x)))return false;
  }
  return !this.walls.some(([cx,cz,hx,hz])=>Math.abs(x-cx)<hx&&Math.abs(z-cz)<hz);
 }
 station(pos){
  const here=this.buildingAt(pos.x,pos.z);if(!here)return;
  let best,d=2.0;for(const s of this.stations)if(s.site===here){
   const n=Math.hypot(pos.x-s.x,pos.z-s.z);if(n<d){d=n;best=s}
  }return best;
 }
 pick(pos,ray){
  const here=this.buildingAt(pos.x,pos.z);if(!here||this.closed)return;
  const hit=ray.intersectObjects(this.targets.filter(o=>o.userData.station.site===here),false)[0];return hit?.object.userData;
 }
}
