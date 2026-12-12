// Standalone home-page notice. No game or VR input changes.
const notice=document.getElementById('storeNotice');
const home=document.getElementById('home');
const dismissKey='prestiege-store-notice-dismissed-v1';
let dismissed=false;
try{dismissed=sessionStorage.getItem(dismissKey)==='yes'}catch{}
function refresh(){
 notice.hidden=dismissed||!document.body.classList.contains('mode-chosen')||document.body.classList.contains('gated')||document.body.classList.contains('in-vr')||!home?.classList.contains('active');
}
document.getElementById('storeNoticeClose').addEventListener('click',()=>{
 dismissed=true;try{sessionStorage.setItem(dismissKey,'yes')}catch{}refresh();
});
// Focused popup controls must not also trigger walking or game shortcuts.
for(const event of ['keydown','keyup'])notice.addEventListener(event,e=>e.stopPropagation());
const observer=new MutationObserver(refresh);
observer.observe(document.body,{attributes:true,attributeFilter:['class']});
if(home)observer.observe(home,{attributes:true,attributeFilter:['class']});
refresh();
