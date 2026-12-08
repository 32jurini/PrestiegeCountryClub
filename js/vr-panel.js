import * as T from 'three';

// Existing DOM actions remain the source of truth for purchases, accounts and rounds.
export class VRPanel {
 constructor() {
  this.canvas = document.createElement('canvas');
  this.canvas.width = 1024; this.canvas.height = 1200;
  this.context = this.canvas.getContext('2d');
  this.texture = new T.CanvasTexture(this.canvas);
  this.texture.colorSpace = T.SRGBColorSpace;
  this.mesh = new T.Mesh(new T.PlaneGeometry(.95,1.113),
   new T.MeshBasicMaterial({map:this.texture,side:T.DoubleSide,depthTest:false,toneMapped:false}));
  this.mesh.renderOrder = 1000; this.mesh.visible = false;
  this.hits = []; this.offset = 0; this.key = ''; this.signature = '';
 }
 show() { this.mesh.visible = true; this.signature = ''; }
 hide() { this.mesh.visible = false; this.editing = null; this.signature = ''; }
 visible(node) {
  return !node.disabled && !node.closest('[hidden],.hidden') &&
   getComputedStyle(node).visibility !== 'hidden' && node.getClientRects().length > 0;
 }
 wrap(text,x,y,width,lineHeight,maxLines=3) {
  const c=this.context, words=String(text).replace(/\s+/g,' ').split(' ');
  let line='', count=0;
  for(const word of words){
   const next=line?line+' '+word:word;
   if(c.measureText(next).width>width&&line){
    c.fillText(line,x,y);y+=lineHeight;line=word;
    if(++count>=maxLines-1)break;
   } else line=next;
  }
  c.fillText(line,x,y);
 }
 action(label,run,x,y,w,h,disabled=false) {
  const c=this.context;
  c.fillStyle=disabled?'#22383e':this.hoverKey===x+':'+y?'#467f8a':'#28505b';c.fillRect(x,y,w,h);
  c.strokeStyle='#527e85';c.strokeRect(x,y,w,h);
  c.fillStyle=disabled?'#83999d':'#eef9f6';c.font='500 27px sans-serif';
  this.wrap(label,x+18,y+35,w-36,29,2);
  if(!disabled)this.hits.push({x,y,w,h,run});
 }
 setHover(uv) {
  const x=uv?uv.x*1024:-1,y=uv?(1-uv.y)*1200:-1;
  const hit=this.hits.find(h=>x>=h.x&&x<=h.x+h.w&&y>=h.y&&y<=h.y+h.h);
  const key=hit?hit.x+':'+hit.y:'';
  if(key!==this.hoverKey){this.hoverKey=key;this.signature=''}
 }
 activate(uv) {
  const x=uv.x*1024,y=(1-uv.y)*1200;
  const target=this.hits.find(hit=>x>=hit.x&&x<=hit.x+hit.w&&y>=hit.y&&y<=hit.y+hit.h);
  if(target){target.run();this.signature='';return true}
  return false;
 }
 edit(input) { this.editing=input; this.signature=''; }
 drawKeyboard() {
  const c=this.context,input=this.editing;
  c.font='28px sans-serif';c.fillStyle='#d9f3ef';
  const value=input.type==='password'?'•'.repeat(input.value.length):input.value;
  this.wrap((input.getAttribute('aria-label')||input.placeholder||'Text')+' '+value,42,154,940,34);
  const rows=['1234567890','qwertyuiop','asdfghjkl','zxcvbnm@._'];
  rows.forEach((row,r)=>[...row].forEach((char,i)=>{
   const letter=this.upper?char.toUpperCase():char;
   this.action(letter,()=>{
    const limit=input.maxLength>0?input.maxLength:160;
    if(input.value.length<limit){input.value+=letter;input.dispatchEvent(new Event('input',{bubbles:true}))}
   },42+i*94,250+r*100,82,82);
  }));
  this.action('Space',()=>{input.value+=' ';input.dispatchEvent(new Event('input',{bubbles:true}))},42,680,280,80);
  this.action('Delete',()=>{input.value=input.value.slice(0,-1);input.dispatchEvent(new Event('input',{bubbles:true}))},344,680,280,80);
  this.action('Shift',()=>{this.upper=!this.upper},646,680,280,80);
  this.action('Done',()=>{
   input.dispatchEvent(new Event('change',{bubbles:true}));
   this.editing=null;
  },42,800,884,80);
 }
 draw({title,text,root,actions,close}) {
  if(!this.mesh.visible)return;
  if(this.editing&&!this.editing.isConnected)this.editing=null;
  const controls=root?[...root.querySelectorAll('button,a[href],input,select,summary')].filter(node=>this.visible(node)):[];
  const mapped=controls.map(node=>{
   let label=node.getAttribute('aria-label')||node.textContent.trim()||node.placeholder||node.name||node.type;
   if(node.matches('input')){
    const field=node.labels?.[0]?.textContent.trim()||node.getAttribute('aria-label')||node.placeholder||node.name||node.type;
    label=field+' · '+(node.type==='password'?'••••':node.value);
   } else if(node.matches('select')){
    label=(node.labels?.[0]?.textContent.trim()||label||'Choose')+' · '+node.selectedOptions[0]?.textContent;
   }
   return {label,run:()=>{
    if(node.matches('select')){
     this.choosing=node;this.signature='';return;
    }
    if(node.matches('input[type="checkbox"]')){node.click();return}
    if(node.matches('input[type="color"]')){
     this.choosing=node;this.signature='';return;
    }
    if(node.matches('input[type="range"],input[type="number"]')){
     this.choosing=node;this.signature='';return;
    }
    if(node.matches('input')){this.edit(node);return}
    node.click();
   }};
  });
  if(this.choosing&&!this.choosing.isConnected)this.choosing=null;
  let items=root?mapped:actions;
  if(this.choosing){
   const node=this.choosing;
   if(node.matches('select'))items=[...node.options].map(option=>({
    label:option.textContent,run:()=>{
     node.value=option.value;node.dispatchEvent(new Event('change',{bubbles:true}));this.choosing=null;
    },disabled:option.disabled
   }));
   else if(node.type==='color')items=[['Ivory','#eef4ee'],['Navy','#1e364a'],['Sky blue','#6faab7'],['Forest','#45856b'],['Tan','#bc8b68'],['Brown','#36261f'],['Stone','#ddd0b8'],['Rose','#8d4a51'],['Black','#151d22'],['Walnut','#866243']].map(([name,color])=>({
    label:name,run:()=>{node.value=color;node.dispatchEvent(new Event('input',{bubbles:true}));node.dispatchEvent(new Event('change',{bubbles:true}));this.choosing=null}
   }));
   else items=[-1,1].map(sign=>({label:(sign<0?'Decrease':'Increase')+' · '+node.value,run:()=>{
    const step=Number(node.step)||1;node.value=String(Math.max(Number(node.min)||0,Math.min(Number(node.max)||100,Number(node.value)+sign*step)));
    node.dispatchEvent(new Event('input',{bubbles:true}));node.dispatchEvent(new Event('change',{bubbles:true}));
   }})).concat({label:'Done',run:()=>{this.choosing=null}});
  }
  const key=root?.id||title;
  if(key!==this.key){this.key=key;this.offset=0}
  this.offset=Math.min(this.offset,Math.max(0,Math.ceil(items.length/8)-1)*8);
  const signature=JSON.stringify([title,text,items.map(item=>[item.label,item.disabled]),this.offset,this.editing?.value,this.upper,!!this.choosing]);
  if(signature===this.signature)return;
  this.signature=signature;this.hits=[];
  const c=this.context;c.fillStyle='#102b35';c.fillRect(0,0,1024,1200);
  c.strokeStyle='#82c4bf';c.lineWidth=3;c.strokeRect(2,2,1020,1196);
  c.font='600 36px sans-serif';c.fillStyle='#effffb';this.wrap(title,42,66,840,39,1);
  this.action('×',()=>{this.choosing=null;close()},914,24,70,64);
  if(this.editing)this.drawKeyboard();
  else{
   c.font='24px sans-serif';c.fillStyle='#b9d8d6';this.wrap(text||'',42,132,940,29,3);
   items.slice(this.offset,this.offset+8).forEach((item,index)=>this.action(item.label,item.run,42,226+index*94,940,82,item.disabled));
   if(this.offset)this.action('Previous',()=>{this.offset=Math.max(0,this.offset-8)},42,1000,300,74);
   if(this.offset+8<items.length)this.action('More',()=>{this.offset+=8},682,1000,300,74);
  }
  c.fillStyle='#a5c5c5';c.font='22px sans-serif';
  c.fillText('Point + trigger · A / X menu · B / Y phone',42,1158);
  this.texture.needsUpdate=true;
 }
}
