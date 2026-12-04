import {drawMap} from './club-map.js?v=village2';
import {buildings} from './village-roads.js?v=motors1';
import {homes} from './club-life.js?v=village2';
import {wallet} from './locker.js?v=bagground1';
export function clubPhone(walk,room,openFriends,canOpen){
 const dialog=document.querySelector('#clubPhone'),screen=dialog.querySelector('section');
 const history=[];
 function button(label,action,parent=screen){
  const b=document.createElement('button');b.textContent=label;b.onclick=action;parent.append(b);return b;
 }
 function page(title){
  screen.classList.remove('phone-launcher');screen.replaceChildren();const h=document.createElement('h2');h.textContent=title;screen.append(h);
 }
 function map(){
  page('Village map');
  const mapView=document.createElement('div');mapView.className='phone-map';screen.append(mapView);
  const canvas=document.createElement('canvas');canvas.width=184;canvas.height=164;
  drawMap(walk,canvas,true);mapView.append(canvas);
  for(const [label,short,x,z,arrival,inside] of [
   ['Home','Home',-12,66,64.9],['Clubhouse','Club',0,-97,38,true],
   ...buildings.map(b=>[b.name,b.short,b.x,b.z,b.front+2])
  ]){
   const pin=button(short,()=>{
    const e=walk.estate;
    if(inside)walk.enterArcade();else{
     if(!walk.outside)walk.exitArcade();
     e.pos.set(x,.075,label==='Home'?64+.9*homes[wallet().home].depth:arrival);walk.viewYaw=label==='Home'?Math.PI:0;
    }
    walk.velocity.set(0,0);walk.lastMode=null;dialog.close();
   },mapView);
   pin.className='map-pin';pin.title='Travel to '+label;pin.setAttribute('aria-label',pin.title);
   pin.style.left=(92+x*1.23)/184*100+'%';pin.style.top=(15+(z+102)*.75)/164*100+'%';
  }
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
   p.textContent=state.unlimited?'Unlimited credits':state.credits.toLocaleString()+' credits';
   screen.append(p);button('Back',home);
  });
 }
 function toggle(){
  if(dialog.open){dialog.close();return}
  if(!canOpen()||walk.drive||walk.estate.driving)return;
  walk.keys.clear();walk.velocity.set(0,0);home();dialog.showModal();
 }
 document.querySelector('#openClubPhone').onclick=toggle;dialog.querySelector('.phone-close').onclick=toggle;
 window.addEventListener('keydown',event=>{if(event.code==='KeyQ'&&!event.repeat&&!event.target.matches?.('input,textarea,select'))toggle()});
 return {receive};
}
