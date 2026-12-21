/* mrorkflowi — service worker jen kvůli instalaci jako PWA.
   Nic neukládá do mezipaměti: aplikace se vždy načítá ze sítě v aktuální verzi. */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
