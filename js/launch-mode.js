const gate = document.getElementById('modeGate');
const status = document.getElementById('modeStatus');
let loading = false;

for (const button of gate.querySelectorAll('[data-mode]')) {
 button.onclick = async () => {
  if (loading) return;
  const mode = button.dataset.mode;
  loading = true;
  status.textContent = mode === 'vr' ? 'Checking your headset…' : 'Loading Prestiege…';
  try {
   if (mode === 'vr' && !await navigator.xr?.isSessionSupported('immersive-vr')) {
    status.textContent = 'Open this page in the browser on your Quest to use VR.';
    return;
   }
   window.pccMode = mode;
   for (const choice of gate.querySelectorAll('button')) choice.disabled = true;
   window.dispatchEvent(new Event('pcc-mode-loading'));
   await import('./main.js?v=quest1');
   document.body.classList.add('mode-chosen');
   gate.hidden = true;
   window.dispatchEvent(new CustomEvent('pcc-mode-ready', {detail: mode}));
  } catch (error) {
   status.textContent = 'Could not start the game. ' + error.message + ' Reload to retry.';
  } finally {
   loading = false;
   for (const choice of gate.querySelectorAll('button')) choice.disabled = false;
  }
 };
}
