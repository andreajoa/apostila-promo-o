// Marketing apenas em lojas educativas expressamente autorizadas.
(() => {
  const pixel = document.currentScript?.dataset.pixel;
  const stores = ["mundo-colorido-de-leo", "pequenos-gigantes-ebook", "descobrindo-os-cinco-sentidos", "apostila-promo", "margarethebook", "5-estrategias"];
  if (!/^\d{12,20}$/.test(pixel || '') || !stores.some(s => location.hostname === s+'.neuromargareth.com.br')) return;
  if (location.protocol !== 'https:' || !['/','/checkout','/checkout/','/comprar','/comprar/'].includes(location.pathname) ||
      navigator.globalPrivacyControl || navigator.doNotTrack === '1' || window.margarethAds) return;
  const key = 'ma_publicidade_v2';
  function preference() {
    try { return localStorage.getItem(key); } catch { return 'no'; }
  }
  function safePage() {
    if (!['/','/checkout','/checkout/','/comprar','/comprar/'].includes(location.pathname) || location.hash) return false;
    for (const [k,v] of new URLSearchParams(location.search)) {
      if (k === 'fbclid' && /^[\w-]{1,512}$/.test(v)) continue;
      if (!/^utm_(source|medium|campaign|content|term)$/.test(k) ||
          !/^(fb|ig|an|msg|facebook|instagram|meta|paid_social|[0-9]{4,30})$/.test(v)) return false;
    }
    return !document.referrer || document.referrer === location.origin+'/' ||
      /^https:\/\/(l\.|www\.|m\.)?(facebook|instagram)\.com\/$/.test(document.referrer);
  }
  let own, active = false;
  const sent = new Set();
  function track(name) {
    if (!active || preference() !== 'yes' || !safePage() || sent.has(name)) return;
    sent.add(name);
    window.fbq('trackSingle',pixel,name,{}, {eventID: crypto.randomUUID()});
  }
  function start() {
    if (!active && window.fbq && window.fbq===own && preference()==='yes' && safePage()) {own('consent','grant');active=true;return;}
    if (active || preference() !== 'yes' || !safePage() || window.fbq) return;
    const f = function(...args){ if(f.callMethod) f.callMethod(...args); else f.queue.push(args); };
    f.push=f; f.loaded=true; f.version='2.0'; f.queue=[];
    own=window.fbq=window._fbq=f;
    f('consent','grant');
    f('set','autoConfig',false,pixel);
    f('init',pixel);
    const tag=document.createElement('script');
    tag.async=true; tag.referrerPolicy='no-referrer';
    tag.src='https://connect.facebook.net/pt_BR/fbevents.js';
    document.head.append(tag);
    active=true;
    track('PageView');
    if(location.pathname==='/') track('ViewContent');
  }
  if(!safePage()) return;
  window.addEventListener('pagehide',()=>{if(active){own('consent','revoke');active=false;}});
  window.addEventListener('pageshow',e=>{if(e.persisted)start();});
  if(location.hostname.startsWith('apostila-promo.')) {
    const sync=()=>{const a=document.querySelector('.ma-consent');if(a)panel.style.bottom=(a.offsetHeight+24)+'px'};
    window.addEventListener('load',sync);document.addEventListener('click',()=>setTimeout(sync,0));
  }
  if(['pequenos-gigantes-ebook','margarethebook'].includes(location.hostname.split('.')[0])){
    window.addEventListener('blur',()=>setTimeout(()=>{
      if(document.activeElement?.matches('#embedded-checkout iframe,#stripe-checkout iframe')) track('InitiateCheckout');
    },0));
  }
  const endpoint='https://descobrindo-os-cinco-sentidos.neuromargareth.com.br/api/ma-conversions';
  const sessions=new Set();
  const registered=new Set();
  const readFbp=()=>document.cookie?.split('; ').find(s=>s.startsWith('_fbp='))?.slice(5);
  function share(id,grant,n=0){
    if(!/^cs_live_[a-zA-Z0-9]{18,160}$/.test(id))return;
    if(grant&&(!active||!safePage()||preference()!=='yes'||registered.has(id)))return;
    let fbp;try{if(grant)fbp=readFbp();}catch{return;}
    if(grant&&!fbp){if(n<8)setTimeout(()=>share(id,true,n+1),1000);return}
    if(grant)registered.add(id);else registered.delete(id);
    fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,grant,fbp}),referrerPolicy:'no-referrer',credentials:'omit',keepalive:true})
      .then(r=>{if(!r.ok)throw Error()}).catch(()=>{if(grant)registered.delete(id);if(n<3)setTimeout(()=>share(id,grant,n+1),1500)});
  }
  const syncOrders=grant=>sessions.forEach(id=>share(id,grant));
  if(window.__maCheckoutSid) sessions.add(window.__maCheckoutSid);
  window.addEventListener('ma:session',e=>{if(typeof e.detail==='string'&&/^cs_live_[a-zA-Z0-9]{18,160}$/.test(e.detail)){sessions.add(e.detail);share(e.detail,true)}});
  window.margarethAds=true;
  const panel=document.createElement('aside');
  panel.setAttribute('aria-label','Preferências de publicidade');
  panel.style.cssText='position:fixed;bottom:16px;right:12px;max-width:min(410px,calc(100vw - 24px));z-index:9999;color:#173438;background:white;border:1px solid #afc4c5;border-radius:14px;padding:10px;box-sizing:border-box;box-shadow:0 4px 20px #0002;font:15px/1.5 system-ui';
  function button(text,action){
    const b=document.createElement('button'); b.type='button'; b.textContent=text;
    b.style.cssText='padding:8px 12px;margin:2px;color:white;background:#19494b;border-radius:9px;font:inherit;cursor:pointer';
    b.onclick=action;panel.append(b);
  }
  function close(){panel.replaceChildren(); button('Privacidade',open);}
  function choose(value){
    try{localStorage.setItem(key,value);}catch{panel.remove();return;}
    if(value==='yes'){start();syncOrders(true);}
    else if(active){syncOrders(false);window.fbq('consent','revoke');active=false;}
    close();
  }
  function open(){
    panel.textContent='Podemos usar o Pixel e a API de Conversões da Meta para medir anúncios? A Meta poderá receber identificadores do navegador, páginas visitadas, início do checkout e valor de compras pagas. A preferência e os identificadores de medição são associados ao pedido na Stripe. Você pode recusar e comprar normalmente ou mudar sua escolha em Privacidade.';
    panel.append(document.createElement('br'));
    button('Recusar',()=>choose('no'));button('Aceitar',()=>choose('yes'));
  }
  function mount(){
    document.body.append(panel);
    if(preference()){close();start();syncOrders(true);} else open();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
  window.addEventListener('ma:checkout',()=>track('InitiateCheckout'));
  window.addEventListener('storage',e=>{if((!e.key||e.key===key)&&active&&preference()!=='yes'){syncOrders(false);window.fbq('consent','revoke');active=false;}});
})();
