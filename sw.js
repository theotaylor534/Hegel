/* The page itself is fetched fresh whenever there is signal, so a new build shows up
   on the first open after it is uploaded. Everything else (book, dictionary, fonts)
   runs from the cache; the page asks for them by build number, so a new build
   fetches them once. Only this app's own old caches are cleared. */
var V="lesefeed-hegel-20261215-1330";
var B="20261215-1330";
var SHELL=["./","index.html","book.json.gz?v="+B,"dict.json?v="+B,"forms.json?v="+B,
           "manifest.webmanifest","icon-192.png","icon-512.png","apple-touch-icon.png"];
self.addEventListener("install",function(e){
  e.waitUntil(caches.open(V).then(function(c){return c.addAll(SHELL)}).then(function(){return self.skipWaiting()}));
});
self.addEventListener("activate",function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){return k!==V && k.indexOf("lesefeed-hegel-")===0}).map(function(k){return caches.delete(k)}));
  }).then(function(){return self.clients.claim()}));
});
function isPage(req){
  var u=new URL(req.url);
  return req.mode==="navigate" || (u.origin===location.origin && /\/(index\.html)?$/.test(u.pathname));
}
self.addEventListener("fetch",function(e){
  var req=e.request; if(req.method!=="GET") return;
  if(isPage(req)){
    e.respondWith(fetch(req,{cache:"no-store"}).then(function(res){
      var copy=res.clone(); caches.open(V).then(function(c){ c.put("index.html",copy) });
      return res;
    }).catch(function(){ return caches.match("index.html").then(function(h){ return h||caches.match("./") }) }));
    return;
  }
  e.respondWith(caches.match(req).then(function(hit){
    return hit || fetch(req).then(function(res){
      var copy=res.clone(); caches.open(V).then(function(c){ try{ c.put(req,copy) }catch(err){} });
      return res;
    });
  }));
});
