/**
 * Stale-deploy chunk recovery — the PRE-HYDRATION half.
 *
 * app/error.tsx already recovers from a ChunkLoadError that reaches a React
 * error boundary. It cannot help with the worse case: the browser holds an old
 * HTML document, requests a `/_next/static/…` chunk that no longer exists after
 * a deploy, and the <script>/<link> itself 404s. That is a *resource* error —
 * it never throws into React, and the boundary that would catch it lives in the
 * very bundle that failed to load. The visitor just sits on a blank or
 * half-rendered page until they manually refresh.
 *
 * So this runs as a plain inline <script> in <head>, before any bundle loads,
 * and listens for:
 *   1. resource load failures on SCRIPT/LINK pointing at /_next/static/
 *   2. unhandled rejections shaped like a chunk/dynamic-import failure
 *      (next/dynamic and route prefetches that never reach a boundary)
 *
 * Recovery is a silent reload, bounded to at most two loads per 10s window:
 *   - 1st failure  → plain reload, which normally pulls the new build's HTML.
 *   - failure again inside the window → the document itself is being served
 *     stale (we sit behind Cloudflare), so one cache-busting reload.
 *   - after that → stop, and let the normal error UI take over. Never loop.
 *
 * NOTE: this is a safety net, not a fix. The request still 404s once and the
 * visitor still pays a reload. The root cause — old chunks disappearing from
 * the origin on deploy — is only closed by serving /_next/static from a
 * persistent bucket via assetPrefix.
 *
 * KEY is shared with app/error.tsx on purpose: whichever path fires first wins,
 * and the other sees a fresh timestamp and stands down instead of stacking a
 * second reload on top.
 */
export const CHUNK_RECOVERY_SCRIPT = `(function(){
  var KEY='rp_chunk_reload_at';
  var CB_KEY='rp_chunk_cachebust_at';
  var CB='_rpcb';
  var WINDOW_MS=10000;

  function read(k){try{return Number(window.sessionStorage.getItem(k)||0)}catch(e){return 0}}
  function write(k,v){try{window.sessionStorage.setItem(k,String(v))}catch(e){}}

  // A previous recovery may have left the cache-buster in the address bar.
  // Strip it now that the page has loaded, so it never leaks into shared links,
  // canonical URLs or analytics.
  try{
    var u=new URL(window.location.href);
    if(u.searchParams.has(CB)){
      u.searchParams.delete(CB);
      window.history.replaceState(null,'',u.pathname+u.search+u.hash);
    }
  }catch(e){}

  function recover(){
    // Offline is a different problem; reloading just yields the offline page.
    if(navigator.onLine===false)return;
    var now=Date.now();

    if(now-read(KEY)>WINDOW_MS){
      write(KEY,now);
      window.location.reload();
      return;
    }

    // The plain reload above already failed once in this window — the HTML we
    // got back still points at the dead chunk, i.e. a stale edge-cached
    // document. Force a cache miss exactly once, then give up.
    if(now-read(CB_KEY)>WINDOW_MS){
      write(CB_KEY,now);
      var href=window.location.href;
      window.location.replace(href+(href.indexOf('?')===-1?'?':'&')+CB+'='+now);
    }
  }

  window.addEventListener('error',function(ev){
    var t=ev&&ev.target;
    if(!t||t===window)return;            // runtime error, not a resource — React's job
    if(t.tagName!=='SCRIPT'&&t.tagName!=='LINK')return;
    var url=t.src||t.href||'';
    // Only our own build output. A blocked third-party script (ad blockers hit
    // analytics constantly) must never trigger a reload.
    if(String(url).indexOf('/_next/static/')===-1)return;
    recover();
  },true);

  window.addEventListener('unhandledrejection',function(ev){
    var r=ev&&ev.reason;
    if(!r)return;
    var m=(r.name||'')+' '+(r.message||r);
    if(/ChunkLoadError|Loading chunk|Loading CSS chunk|dynamically imported module/i.test(m))recover();
  });
})();`
