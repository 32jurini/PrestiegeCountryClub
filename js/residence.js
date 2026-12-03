import * as T from 'three';

export function furnishHome(scene,box,part,mat){
 const home=new T.Group();scene.add(home);home.position.set(-12,0,64);
 const slab=(x,y,z,w,h,d,c)=>box(home,x,y,z,w,h,d,c);
 slab(0,.012,0,9,.075,7,'#a88765');
 slab(0,.059,-.7,5.4,.02,3.5,'#657c72');
 slab(-3.2,.31,-1.5,1.3,.47,3.1,'#344f52');
 slab(-3.78,.67,-1.5,.24,.86,3.1,'#405e62');
 for(const z of [-2.48,-1.5,-.52])slab(-3.1,.58,z,1.07,.19,.91,'#789b93');
 slab(-1.1,.40,-1.5,1,.12,1.65,'#624f3e');
 for(const x of [-1.48,-.72])for(const z of [-2.17,-.83])slab(x,.2,z,.08,.39,.08,'#4c3c32');
 slab(2.8,.46,-2.68,2.45,.88,1.05,'#665743');
 slab(2.8,.96,-2.68,2.52,.14,1.12,'#97866d');
 slab(3.03,.12,1.45,1.19,.16,.84,'#48676b');
 const fridge=slab(.38,.92,-2.94,.69,1.75,.66,'#c0cece');
 slab(.38,1.34,-2.59,.67,.023,.019,'#536269');slab(.61,1.05,-2.58,.04,.29,.05,'#647477');
 const bed=slab(2.5,.29,.12,1.25,.36,1.90,'#5c766d');
 slab(2.5,.50,.11,1.21,.11,1.82,'#a2b7a7');slab(2.5,.59,-.60,.68,.11,.34,'#e8e2ce');
 slab(-2.5,1.21,2.91,1.64,.94,.10,'#151d21');
 const screen=slab(-2.5,1.22,2.85,1.52,.82,.025,'#1d272e');
 const channel=document.createElement('canvas');channel.width=256;channel.height=144;
 const ctx=channel.getContext('2d'),channelMap=new T.CanvasTexture(channel);
 channelMap.colorSpace=T.SRGBColorSpace;
 const broadcast=new T.MeshBasicMaterial({map:channelMap});let lastFrame=-1;
 function drawChannel(time){
  const frame=Math.floor(time*12);if(frame===lastFrame)return;lastFrame=frame;
  ctx.fillStyle='#a8cfe4';ctx.fillRect(0,0,256,144);
  ctx.fillStyle='#446748';ctx.beginPath();ctx.ellipse(133,102,169,64,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#8aab60';ctx.beginPath();ctx.ellipse(157,94,68,28,-.2,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#ffffff';ctx.fillRect(196,63,2,38);ctx.fillStyle='#c34545';ctx.fillRect(198,63,15,9);
  const t=frame%66/65;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(30+t*163,115-82*Math.sin(t*Math.PI),2.5,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#17333b';ctx.fillRect(0,119,256,25);ctx.fillStyle='#fff';ctx.font='bold 13px sans-serif';ctx.fillText('PCC SPORTS  /  ROUND REPLAY',10,136);
  channelMap.needsUpdate=true;
 }
 const dark=screen.material;
 const mansion=new T.Group();home.add(mansion);
 box(mansion,-.20,.064,.80,3.4,.02,2.42,'#b6a07b');
 box(mansion,-3.97,1.12,.42,.18,1.93,1.04,'#584738');
 for(let i=0;i<4;i++)box(mansion,-3.83,.48+i*.40,.42,.14,.035,1.02,'#c4a777');
 const dog=new T.Group();home.add(dog);dog.position.set(3,.075,1.42);
 const oval=(x,y,z,w,h,d,c,g=dog)=>{const o=part(g,new T.SphereGeometry(1,18,12),mat(c),x,y,z);o.scale.set(w,h,d);return o};
 oval(0,.34,0,.18,.20,.37,'#b3814d');
 for(const side of [-1,1])for(const z of [-.19,.20])oval(side*.123,.16,z,.057,.15,.065,'#a37141');
 const head=new T.Group();head.position.set(0,.48,.27);dog.add(head);
 oval(0,.07,0,.135,.145,.13,'#c09054',head);oval(0,.014,.116,.098,.067,.13,'#d4ae77',head);
 oval(0,.025,.22,.061,.038,.041,'#252421',head);
 for(const side of [-1,1]){
  oval(side*.119,.014,-.048,.055,.14,.064,'#90613a',head).rotation.z=side*.19;
  oval(side*.077,.089,.094,.022,.024,.014,'#282624',head);
 }
 oval(0,.43,.20,.138,.058,.128,'#2f736a');
 const tail=new T.Group();dog.add(tail);tail.position.set(0,.40,-.30);
 oval(0,.075,-.112,.045,.047,.15,'#ae7744',tail).rotation.x=.54;
 return {
  dog,fridge,bed,
  setLayout(tier,layout){home.scale.set(layout.width,1,layout.depth);mansion.visible=tier===2},
  toggleTV(){screen.material=screen.material===dark?broadcast:dark;return screen.material===broadcast},
  greet(){this.greetUntil=performance.now()+4200},
  animate(time,near){if(screen.material===broadcast)drawChannel(time);tail.rotation.y=Math.sin(time*(near?15:4))*(near?.72:.23);head.rotation.x=Math.sin(time*(near?8:2))*(near?.16:.045)}
 };
}
