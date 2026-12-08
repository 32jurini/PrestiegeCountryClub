import {drawMap} from './club-map.js?v=clubs1';
import {buildings} from './village-roads.js?v=clubs1';
import {discovered,outdoorMapPoint} from './coast.js?v=clubs1';
import {urbanBusinesses} from './metro.js?v=clubs1';
import {wallet} from './locker.js?v=north1';
export function clubPhone(walk,room,openFriends,canOpen){
 const dialog=document.querySelector('#clubPhone'),screen=dialog.querySelector('section');
 const history=[];
 function button(label,action,parent=screen){
  const b=document.createElement('button');b.textContent=label;b.onclick=action;parent.append(b);return b;
 }
 function page(title){
  dialog.classList.remove('map-expanded');screen.classList.remove('phone-launcher');screen.replaceChildren();const h=document.createElement('h2');h.textContent=title;screen.append(h);
 }
 function map(){
  page('Regional map');dialog.classList.add('map-expanded');
  const views=document.createElement('div');views.className='map-views';screen.append(views);
  const viewport=document.createElement('div');viewport.className='map-viewport';screen.append(viewport);
  const mapView=document.createElement('div');mapView.className='phone-map';viewport.append(mapView);
  const canvas=document.createElement('canvas');canvas.width=184;canvas.height=164;
  drawMap(walk,canvas,true);mapView.append(canvas);
  const destinations=[
   {id:'prestiege',name:'Prestiege Clubhouse',short:'Clubhouse',x:0,z:-94,courses:true},
   ...buildings,...urbanBusinesses
  ];
  const pins=[];
  for(const place of destinations){
   const {id,name,short,x,z,courses}=place;
   const known=!id||discovered(id);
   if(!known&&!courses)continue;
   const pin=button(known?short:'?',()=>{
    if(!courses){walk.waypoint=name;hint.textContent='Route marked to '+name+'.';drawMap(walk,canvas,true);return}
    const estate=walk.estate;estate.mode='foot';estate.speed=0;
    if(id==='prestiege')walk.enterArcade();
    else{
     if(!walk.outside)walk.exitArcade();
     estate.mode='foot';estate.speed=0;estate.pos.set(place.x,.075,place.front+2);walk.viewYaw=0;
    }
    walk.velocity.set(0,0);walk.lastMode=null;dialog.close();
   },mapView);
   pin.disabled=!known;
   pin.className='map-pin';pin.title=known?(courses?'Travel to ':'Mark route to ')+name:'Discover this clubhouse in person';
   pin.setAttribute('aria-label',pin.title);
   const point=outdoorMapPoint(x,z);pins.push({pin,point,courses});
   pin.style.left=point.x/184*100+'%';pin.style.top=point.y/164*100+'%';
  }
  function zoom(scale,x=0,z=0){
   const center=scale===1?{x:92,y:82}:outdoorMapPoint(x,z);
   mapView.style.transform='translate('+(92-center.x*scale)/184*100+'%,'+(82-center.y*scale)/164*100+'%) scale('+scale+')';
   for(const {pin,point,courses} of pins){
    const x=92+(point.x-center.x)*scale,y=82+(point.y-center.y)*scale;
    pin.hidden=x<12||x>172||y<9||y>155||(scale===1&&!courses);
    pin.style.transform='translate(-50%, -50%) scale('+(1/scale)+')';
   }
  }
  button('Region',()=>zoom(1),views);
  button('Village',()=>zoom(3,8,-4),views);
  button('Marina & Palms',()=>zoom(2.45,280,-179),views);
  button('Juniper & Silverlake',()=>zoom(2.5,222,-552),views);
  zoom(1);
  const hint=document.createElement('p');hint.textContent='Visit a clubhouse to unlock fast travel.';screen.append(hint);
  button('Back',home);
 }
 function messages(){
  page('Lobby messages');
  const list=document.createElement('div');list.className='phone-messages';screen.append(list);
  for(const line of history.slice(-12)){const p=document.createElement('p');p.textContent=line;list.append(p)}
  const form=document.createElement('form'),input=document.createElement('input');input.maxLength=160;input.placeholder='Message your lobby';input.setAttribute('aria-label','Message');input.disabled=!room.connected;
  form.append(input);button('Send',()=>{},form).disabled=!room.connected;
  form.onsubmit=event=>{event.preventDefault();const value=input.value.trim();if(!room.connected||!value)return;input.value='';room.send({type:'chat',text:value});receive({from:room.role,text:value});};
  screen.append(form);if(!room.connected){const p=document.createElement('p');p.textContent='Join a lobby to send messages.';screen.append(p)}
  button('Back',home);
 }
 function receive(data){
  const member=room.members[data.from];
  if(!member||typeof data.text!=='string')return;
  history.push(member.name+' · '+data.text.slice(0,160));if(history.length>40)history.shift();
  if(dialog.open&&screen.querySelector('form')){
   const draft=screen.querySelector('input').value;messages();screen.querySelector('input').value=draft;
  }
 }
 function home(){
  page('Club Phone');screen.classList.add('phone-launcher');
  const grid=document.createElement('div');grid.className='phone-apps';screen.append(grid);
  function app(icon,label,color,open){
   const tile=button('',open,grid),glyph=document.createElement('span');
   glyph.textContent=icon;glyph.style.background=color;glyph.setAttribute('aria-hidden','true');
   tile.append(glyph,document.createTextNode(label));
  }
  app('⌖','Map','#318c72',map);
  app('✉','Messages','#416bb7',messages);
  app('♣','Friends','#815eb1',()=>{dialog.close();openFriends()});
  app('◈','Wallet','#a56c35',()=>{
   page('Club wallet');const p=document.createElement('p');const state=wallet();
   p.textContent=state.unlimited?'Unlimited money':'$'+state.credits.toLocaleString();
   screen.append(p);button('Back',home);
  });
 }
 function toggle(){
  if(dialog.open){dialog.close();return}
  if(!canOpen()||walk.drive||(walk.estate.driving&&!walk.vrActive))return;
  walk.keys.clear();walk.velocity.set(0,0);home();dialog.showModal();
 }
 document.querySelector('#openClubPhone').onclick=toggle;dialog.querySelector('.phone-close').onclick=toggle;
 window.addEventListener('keydown',event=>{if(event.code==='KeyQ'&&!event.repeat&&!event.target.matches?.('input,textarea,select'))toggle()});
 return {receive};
}
