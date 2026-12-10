/* Website leads -> Google Sheet via Apps Script.  window.SheetLead.send(body) -> Promise<{ok,status,json()}>
   One stable id per submission (identical re-submits within 15 min reuse it), so the sheet row is
   updated instead of duplicated. text/plain body avoids a CORS preflight, which Apps Script cannot answer. */
(function(){
  var URL=String((window.SHEET_CONFIG||{}).URL||'').trim();
  var enabled=/^https:\/\/script\.google\.com\/.+\/exec$/.test(URL);
  if(!enabled)console.warn('[sheet] not configured: paste the Web App URL in sheet-config.js');
  var SRC={'contact form':'Contact Enquiries','chatbot':'Chatbot Leads','schedule demo':'Demo Bookings'},TTL=15*6e4,SK='sk_sheet_ids_v1';
  var cl=function(v,n){return String(v==null?'':v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'').trim().slice(0,n)};
  var res=function(status,obj){return {ok:status>=200&&status<300,status:status,json:function(){return Promise.resolve(obj||{})}}};
  var wait=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
  var mem={},inflight={},last='';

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
    var source=cl(b.source,30).toLowerCase(),section=SRC[source];
    if(!section)return {error:'Invalid request'};
    var name=cl(b.name,80),phone=cl(b.phone,20),email=cl(b.email,120),service=cl(b.service,140);
    if(!name&&!phone&&!email)return {error:'Please enter your name and phone'};
    if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return {error:'Please enter a valid email'};
    if(source==='contact form'){
      if(/^Job: /.test(service))section='Job Applications';
      else if(b.budget!==undefined)section='Quotations';
    }
    var idn=identity(b,section==='Demo Bookings'?'demo':'lead');
    var p={id:idn.id,section:section,name:name,phone:phone,email:email,service:service,message:cl(b.message,2000),budget:cl(b.budget,60)};
    if(section==='Demo Bookings'){
      var s=new Date(b.slot);
      if(isNaN(s)||s.getTime()<Date.now()-36e5||s.getTime()>Date.now()+400*864e5)return {error:'Please pick a valid time'};
      var e=new Date(b.slot_end);
      if(isNaN(e)||e<=s||e-s>8*36e5)e=new Date(s.getTime()+30*6e4);
      p.meeting_start=s.toISOString();p.meeting_end=e.toISOString();p.customer_timezone=cl(b.customer_timezone,60);
    }
    return {payload:p};
  }

  function attempt(p){
    var ac=window.AbortController?new AbortController():null,t=ac&&setTimeout(function(){ac.abort()},25000);
    return fetch(URL,{method:'POST',signal:ac?ac.signal:undefined,headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(p)})
      .then(function(r){return r.json()})
      .then(function(j){clearTimeout(t);return j.ok?{status:200}:{status:j.code||500}},function(){clearTimeout(t);return {status:0}});
  }
  function deliver(p){
    return attempt(p).then(function(a){
      if(a.status===0||a.status>=500)return wait(1500).then(function(){return attempt(p)}); /* same id: never a duplicate row */
      return a;
    }).then(function(a){
      last=a.status===200?'':'status '+a.status;
      if(a.status===200)return res(200,{ok:true});
      console.warn('[sheet] not saved, status '+a.status);
      if(a.status===400)return res(400,{error:'Please check your details'});
      if(a.status===409)return res(409,{error:'This time is already booked'});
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
  window.SheetLead={enabled:enabled,send:send,_build:build,why:function(){return ''}};
})();
