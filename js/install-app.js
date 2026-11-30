const installButton=document.getElementById('installClub'),help=document.getElementById('installHelp');
const standalone=matchMedia('(display-mode: standalone)');
let promptEvent;
function showInstall(){
 installButton.hidden=standalone.matches||navigator.standalone||!(promptEvent||matchMedia('(any-pointer: coarse)').matches);
 if(installButton.hidden)help.hidden=true;
}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e;showInstall()});
window.addEventListener('appinstalled',()=>{promptEvent=null;installButton.hidden=help.hidden=true});
standalone.addEventListener('change',showInstall);
installButton.onclick=async()=>{
 if(promptEvent){const e=promptEvent;promptEvent=null;await e.prompt();await e.userChoice;return}
 const apple=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 help.textContent=apple?'In Safari, tap Share, then Add to Home Screen.':'Open your browser menu and choose Install app or Add to Home screen.';
 help.hidden=!help.hidden;
};
showInstall();
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
