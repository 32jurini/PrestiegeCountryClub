import {retailStock} from './city-retail.js?v=clubs1';
import {COURSES} from './world.js?v=north1';
import {restAtLodge} from './locker.js?v=north1';
import {car as buildCar} from './estate.js?v=clubs1';
import {vehicles,paintOptions} from './vehicles.js?v=showroom1';
import {homes,clubTuning,foodEnergy,villageTime} from './club-life.js?v=village2';
import {courseGuide} from './course-guide.js?v=north1';
import * as T from 'three';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {apparelMark} from './pro-gear.js?v=village1';
import {display} from './pavilion.js?v=clubs1';
import {itemById,wallet,checkout,slots,catalog,storeGroceries,eat,feedDog,sleep,buyHome,tuneClub,selectCar,styleCar} from './locker.js?v=north1';

export function concierge({lobby,room,active,go,gear,visit,refresh}){
 const $=id=>document.getElementById(id),dialog=$('pavilionDialog'),body=$('pavilionBody'),walk=lobby.walk;
 let messageTimer;
 const note=t=>{const status=$('walkStatus');clearTimeout(messageTimer);status.textContent=t;messageTimer=setTimeout(()=>{if(status.textContent===t)status.textContent=''},6500)};
 const button=(text,fn,parent=body)=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=fn;parent.append(b);return b};
 const text=t=>{const e=document.createElement('p');e.textContent=t;body.append(e);return e};
 const panel=title=>{dialog.classList.remove('vehicle-dialog');walk.keys.clear();$('pavilionTitle').textContent=title;body.replaceChildren();if(!dialog.open)dialog.showModal()};
 function checkoutPanel(role='Checkout'){
  panel('Checkout');const state=wallet();for(const id of [...walk.basket])if(state.owned.includes(id))walk.basket.delete(id);
  if(!walk.basket.size){text('Your basket is empty. Pick up an item from a shop display.');return}
  let total=0;for(const id of walk.basket){const item=itemById(id);total+=item.price;button(item.name+' · '+item.price+' cr   ×',()=>{walk.basket.delete(id);checkoutPanel(role)})}
  const balance=text('$'+total+' total · '+(state.unlimited?'Unlimited money':'$'+state.credits+' available'));
  const pay=button('Pay $'+total,async()=>{pay.disabled=true;try{await checkout([...walk.basket]);walk.basket.clear();walk.staff.greet(role);refresh();dialog.close();note('Purchase complete. Gear goes to your locker. Groceries can go in your fridge.')}catch(e){balance.textContent=e.message;pay.disabled=false}});
 }
 let preview,previewScene,previewCamera,previewRenderer,frame,owned=[];
 function stop(){cancelAnimationFrame(frame);if(preview)preview.removeFromParent();preview=null;owned.forEach(m=>m.dispose());owned=[]}
 dialog.addEventListener('close',()=>{stop();dialog.classList.remove('product-dialog')});
 function product(s,i=0,action){
  stop();const item=s.items[i];panel(s.shop);
  dialog.classList.add('product-dialog');
  const canvas=document.createElement('div');canvas.className='merch-preview';body.append(canvas);
  const apparel=item.slot==='shirt'&&item.brand;dialog.classList.toggle('apparel-dialog',!!apparel);
  if(!previewRenderer){
   previewRenderer=new T.WebGLRenderer({alpha:true,antialias:true});previewRenderer.setSize(320,185);previewScene=new T.Scene();previewScene.add(new T.HemisphereLight(0xffffff,0xadb8a4,2.6));
   const light=new T.DirectionalLight(0xffe7cc,2.3);light.position.set(2,4,3);previewScene.add(light);previewCamera=new T.PerspectiveCamera(33,320/185,.01,20);
  }
  canvas.append(previewRenderer.domElement);const tryOn=['shirt','cap'].includes(item.slot)&&lobby.local.outfit;
  if(tryOn){
   const figure=clone(lobby.local.model),parts=[];lobby.local.model.traverse(m=>parts.push(m));let index=0;
   figure.traverse(m=>{
    const original=parts[index++];if(original===lobby.local.club)m.visible=false;
    if(m.isSkinnedMesh)owned.push(m.skeleton);
    if(item.slot==='shirt'&&item.color&&Array.isArray(m.material)&&m.material[0]===lobby.local.outfit.collar){
     m.material=m.material.slice();m.material[0]=m.material[0].clone();m.material[0].color.set(item.color).multiplyScalar(.82);owned.push(m.material[0]);
    }
    if(original!==lobby.local.outfit.mesh)return;
    const slot=item.slot==='shirt'?1:7,fabric=m.material[slot].clone();owned.push(fabric);
    m.material=m.material.slice();m.material[slot]=fabric;delete fabric.userData.finish;delete fabric.userData.brand;
    if(item.slot==='cap'){fabric.color.set(item.color);apparelMark(fabric,item.brand||'',true)}
    else lobby.finish({outfit:{shirt:fabric}},item.id);
   });
   preview=new T.Group();preview.add(figure);figure.position.set(0,0,0);figure.rotation.y=0;
  }else preview=display(item);
  previewScene.add(preview);preview.updateMatrixWorld(true);
  const bounds=new T.Box3().setFromObject(preview),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
  const focus=tryOn?new T.Vector3(center.x,bounds.max.y-size.y*(item.slot==='cap'?.12:.30),center.z):center;
  previewCamera.position.set(focus.x+.18,focus.y+.07,focus.z+(tryOn?size.y*(item.slot==='cap'?.55:.87):Math.max(size.y,size.x*.7)*2.2+.1));previewCamera.lookAt(focus);
  let angle=0;
  previewRenderer.setSize(apparel?520:320,apparel?415:185);previewCamera.aspect=apparel?520/415:320/185;previewCamera.updateProjectionMatrix();
  if(apparel){
   const views=document.createElement('div');views.className='apparel-views';canvas.append(views);
   for(const [label,value] of [['Front',0],['Side',Math.PI/2],['Back',Math.PI]])button(label,()=>{angle=value},views);
  }
  function spin(){preview.rotation.y=apparel?angle:tryOn?.27*Math.sin(performance.now()*.0008):preview.rotation.y+.009;previewRenderer.render(previewScene,previewCamera);frame=requestAnimationFrame(spin)}spin();
  const name=document.createElement('h3');name.textContent=item.name;body.append(name);
  text((slots[item.slot]||'Provisions')+' · '+(item.private?'Account exclusive':item.price?'$'+item.price.toLocaleString():'Starter equipment'));
  const use={
   driver:'Built for long tee shots and open fairways.',
   wood:'A long club for tight tee shots or a second shot from the fairway.',
   hybrid:'For long approaches from the fairway or light rough.',
   irons:'Equip this set to replace the irons in your golf bag.',
   wedge:'Use for short approaches, chips, and bunker escapes.',
   putter:'Use on the green to roll the ball toward the cup.',
   shirt:'Equip this polo in your Locker to wear it on the course and around the clubhouse.',
   cap:'Equip this cap in your Locker to wear it on the course and around the clubhouse.',
   ball:'Equip this ball in your Locker to change the ball you play with.',
   provision:'Take it to checkout. Take your groceries home to the fridge.',
   bag:'Equip this bag in your Locker to carry it around the clubhouse and on the course.'
  };
  text([item.detail,use[item.slot]].filter(Boolean).join(' '));
  if(apparel){
   const colors=document.createElement('div');colors.className='shirt-colors';body.append(colors);
   for(const variant of catalog.filter(v=>v.slot==='shirt'&&v.brand===item.brand&&v.name.split(' · ')[0]===item.name.split(' · ')[0])){
    const swatch=button(variant.name.split(' · ').at(-1),()=>product({...s,items:[variant]},0,s.items.length===1&&variant.id===item.id?action:undefined),colors);
    swatch.style.borderLeft='12px solid '+variant.color;swatch.setAttribute('aria-pressed',String(variant.id===item.id));
   }
  }
  if(action){button(action.textContent,()=>{dialog.close();action.click()}).disabled=action.disabled;return}
  if(s.items.length>1){const nav=document.createElement('select');nav.ariaLabel='Items on this display';s.items.forEach((opt,n)=>nav.add(new Option(opt.name,n,false,n===i)));nav.onchange=()=>product(s,Number(nav.value));body.append(nav)}
  const purchased=wallet().owned.includes(item.id),picked=walk.basket.has(item.id);
  button(purchased?'In your locker':picked?'Return to shelf':'Carry to checkout',()=>{if(picked)walk.basket.delete(item.id);else walk.basket.add(item.id);dialog.close();note(picked?'Item returned.':'In your basket. Follow the signs to Checkout.')}).disabled=purchased;
 }
 async function perform(action,message,reopen){
  try{
   const result=await action();refresh();
   if(result!==false&&message)note(message);
   if(reopen)reopen();else dialog.close();
  }catch(error){text(error.message)}
 }
 function fridge(){
  panel('Kitchen fridge');const state=wallet();
  button('Put groceries in fridge',()=>perform(storeGroceries,'Groceries stored.',fridge)).disabled=!Object.keys(foodEnergy).some(id=>state.provisions[id]>0);
  for(const [id,count] of Object.entries(state.fridge)){
   if(!count||!foodEnergy[id])continue;
   button(itemById(id).name+' × '+count+' · +'+foodEnergy[id]+' energy',()=>perform(()=>eat(id),'Energy restored.',fridge)).disabled=state.energy>=100;
  }
 }
 function fitting(){
  panel('Club Workshop');button('Checkout',()=>checkoutPanel('Club Workshop cashier'));
  const state=wallet(),select=document.createElement('select');select.ariaLabel='Owned club';
  for(const id of state.owned){
   const item=itemById(id);
   if(!item||!['driver','wood','hybrid','irons','wedge','putter'].includes(item.slot))continue;
   select.add(new Option(item.name,id));
  }
  body.append(select);const current=text('');
  function show(){current.textContent=clubTuning[wallet().tuning[select.value]||'standard'].label}
  select.onchange=show;show();
  for(const [key,setup] of Object.entries(clubTuning))button(setup.label+(key==='standard'?' · Free':' · $45'),()=>perform(()=>tuneClub(select.value,key),'Club fitting saved.',show));
 }
 const vehiclePhotos=new Map();
 let showroomRenderer;
 function vehiclePhoto(id,options){
  const spec=vehicles[id],key=[id,options?.color,options?.wheels].join(':');
  if(vehiclePhotos.has(key))return vehiclePhotos.get(key);
  if(!showroomRenderer){
   showroomRenderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
   showroomRenderer.setSize(560,290);showroomRenderer.setClearColor('#20343e');
  }
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,560/290,.1,30);
  camera.position.set(5.3,2.8,-6.6);camera.lookAt(0,.66,0);
  const keyLight=new T.DirectionalLight('#fff2d8',3.25);keyLight.position.set(-3,7,-4);
  const fill=new T.DirectionalLight('#bad5ff',2.2);fill.position.set(4,3,5);
  const floor=new T.Mesh(new T.PlaneGeometry(18,18),new T.MeshStandardMaterial({color:'#334c58',roughness:.75}));
  floor.rotation.x=-Math.PI/2;floor.position.y=-.015;
  const model=buildCar(spec,options||spec).g;
  scene.add(model,floor,keyLight,fill,new T.HemisphereLight('#e8f4ff','#5b5862',1.55));
  showroomRenderer.render(scene,camera);
  const source=showroomRenderer.domElement.toDataURL('image/webp',.87);
  model.traverse(mesh=>mesh.geometry?.dispose());floor.geometry.dispose();floor.material.dispose();
  if(vehiclePhotos.size>=36)vehiclePhotos.delete(vehiclePhotos.keys().next().value);
  vehiclePhotos.set(key,source);return source;
 }
 function vehiclePanel(garage){
  panel(garage?'Club Garage':'Prestiege Motors');dialog.classList.add('vehicle-dialog');
  const state=wallet(),grid=document.createElement('div');grid.className='vehicle-grid';body.append(grid);
  function photo(id,owned){
   const img=document.createElement('img');img.className='vehicle-photo';
   img.alt='In-game '+vehicles[id].name+' from the front three-quarter angle';
   img.src=vehiclePhoto(id,owned);return img;
  }
  for(const [id,car] of Object.entries(vehicles)){
   const owned=state.cars[id];if(garage&&!owned)continue;
   const status=owned?(state.activeCar===id?'Active car':'Owned'):'$'+car.price.toLocaleString();
   const card=button('',()=>{
    panel(car.name);dialog.classList.add('vehicle-dialog');body.append(photo(id,owned));
    text(car.description);text(status+' · In-game top speed '+Math.round(car.speed*2.237)+' mph');
    button(owned?'Select for driving':'Buy and select',()=>perform(()=>selectCar(id,!owned),'Vehicle selected.',()=>vehiclePanel(garage)));
    button('Back to '+(garage?'garage':'showroom'),()=>vehiclePanel(garage));
    if(!garage||!owned)return;
    const colors=document.createElement('select');colors.ariaLabel='Paint color';
    ['Deep teal','Silver','Gold','Red','Ivory','Plum'].forEach((label,i)=>colors.add(new Option(label,paintOptions[i])));
    if(paintOptions.includes(owned.color))colors.value=owned.color;
    const wheels=document.createElement('input');wheels.type='checkbox';wheels.checked=owned.wheels;
    const label=document.createElement('label');label.append(wheels,' Gold rims');body.append(colors,label);
    button('Save customization',()=>perform(()=>styleCar(id,colors.value,wheels.checked),'Car customized.',()=>vehiclePanel(garage)));
   },grid);
   const title=document.createElement('strong'),detail=document.createElement('small');
   title.textContent=car.name+' · '+status;detail.textContent=car.description;
   card.append(photo(id,owned),title,detail);
  }
 }
 function realty(){
  panel('Prestiege Realty');const state=wallet();
  homes.forEach((house,index)=>{
   const label=house.name+' · '+(index===state.home?'Current home':index<state.home?'Previous home':'$'+house.price.toLocaleString());
   button(label,()=>{panel(house.name);text(index===1?'Warm siding and two side wings.':'A columned estate with a double-height entry, upper galleries, and furnished side rooms.');button('Upgrade · $'+house.price.toLocaleString(),()=>perform(()=>buyHome(index),'Home upgrade complete.',realty));}).disabled=index<=state.home;
  });
 }
 walk.inspect=product;
 function departures(){
  if(room.connected){dialog.close();room.beginVote(walk.venue.courses,walk.venue.id);return}
  if(!walk.hasBag){panel('Grab your golf bag');text('Pick up your bag at Member Lockers before heading to the course.');button('Got it',()=>dialog.close());return}
  panel(walk.venue.name+' · Tee sheet');
  for(const course of walk.venue.courses)button(COURSES[course].name,()=>courseGuide(course,key=>{
   dialog.close();
   if(walk.venueSite)go(key);else walk.depart(key,()=>go(key));
  }));
 }
 function interact(){
  if(!active()||walk.drive)return;
  const s=walk.outside?walk.estate.interact():walk.nearest();if(!s)return;
  if(s.id==='closed'||(!walk.outside&&walk.estate.life?.night&&(s.items||s.id==='pay'))){panel('Shop closed');text('Village shops open from 07:00 to 20:00.');return}
  if(s.id==='hotel'){
   panel(s.site.name);text('Rest at the lodge to restore your energy.');
   button('Rest',async()=>{await restAtLodge();refresh();dialog.close();note('Energy restored.')});return;
  }
  if(s.id==='info'){
   panel(s.site.name);text('Take the northern highway from Palms to Juniper Canyon. Continue northwest to Silverlake Lodge. Visit a clubhouse before it appears as a fast-travel stop.');return;
  }
  if(s.id==='coast-courses'){walk.enterArcade(false,s.site);return}
  if(s.id==='retail'){
   if(walk.estate.life?.night){panel('Shop closed');text('Village shops open from 07:00 to 20:00.');return}
   const browse=()=>{
    panel(s.site.name);button('Checkout',()=>checkoutPanel(s.site.name+' cashier'));
    for(const department of s.site.departments)button(department,()=>{
     panel(department);button('Back to storefront',browse);
     const items=retailStock(department,catalog);
     for(const [index,item] of items.entries())button(item.name+' · $'+item.price,()=>product({shop:department,items},index));
    });
   };
   browse();return;
  }
  if(s.id==='recovery'){
   panel('Recovery Lounge');text('Rest before your next round to restore your energy.');
   button('Rest',()=>perform(restAtLodge,'Energy restored.'));return;
  }
  if(s.id==='gallery'){
   panel(walk.venue.gallery);
   text(walk.venue.courses.map(key=>COURSES[key].name).join(' · '));
   button('View tee sheet',departures);return;
  }
  if(s.id==='fridge'){fridge();return}
  if(s.id==='tv'){note(walk.estate.home.toggleTV()?'TV on · Club sports channel':'TV off');return}
  if(s.id==='dog'){
   walk.estate.home.greet();panel('Your dog');
   button('Feed a biscuit',()=>perform(feedDog,'Your dog enjoyed the biscuit.')).disabled=!wallet().provisions['dog-treat'];
   return;
  }
  if(s.id==='sleep'){panel('Bedroom');button('Sleep until morning',()=>perform(sleep,'Rested · Energy restored.')).disabled=!villageTime(wallet().clockOffset).night;return}
  if(s.id==='neighbor'){walk.staff.greet(s.name);panel(s.name);text(s.line);button('See you',()=>dialog.close());return}
  if(s.id==='motors'||s.id==='garage'){vehiclePanel(s.id==='garage');return}
  if(s.id==='realty'){realty();return}
  if(s.id==='fitting'){fitting();return}
  if(s.id==='exit'){walk.exitArcade();return}
  if(s.id==='range'){go('range');return}
  if(s.id==='services'){walk.staff.greet('Member services');panel('Member services');for(const [name,id] of [['My Player','golfer'],['Club information','about']])button(name,()=>{dialog.close();visit(id)});return}
  if(s.items){product(s);return}
  if(s.id==='pay'){const role=s.staff||(s.site?s.site.name+' cashier':'Checkout');walk.staff.greet(role);checkoutPanel(role);return}
  if(s.id==='locker'){panel('Member lockers');button(walk.hasBag?'Collect equipped bag again':'Grab my golf bag',()=>{walk.carry();dialog.close();note('Bag collected. Follow the signs to Course departures.')});button('Equip items from my locker',()=>{dialog.close();gear()});return}
  if(s.id==='depart')departures();
 }
 $('walkUse').onclick=interact;$('pavilionClose').onclick=()=>dialog.close();
 const sprint=$('sprintToggle');
 sprint.onclick=()=>{if(!active()||walk.drive||walk.estate.driving)return;walk.sprintToggle=!walk.sprintToggle;sprint.setAttribute('aria-pressed',String(walk.sprintToggle));sprint.textContent=(walk.sprintToggle?'Sprint on':'Sprint')+' · '+(walk.controllerPrompts?'L3':'Shift')};
 const keys=/^(Arrow(Up|Down|Left|Right)|Key[WASD]|Shift(Left|Right))$/;
 window.addEventListener('keydown',e=>{if(!active()||e.ctrlKey||e.metaKey||e.altKey||walk.drive)return;if(keys.test(e.code)||(e.code==='Space'&&walk.outside&&walk.estate.driving)){e.preventDefault();walk.keys.add(e.code)}if(e.code==='KeyE'&&!e.repeat){e.preventDefault();interact()}});
 window.addEventListener('keyup',e=>walk.keys.delete(e.code));
 return {inspect(item,view,action){product({shop:view==='locker'?'Locker':'Store',items:[item]},0,action)},hint(s,bag,n){$('walkUse').hidden=!s;$('walkUse').textContent=s?(walk.controllerPrompts?'×   ':'E   ')+s.label:'';$('walkInventory').textContent=(bag?'Bag collected':'Bag in locker')+'   ·   Basket '+n}};
}
