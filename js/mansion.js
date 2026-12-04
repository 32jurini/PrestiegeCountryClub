import * as T from 'three';

const stone='#d8cdb8',limestone='#efe6d0',dark='#2b3c43',bronze='#b49560';
export function buildMansion(g,{box,part,mat}){
 const b=(x,y,z,w,h,d,color=stone)=>box(g,x,y,z,w,h,d,color);
 const window=(x,y,z,w,h)=>{
  b(x,y,z,w+.10,h+.13,.11,limestone);
  b(x,y,z+.072,w,h,.045,'#284653');
  b(x,y,z+.105,.034,h,.030,bronze);b(x,y,z+.105,w,.035,.030,bronze);
 };
 b(0,.03,0,11.5,.11,7.05,'#a5a293');
 b(0,2.85,-3.5,11.5,5.70,.17);
 for(const side of [-1,1]){
  b(side*5.73,2.85,0,.16,5.70,7.12);
  b(side*3.32,2.85,3.5,4.78,5.70,.19);
  b(side*4.28,5.76,0,3.02,.25,7.35,dark);
  for(const x of [2.2,4.15,5.16]){
   window(side*x,1.63,3.61,x===5.16?.57:1.02,1.80);
   window(side*x,4.11,3.61,x===5.16?.57:1.02,1.45);
  }
  for(const x of [1.19,2.18]){
   const pillar=part(g,new T.CylinderGeometry(.088,.126,4.94,16),mat(limestone),side*x,2.57,4.17);
   pillar.castShadow=true;
   b(side*x,.19,4.17,.32,.22,.31);b(side*x,5.02,4.17,.28,.17,.29);
  }
  b(side*4.48,.42,4.07,1.82,.58,.48,'#4b5b49');
  for(let i=0;i<5;i++)part(g,new T.SphereGeometry(.30,12,9),mat('#425d48'),side*(3.76+i*.34),.81,4.07);
 }
 b(0,4.25,3.5,1.95,3,.19);
 window(0,3.95,3.62,1.25,1.75);
 b(0,5.28,4.04,4.84,.29,1.74,limestone);
 b(0,5.57,0,6.06,.24,7.43,limestone);
 b(0,5.82,0,6.15,.34,7.44,dark);
 for(const side of [-1,1])b(0,6.12,side*1.84,6.32,.18,4.04,dark).rotation.x=side*.24;
 for(let i=0;i<3;i++)b(0,.019+i*.038,4.65-i*.24,4.78-i*.46,.065+i*.061,.38,limestone);
 b(0,.026,5.27,3.9,.045,1.09,'#969387');
 // An upper gallery frames the double-height entry hall.
 for(const side of [-1,1]){
  b(side*3.93,3.01,0,3.58,.18,6.91,'#988369');
  b(side*2.12,3.50,0,.065,.065,6.6,bronze);
  for(let z=-3.2;z<3.3;z+=.30)b(side*2.12,3.25,z,.028,.51,.031,bronze);
 }
 b(0,3.01,-2.8,4.25,.18,1.33,'#988369');
 b(0,3.50,-2.11,4.26,.065,.065,bronze);
 for(let x=-2;x<2.1;x+=.28)b(x,3.25,-2.11,.026,.51,.031,bronze);
}

export function furnishMansion(g,box,part,mat){
 const b=(x,y,z,w,h,d,c)=>box(g,x,y,z,w,h,d,c);
 b(0,.082,0,4.05,.015,6.85,'#ddd2ba');
 for(const side of [-1,1])b(side*1.98,.093,0,.045,.01,6.76,bronze);
 for(let z=-3;z<3.1;z+=.6)b(0,.093,z,3.92,.009,.017,'#b7ab94');
 for(const side of [-1,1]){
  for(const [z,length] of [[-3.02,.91],[-.51,1.14],[2.78,1.40]]){
   b(side*2.14,1.50,z,.12,2.93,length,'#bcb39f');
   b(side*2.14,.15,z,.155,.14,length,'#665141');
  }
  for(const z of [-1.86,1.21])b(side*2.14,2.71,z,.17,.49,1.43,'#bcb39f');
 }
 b(4.89,.45,-2.33,1.37,.87,1.76,'#233e3b');
 b(4.89,.91,-2.33,1.44,.10,1.83,'#cec3ab');
 b(-4.9,.45,.91,1.10,.87,2.55,'#2b4247');
 b(-5.45,.80,.91,.20,.73,2.64,'#2b4247');
 b(4.98,.57,.36,1.11,1.12,1.07,'#594234');
 for(let i=0;i<4;i++)b(4.98,.29+i*.24,.91,1.05,.055,.04,'#b69864');
 b(0,4.30,.35,.037,2.04,.037,bronze);
 const ring=part(g,new T.TorusGeometry(.52,.03,8,40),mat(bronze),0,3.40,.35);ring.rotation.x=Math.PI/2;
 for(let i=0;i<9;i++){
  const a=i*2*Math.PI/9;
  b(Math.cos(a)*.52,3.50,.35+Math.sin(a)*.52,.068,.19,.069,'#fff2d2');
 }
}
// Local coordinates match the actual mansion shell and furnishings.
export function mansionObstacle(x,z){
 if(Math.abs(Math.abs(x)-5.73)<.24&&Math.abs(z)<3.68)return true;
 if(Math.abs(x)<5.94&&(Math.abs(z+3.5)<.24||Math.abs(z-3.5)<.24&&Math.abs(x)>.75))return true;
 if(Math.abs(Math.abs(x)-2.14)<.20&&[[-3.02,.46],[-.51,.57],[2.78,.70]].some(([center,half])=>Math.abs(z-center)<half+.10))return true;
 if(Math.abs(z-4.17)<.26&&[1.19,2.18].some(offset=>Math.abs(Math.abs(x)-offset)<.22))return true;
 return (Math.abs(x-4.89)<.81&&Math.abs(z+2.33)<1.02)||(Math.abs(x+4.9)<.71&&Math.abs(z-.91)<1.43)||(Math.abs(x-4.98)<.67&&Math.abs(z-.36)<.67);
}
