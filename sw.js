/* Pharmacy offline shell. Network first for every supported app URL. */
'use strict';
var CACHE='pharmacy-shell-6.0.0-2';
var ASSETS=['index.html','manifest.webmanifest','ShamelSans.ttf','icon.png','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png'];
var scope=new URL(self.registration.scope);
var shell=new URL('index.html',scope).href;
self.addEventListener('install',function(e){
 e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(ASSETS.map(function(x){return new Request(new URL(x,scope),{cache:'reload'});}));}).then(function(){return self.skipWaiting();}));
});
self.addEventListener('activate',function(e){
 e.waitUntil(caches.keys().then(function(keys){return Promise.all(keys.filter(function(k){return k!==CACHE&&k.indexOf('pharmacy-shell-')===0;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));
});
self.addEventListener('fetch',function(e){
 var req=e.request, u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==scope.origin||u.pathname.indexOf(scope.pathname)!==0)return;
 var relative=u.pathname.slice(scope.pathname.length);
 var nav=req.mode==='navigate'&&(relative===''||relative==='index.html');
 if(!nav&&ASSETS.indexOf(relative)===-1)return;
 var key=nav?shell:new URL(relative,scope).href;
 e.respondWith(fetch(req,{cache:'no-store'}).then(function(response){
  // Do not hide online 404/403 errors or replace the app shell with unrelated HTML.
  if(!u.search&&response.ok&&!response.redirected){var copy=response.clone();return caches.open(CACHE).then(function(c){return c.put(key,copy);}).catch(function(){}).then(function(){return response;});}
  return response;
 },function(){return caches.open(CACHE).then(function(c){return c.match(key);}).then(function(response){if(response)return response;throw new Error('No offline copy');});}));
});
