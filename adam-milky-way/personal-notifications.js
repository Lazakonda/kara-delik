// This worker does not cache pages, intercept requests, or access the owner's key.
self.addEventListener('push',event=>{
  event.waitUntil(self.registration.showNotification('ADAM Milky Way',{
    body:'Takip listen güncellendi. Ayrıntılar için siteyi aç. / Your watch list has an update.',
    tag:'adam-watch-update',
  }));
});
self.addEventListener('notificationclick',event=>{
  event.notification.close();
  const target=new URL('index.html#terminal',self.registration.scope).href;
  event.waitUntil(self.clients.openWindow(target));
});
