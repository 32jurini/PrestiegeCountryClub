// Rounds stream course and character assets. Always use the current online build.
self.addEventListener('fetch', event => {
 if(event.request.mode!=='navigate')return;
 event.respondWith(fetch(event.request).catch(()=>new Response(
  '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>Prestiege Country Club</title><body style="background:#081713;color:#fff5de;padding:10vw;font:18px system-ui"><h1>Prestiege Country Club</h1><p>Connect to the internet to load the clubhouse and courses.</p><button onclick="location.reload()">Try again</button>',
  {headers:{'Content-Type':'text/html; charset=utf-8'}})));
});
