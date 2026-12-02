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
  dog,
  greet(){this.greetUntil=performance.now()+4200},
  animate(time,near){tail.rotation.y=Math.sin(time*(near?15:4))*(near?.72:.23);head.rotation.x=Math.sin(time*(near?8:2))*(near?.16:.045)}
 };
}
