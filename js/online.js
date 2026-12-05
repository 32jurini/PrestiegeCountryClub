import {canyonClub,lakeClub} from './uptown.js?v=north1';
import {resortClub} from './metro.js?v=north1';
import {coastClub} from './coast.js?v=north1';
const courses = ['royal', 'ocean', 'summit', 'misty', 'dunes', 'mesa','juniper','silverlake'];
export class OnlineRoom {
 constructor({onStatus,onStart,onState,onDisconnect,onHosted,onParty,onVote,profile}) {
  this.onVote=onVote;this.ballot=null;
  this.onParty=onParty;this.profile=profile;
  this.onStatus=onStatus;this.onStart=onStart;this.onState=onState;this.onDisconnect=onDisconnect;this.onHosted=onHosted;
  this.peer=null;this.connection=null;this.role='';this.room='';this.connected=false;
 }
 status(value){this.onStatus?.(value)}
 async peerClass(){
  const module=await import('https://cdn.jsdelivr.net/npm/peerjs@1.5.5/+esm');
  return module.Peer||module.default;
 }
 get seats(){return Object.keys(this.members||{}).sort((a,b)=>this.order.indexOf(a)-this.order.indexOf(b))}
 get remoteName(){return this.seats.filter(k=>k!==this.role).map(k=>this.members[k].name).join(', ')}
 cleanup(){
  const peer=this.peer;this.generation=(this.generation||0)+1;clearTimeout(this.joinTimer);
  this.links=new Map();this.order=['host','guest','third','fourth'];this.members={};this.ballot=null;this.peer=null;this.connected=false;this.inMatch=false;this.role='';this.room='';peer?.destroy();
 }
 roster(joined=false){this.onRoster?.(this.members,joined);this.status(this.remoteName?'Lobby · '+this.seats.length+' golfers':'Lobby open')}
 broadcast(data,except){for(const [seat,c] of this.links)if(seat!==except&&c.open)c.send(data)}
 beginVote(available=null,clubId=null){
  if(!this.connected||this.inMatch||this.ballot)return;
  if(this.role!=='host'){this.send({type:'requestVote',available,clubId});return}
  const club=[coastClub,resortClub,canyonClub,lakeClub].find(place=>place.id===clubId);
  const choices=club?.courses||available;
  const general=courses.filter(course=>!canyonClub.courses.includes(course)&&!lakeClub.courses.includes(course));
  const allowed=Array.isArray(choices)?(club?courses:general).filter(course=>choices.includes(course)):general;
  if(!allowed.length)return;
  this.ballot={id:crypto.randomUUID(),allowed,clubId:club?.id??null};this.broadcast({type:'ballot',ballot:this.ballot});this.onVote?.(this.ballot);
 }
 vote(course){
  if(!courses.includes(course)||!this.ballot||!this.ballot.allowed?.includes(course)||this.ballot[this.role])return;
  if(this.role!=='host'){this.send({type:'pick',id:this.ballot.id,course});return}
  this.pick('host',course);
 }
 pick(seat,course){
  if(!this.ballot||this.ballot[seat]||!this.ballot.allowed?.includes(course))return;
  this.ballot[seat]=course;this.broadcast({type:'ballot',ballot:this.ballot});this.onVote?.(this.ballot);
  if(!this.seats.every(k=>this.ballot[k]))return;
  const counts=courses.map(c=>this.seats.filter(k=>this.ballot[k]===c).length);
  const top=courses.filter((c,i)=>counts[i]===Math.max(...counts));
  const chosen=top[Math.floor(Math.random()*top.length)];this.broadcast({type:'start',course:chosen});this.launch(chosen);
 }
 launch(c){const clubId=this.ballot?.clubId;this.inMatch=true;this.ballot=null;this.onVote?.(null);this.onStart?.(c,this.remoteName,clubId)}
 cancelVote(){if(!this.ballot)return;if(this.role!=='host'){this.send({type:'cancelVote'});return}this.ballot=null;this.broadcast({type:'ballot',ballot:null});this.onVote?.(null)}
 close(){const active=!!this.peer;this.cleanup();if(active)this.onDisconnect?.();this.status('Disconnected')}
 async host(course,name){
  this.cleanup();const generation=this.generation;this.role='host';this.members.host=this.profile();this.course=course;this.name=name;
  this.room=Math.random().toString(36).slice(2,8).toUpperCase();
  this.status('Connecting to matchmaking server…');
  try{
   const Peer=await this.peerClass();if(generation!==this.generation)return;const peer=new Peer('pcc-room-'+this.room.toLowerCase(),{debug:0});this.peer=peer;
   peer.on('open',()=>{this.status('Hosting — friends can join from your profile');this.onHosted?.(this.room,this.course)});
   peer.on('connection',connection=>{
    const seat=this.order.slice(1).find(k=>!this.links.has(k));
    if(!seat||this.inMatch||this.ballot){connection.on('open',()=>{connection.send({type:'error',message:'This lobby is full or already starting a round.'});setTimeout(()=>connection.close(),250)});return}
    this.attach(connection,seat);
   });
   peer.on('error',error=>this.status(error.type==='unavailable-id'?'Code collision — try hosting again':'Connection failed: '+error.message));
   peer.on('disconnected',()=>this.status('Signaling lost — current match may continue'));
  }catch(error){this.status('Cannot start multiplayer: '+error.message);this.cleanup()}
 }
 async join(room,name){
  this.cleanup();const generation=this.generation;this.role='guest';this.name=name;this.room=room.trim().toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);
  if(this.room.length!==6){this.status('Enter a six-character room code');return}
  this.status('Joining '+this.room+'…');
  this.joinTimer=setTimeout(()=>{
   if(generation!==this.generation||this.connected)return;
   this.cleanup();this.status('Could not reach the host. Check that their clubhouse is open, then try again.');
  },30000);
  try{
   const Peer=await this.peerClass();if(generation!==this.generation)return;const peer=new Peer(undefined,{debug:0});this.peer=peer;
   peer.on('open',()=>this.attach(peer.connect('pcc-room-'+this.room.toLowerCase(),{reliable:true})));
   peer.on('error',error=>this.status('Connection failed: '+error.message));
  }catch(error){this.status('Cannot join: '+error.message);this.cleanup()}
 }
 attach(connection,seat='host'){
  this.links.set(seat,connection);
  const hosting=this.role==='host';
  connection.on('open',()=>{if(this.links.get(seat)!==connection)return;if(!hosting)connection.send({type:'hello',profile:this.profile()})});
  connection.on('data',d=>{
   if(this.links.get(seat)!==connection||!d||typeof d!=='object')return;
   if(hosting){
    if(d.type==='hello'&&!this.members[seat]&&!this.inMatch&&!this.ballot&&typeof d.profile?.name==='string'){
     this.members[seat]=d.profile;this.connected=true;connection.send({type:'seat',seat});this.broadcast({type:'roster',members:this.members});this.roster(true);return;
    }
    if(!this.members[seat])return;
    if(d.type==='appearance'){if(typeof d.profile?.name!=='string')return;this.members[seat]=d.profile;this.broadcast({type:'roster',members:this.members});this.roster();return}
    if(d.type==='requestVote'){this.beginVote(d.available,d.clubId);return}
    if(d.type==='pick'&&this.ballot&&this.ballot.id===d.id){this.pick(seat,d.course);return}
    if(d.type==='cancelVote'){this.cancelVote();return}
    if(!['walk','state','chat'].includes(d.type))return;
    if(d.type==='chat'){if(typeof d.text!=='string')return;d={type:'chat',text:d.text.slice(0,160)}}
    d={...d,from:seat};this.broadcast(d,seat);
   }else{
    if(d.type==='seat'){this.role=d.seat;clearTimeout(this.joinTimer);return}
    if(d.type==='roster'){const joined=!this.connected;this.members=d.members;this.connected=true;this.roster(joined);return}
    if(d.type==='ballot'){this.ballot=d.ballot;this.onVote?.(this.ballot);return}
    if(d.type==='start'&&courses.includes(d.course)){this.launch(d.course);return}
    if(d.type==='error'){this.status(d.message);return}
   }
   if(d.type==='chat')this.onChat?.(d);if(d.type==='walk')this.onWalk?.(d);if(d.type==='state')this.onState?.(d);
  });
  connection.on('close',()=>{
   if(this.links.get(seat)!==connection)return;this.links.delete(seat);
   if(hosting&&!this.inMatch){delete this.members[seat];this.connected=this.seats.length>1;this.cancelVote();this.broadcast({type:'roster',members:this.members});this.roster();return}
   this.cleanup();this.onVote?.(null);this.onDisconnect?.();this.status('Lobby connection closed');
  });
  connection.on('error',e=>this.status(e.message));
 }
 send(data){
  if(this.role==='host'&&data.type==='appearance'){this.members.host=data.profile;this.broadcast({type:'roster',members:this.members});return}
  this.broadcast({...data,from:this.role});
 }
}
