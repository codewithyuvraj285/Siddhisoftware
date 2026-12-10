/* Task Tracker lead integration (frontend only).  window.Tracker.send(body) -> Promise<{ok,status,json()}>
   Used by: contact/quotation form, chatbot (genuine enquiry only) and Schedule a Demo.
   Rules: one stable external_id per submission (reused on every retry, identical re-submits within 15 min
   reuse it too), 201/200(+duplicate) = success, 400 = no retry, 401 = config error (logged, key never printed),
   429 = one background retry after 60 s, 5xx / network = one immediate retry with the same payload.
   The key and customer data are never written to the console. */
(function(){
  var CFG=window.TRACKER_CONFIG||{},URL=String(CFG.URL||''),KEY=String(CFG.API_KEY||'').trim();
  var enabled=/^https:\/\//.test(URL)&&!!KEY&&KEY!=='API_KEY_PLACEHOLDER';
  if(!enabled)console.warn('[tracker] not configured: set API_KEY in tracker-config.js');
  var SRC={'contact form':'lead','chatbot':'lead','schedule demo':'demo'},TTL=15*6e4,SK='sk_tracker_ids_v1';
  var cl=function(v,n){return String(v==null?'':v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'').trim().slice(0,n)};
  var res=function(status,obj){return {ok:status>=200&&status<300,status:status,json:function(){return Promise.resolve(obj||{})}}};
  var wait=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
  var mem={},inflight={};

  function store(){try{return JSON.parse(localStorage.getItem(SK)||'{}')||{}}catch(e){return mem}}
  function save(o){mem=o;try{localStorage.setItem(SK,JSON.stringify(o))}catch(e){}}
  function hash(s){var h1=0xdeadbeef,h2=0x41c6ce57,c;for(var i=0;i<s.length;i++){c=s.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677)}
    h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);
    return (4294967296*(2097151&h2)+(h1>>>0)).toString(36)}
  function rnd(){try{var a=new Uint32Array(2);crypto.getRandomValues(a);return a[0].toString(36)+a[1].toString(36)}catch(e){return Math.random().toString(36).slice(2,12)}}

  /* stable id: same submission content (within 15 min) -> same external_id and created_at */
  function identity(b,type){
    var fp=hash([b.source,b.name,b.phone,b.email,b.service,b.message,b.slot].map(function(x){return cl(x,2000).toLowerCase()}).join('|'));
    var s=store(),now=Date.now();
    Object.keys(s).forEach(function(k){if(!s[k]||now-s[k].t>TTL)delete s[k]});
    if(!s[fp])s[fp]={id:(type==='demo'?'D-':'L-')+Date.now().toString(36)+'-'+rnd(),created:new Date().toISOString(),t:now};
    save(s);return {fp:fp,id:s[fp].id,created:s[fp].created};
  }

  function build(b){
    b=b&&typeof b==='object'?b:{};
    var source=cl(b.source,30).toLowerCase(),type=SRC[source];
    if(!type)return {error:'Invalid request'};
    var name=cl(b.name,80),phone=cl(b.phone,20),email=cl(b.email,120);
    if(!name&&!phone&&!email)return {error:'Please enter your name and phone'};
    if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return {error:'Please enter a valid email'};
    var idn=identity(b,type);
    var p={external_id:idn.id,type:type,source:source,created_at:idn.created};
    if(name)p.name=name;if(phone)p.phone=phone;if(email)p.email=email;
    var service=cl(b.service,140),message=cl(b.message,2000);
    if(service)p.service=service;if(message)p.message=message;
    if(source==='contact form'){var bud=cl(b.budget,60);if(bud)p.budget=bud}
    if(type==='demo'){
      var s=new Date(b.slot);   /* slot is already an absolute ISO instant; toISOString() = UTC, time unchanged */
      if(isNaN(s)||s.getTime()<Date.now()-36e5||s.getTime()>Date.now()+400*864e5)return {error:'Please pick a valid time'};
      var e=new Date(b.slot_end);
      if(isNaN(e)||e<=s||e-s>8*36e5)e=new Date(s.getTime()+30*6e4);
      p.meeting_start=s.toISOString();p.meeting_end=e.toISOString();
      var tz=cl(b.customer_timezone,60);if(tz==='Asia/Calcutta')tz='Asia/Kolkata';if(tz)p.customer_timezone=tz;
    }
    return {payload:p};
  }

  function post(p){
    var ac=window.AbortController?new AbortController():null,t=ac&&setTimeout(function(){ac.abort()},10000);
    return fetch(URL,{method:'POST',signal:ac?ac.signal:undefined,headers:{'Content-Type':'application/json','Accept':'application/json','X-API-Key':KEY},body:JSON.stringify(p)})
      .then(function(r){clearTimeout(t);return r},function(e){clearTimeout(t);throw e});
  }
  /* one attempt -> {kind:'ok'|'invalid'|'auth'|'rate'|'server'|'network', status} */
  function attempt(p){
    return post(p).then(function(r){
      var s=r.status;
      if(s===200||s===201)return {kind:'ok',status:200};
      if(s===400||s===422)return {kind:'invalid',status:400};
      if(s===401||s===403)return {kind:'auth',status:401};
      if(s===429)return {kind:'rate',status:429};
      if(s>=500)return {kind:'server',status:s};
      return {kind:'invalid',status:s};
    },function(){return {kind:'network',status:0}});
  }
  function deliver(p){
    return attempt(p).then(function(a){
      if(a.kind==='server'||a.kind==='network')return wait(1500).then(function(){return attempt(p)}); /* same payload + external_id */
      return a;
    }).then(function(a){
      if(a.kind==='auth')console.error('[tracker] authentication failed (HTTP '+a.status+'): check API_KEY in tracker-config.js');
      else if(a.kind==='rate'){console.warn('[tracker] rate limited (429): retrying once in 60 s');setTimeout(function(){attempt(p).then(function(b){if(b.kind!=='ok')console.warn('[tracker] retry after 429 failed ('+b.kind+')')})},60000)}
      else if(a.kind==='network')console.warn('[tracker] network or CORS error: request not delivered');
      else if(a.kind==='server')console.warn('[tracker] server error (HTTP '+a.status+')');
      else if(a.kind==='invalid')console.warn('[tracker] rejected as invalid data (HTTP '+a.status+'), not retried');
      if(a.kind==='ok')return res(200,{ok:true});
      if(a.kind==='invalid')return res(400,{error:'Please check your details'});
      if(a.kind==='rate')return res(429,{error:'Too many requests'});
      return res(502,{error:'Could not send'});
    });
  }

  function send(body){
    if(!enabled)return Promise.resolve(res(0,{error:'Not configured'}));
    if(cl(body&&body.website,50))return Promise.resolve(res(200,{ok:true})); /* honeypot */
    var built=build(body);
    if(built.error)return Promise.resolve(res(400,{error:built.error}));
    var id=built.payload.external_id;
    if(inflight[id])return inflight[id];              /* double click / double submit: same request */
    var pr=deliver(built.payload);
    inflight[id]=pr;
    var done=function(){delete inflight[id]};pr.then(done,done);
    return pr;
  }
  window.Tracker={enabled:enabled,send:send,_build:build};
})();
