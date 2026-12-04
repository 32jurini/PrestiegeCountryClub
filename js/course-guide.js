import {COURSES,World} from './world.js?v=outfitter1';
import {teeTransfer} from './course-ride.js?v=bagground1';

const ns='http://www.w3.org/2000/svg';
function shape(parent,tag,attrs){
 const node=document.createElementNS(ns,tag);
 for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);
 parent.append(node);return node;
}
// The game moves north continuously. Fold the routing every six holes to retain readable detail.
export function courseGuide(key,confirm,label='Start round'){
 const course=COURSES[key];if(!course||key==='range')return;
 const dlg=document.getElementById('courseGuide'),grid=dlg.querySelector('.routing'),detail=dlg.querySelector('output');
 dlg.querySelector('h2').textContent=course.name;grid.replaceChildren();
 dlg.querySelector('small').textContent='18 HOLES   /   PAR '+course.holes.reduce((n,h)=>n+h.par,0);
 let first;
 for(let strip=0;strip<3;strip++){
  const svg=shape(grid,'svg',{role:'group','aria-label':'Holes '+(strip*6+1)+' through '+(strip*6+6)});
  let x=0,y=0,prev=null;const ys=[];
  for(let j=0;j<6;j++){
   const i=strip*6+j,h=course.holes[i],length=h.route.at(-1)[0],station=(d,col)=>World.prototype.station.call({hole:h},70-d,col);
   const group=shape(svg,'g',{tabindex:'0',role:'button','data-hole':i+1,'aria-label':'Hole '+(i+1)+' · '+h.name+', par '+h.par});
   // Rotate the actual plan so play reads from left to right.
   const teeX=x,teeY=y;
   if(prev)shape(group,'path',{d:`M${prev[0]},${prev[1]} L${x},${y}`,stroke:'#87a89e','stroke-width':3,'stroke-dasharray':'6 6'});
   const edges=[[],[]];for(let k=0;k<=48;k++){
    const d=k*length/48,cy=y+station(d,1),w=station(d,2);
    edges[0].push([x+d,cy-w]);edges[1].unshift([x+d,cy+w]);ys.push(cy-w,cy+w);
   }
   shape(group,'polygon',{points:[...edges[0],...edges[1]].map(p=>p.join(',')).join(' '),fill:'#678f78'});
   const oval=(cx,d,rx,rz,color)=>shape(group,'ellipse',{cx:x+d,cy:y+cx,rx:rz,ry:rx,fill:color});
   h.water.forEach(v=>oval(...v,'#63a7bd'));h.sand.forEach(v=>oval(...v,'#ddcda8'));
   const pin=h.route.at(-1)[1];oval(pin,length,...h.green,'#b0cfa5');
   shape(group,'circle',{cx:x,cy:y,r:16,fill:'#19393b',stroke:'#aecaba','stroke-width':2});
   shape(group,'text',{x:teeX,y:teeY+6,'text-anchor':'middle',fill:'#fff','font-size':20,'font-weight':700}).textContent=i+1;
   ys.push(y-19,y+19);prev=[x+length,y+pin];
   const delta=teeTransfer(key,i+1);x+=length+delta.spread;y+=pin+delta.dx;
   const select=()=>{for(const b of grid.querySelectorAll('[data-hole]'))b.setAttribute('aria-pressed',String(b===group));detail.textContent='Hole '+(i+1)+' · '+h.name+' · Par '+h.par};
   group.onclick=select;group.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select()}};first??=select;
  }
  const top=Math.min(...ys)-20,height=Math.max(125,Math.max(...ys)+20-top);
  svg.setAttribute('viewBox',[-24,top,prev[0]+54,height].join(' '));
 }
 first();dlg.querySelector('.guide-back').onclick=()=>dlg.close();
 const start=dlg.querySelector('.guide-start');start.textContent=label;start.onclick=()=>{dlg.close();confirm(key)};
 if(!dlg.open)dlg.showModal();
}
