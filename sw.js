/* ==========================================================================
   Studio Miura objetivos - o ajudante dos avisos (service worker)
   Só serve para mostrar as notificações da rotina e, ao tocar numa delas,
   abrir a página da rotina. Não guarda cópia do site: o que aparece é
   sempre a versão publicada.
   ========================================================================== */
self.addEventListener("install", function () { self.skipWaiting(); });

self.addEventListener("activate", function (evento) {
  evento.waitUntil(self.clients.claim());
});

self.addEventListener("notificationclick", function (evento) {
  evento.notification.close();
  var alvo = new URL("rotina.html", self.registration.scope).href;
  evento.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (janelas) {
      for (var i = 0; i < janelas.length; i++) {
        if (janelas[i].url.indexOf(self.registration.scope) === 0 && "focus" in janelas[i]) {
          if ("navigate" in janelas[i]) { janelas[i].navigate(alvo); }
          return janelas[i].focus();
        }
      }
      return self.clients.openWindow(alvo);
    })
  );
});
