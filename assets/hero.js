/* Siddhi home hero: scroll choreography (logo intro -> threads -> white wash -> 4-quadrant board).
   The HTML is rendered by heroNew() in app.js; this file only animates it. */
(function(){
'use strict';
function boot(){
if(!document.getElementById('heroRunway')||window.__hrInit)return;window.__hrInit=1;
var r=document.documentElement,rm=false;try{rm=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
if(rm)r.classList.add('rm');if(matchMedia('(max-width:760px)').matches)r.classList.add('sm');
if(!rm&&scrollY<=60)r.classList.add('intro');
const root=document.documentElement,$=(s,c)=>(c||document).querySelector(s),$$=(s,c)=>[...(c||document).querySelectorAll(s)];
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
const RM=root.classList.contains('rm'),SMALL=()=>innerWidth<=760;

/* counters */
function countTo(el){if(el.__c)return;el.__c=1;const to=parseFloat(el.dataset.count);
 if(RM){el.textContent=to.toLocaleString('en-IN');return}
 const t0=performance.now(),D=1700;(function f(n){const p=clamp((n-t0)/D),e=1-Math.pow(1-p,4);el.textContent=Math.round(to*e).toLocaleString('en-IN');if(p<1)requestAnimationFrame(f)})(t0)}

/* hero: threads canvas (purple + orange strands on the light background) */
const stage=$('#heroStage'),runway=$('#heroRunway'),cv=$('#threads'),cx=cv.getContext('2d');
let W=0,H=0,DPR=1,mx=0,my=0,tmx=0,tmy=0,heroP=0,heroVis=true;
const TH=[];function initThreads(){TH.length=0;const n=SMALL()?26:60;for(let i=0;i<n;i++)TH.push({a:(i/n)*Math.PI*2+Math.random()*.4,k:1.5+Math.random()*2.5,ph:Math.random()*6.28,sp:.25+Math.random()*.5,amp:20+Math.random()*60,al:.14+Math.random()*.4,hue:Math.random()})}
function size(){DPR=Math.min(devicePixelRatio||1,1.5);W=stage.clientWidth;H=stage.clientHeight;cv.width=W*DPR;cv.height=H*DPR;cx.setTransform(DPR,0,0,DPR,0,0)}
addEventListener('pointermove',e=>{tmx=(e.clientX/innerWidth-.5);tmy=(e.clientY/innerHeight-.5)},{passive:true});
const eo=t=>1-Math.pow(1-t,3),eio=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const PUR='rgba(255,255,255,',AMB='rgba(246,162,0,';
function strand(sx,sy,tx,ty,c1x,c1y,c2x,c2y,v0,v1,col0,a){
 const L=Math.hypot(tx-sx,ty-sy)*1.12;if(v1-v0<=.002)return;
 cx.beginPath();cx.moveTo(sx,sy);cx.bezierCurveTo(c1x,c1y,c2x,c2y,tx,ty);
 const g=cx.createLinearGradient(sx,sy,tx,ty);g.addColorStop(0,col0+'0)');g.addColorStop(.6,col0+a+')');g.addColorStop(1,'rgba(255,255,255,'+Math.min(1,a*2)+')');cx.strokeStyle=g;
 if(v1>=.999&&v0<=.001)cx.setLineDash([]);else{cx.setLineDash([L*(v1-v0),L*4]);cx.lineDashOffset=-L*v0}
 cx.stroke()}
function drawThreads(t){
 cx.clearRect(0,0,W,H);mx=lerp(mx,tmx,.05);my=lerp(my,tmy,.05);
 const el=intro.done?1e9:performance.now()-intro.t0,n=TH.length;
 cx.lineWidth=1.1;
 if(el<2150){
  const tx=W/2,ty=H/2;
  TH.forEach((h,i)=>{const u=i/(n-1),sy=H*(.5+(u-.5)*.27)+Math.sin(t*.0006*h.sp+h.ph)*5,g=eo(clamp((el-u*260)/1250)),r=eio(clamp((el-1450-u*120)/650));
   strand(-20,sy,tx,ty,W*.22,sy,W*.36,ty+(sy-ty)*.22,Math.min(r,g),g,h.hue>.5?AMB:PUR,h.al*1.5)});
 }else{
  const wide=innerWidth>900,lr=logoT.getBoundingClientRect(),sr=stage.getBoundingClientRect(),conv=sm(.1,.45,heroP),
   tx=lerp(wide?(lr.left-sr.left)-4:W/2,W/2,conv)+mx*14,ty=lerp(wide?(lr.top-sr.top)+lr.height*.5:H*.4,H/2,conv)+my*10,fade=1-sm(.3,.6,heroP);
  if(fade<=.01)return;
  TH.forEach((h,i)=>{const u=i/(n-1),y0=H*(.1+.8*u)+Math.sin(t*.0004*h.sp+h.ph)*18,s=intro.done?1:eo(clamp((el-2650-u*250)/1300)),col=h.hue>.5?AMB:PUR;
   if(wide)strand(-20,y0,tx,ty,Math.max(60,tx*.5),y0,Math.max(100,tx*.78),ty+(y0-ty)*.3,0,s,col,h.al*fade);
   else{const sx=W*u;strand(sx,-20,tx,ty,sx,H*.25,tx,H*.2,0,s,col,h.al*fade)}});
 }
 cx.setLineDash([]);
}
/* quadrant mini-chart */
(()=>{const s=$('#scanArt');if(!s)return;let h='';for(let i=0;i<5;i++)for(let j=0;j<8;j++){const o=.15+Math.abs(Math.sin(i*1.7+j*.9))*.75;h+='<circle cx="'+(10+j*18)+'" cy="'+(10+i*18)+'" r="3.2" fill="rgba(109,61,240,'+o.toFixed(2)+')"/>'}s.innerHTML=h})();

/* hero: scroll choreography */
const copy=$('#heroCopy'),tick=$('#heroTicker'),cue=$('#scrollCue'),logoT=$('#logoTravel'),board=$('#boardLayer'),wash=$('#wash'),cross={n:$('#cN'),s:$('#cS'),w:$('#cW'),e:$('#cE')},hub=$('#hub'),texs=$$('.tex'),qts=$$('.qtitle');
const pctEl=$('#hrPct'),pctN=$('#hrPctN'),pctL=$('#hrPctL'),pctR=$('#hrPctR'),RC=2*Math.PI*28;let lastPct=-1,pctW=0,pctH=0,pctWoke=false,pctSup=false,pctWasFull=false,pctIdleT=0,pctHoldT=0,pctLastScroll=0;
/* the circle shows only WHILE the visitor scrolls (hides ~1s after scrolling stops); at 100% it stays a moment, then hides until the next scroll */
const pctApply=()=>{pctEl.classList.toggle('show',scrollY>60&&heroP>.03&&pctWoke&&!pctSup)};
addEventListener('scroll',()=>{const n=performance.now();if(pctSup){if(n-pctLastScroll<400){pctLastScroll=n;return}pctSup=false}pctLastScroll=n;pctWoke=true;clearTimeout(pctIdleT);pctIdleT=setTimeout(()=>{pctWoke=false;pctApply()},pctWasFull?1400:900);pctApply()},{passive:true});
const tri=$('.lt-tri'),word=$('.lt-word'),intro={t0:0,done:RM||scrollY>60,tri:null};
function startIntro(){
 if(intro.done){root.classList.add('go-hdr','go-copy');return}
 const lr=logoT.getBoundingClientRect(),tr=tri.getBoundingClientRect(),sr=stage.getBoundingClientRect();
 intro.tri={dx:sr.left+sr.width/2-(tr.left+tr.width/2),dy:sr.top+sr.height/2-(tr.top+tr.height/2)};
 logoT.style.transformOrigin=(tr.left-lr.left+tr.width/2)+'px '+(tr.top-lr.top+tr.height/2)+'px';
 word.style.opacity=0;logoT.style.opacity=0;
 intro.t0=performance.now();document.body.style.overflow='hidden';
 const skip=()=>{intro.t0=Math.min(intro.t0,performance.now()-4200)};
 ['click','keydown','touchstart'].forEach(ev=>addEventListener(ev,skip,{once:true,passive:true}));
}
function stepIntro(){
 if(intro.done)return;const el=performance.now()-intro.t0,T=intro.tri;
 const ta=eo(clamp((el-1900)/700)),m=eio(clamp((el-2650)/1150));
 logoT.style.opacity=ta;
 logoT.style.transform='translate('+(T.dx*(1-m)).toFixed(1)+'px,'+(T.dy*(1-m)).toFixed(1)+'px) scale('+(1+.35*(1-m)).toFixed(3)+')';
 tri.style.transform='scale('+(.45+.55*ta).toFixed(3)+')';
 word.style.opacity=sm(.25,.85,m);
 if(el>3000)root.classList.add('go-hdr');
 if(el>3350)root.classList.add('go-copy');
 if(el>=4000){intro.done=true;logoT.style.transform='';logoT.style.transformOrigin='';tri.style.transform='';word.style.opacity='';document.body.style.overflow='';hero()}
}
function hero(){
 const r=runway.getBoundingClientRect(),p=clamp(-r.top/(r.height-innerHeight));heroP=p;heroVis=r.bottom>0&&r.top<innerHeight;
 const o=sm(.1,.34,p);
 copy.style.opacity=1-o;copy.style.transform='translateY('+(-o*50)+'px) scale('+(1+o*.12)+')';copy.style.pointerEvents=o>.6?'none':'';
 tick.style.opacity=1-sm(.08,.26,p);tick.style.transform='translateY('+sm(.08,.26,p)*40+'px)';cue.style.opacity=1-sm(0,.12,p);if(intro.done)logoT.style.opacity=1-sm(.1,.3,p);
 wash.style.opacity=sm(.24,.5,p);                       /* scroll: light purple -> white */
 const bo=sm(.28,.46,p);board.style.opacity=bo;
 const w=stage.clientWidth,h=stage.clientHeight,c=sm(.32,.58,p);
 cross.n.setAttribute('x1',w/2);cross.n.setAttribute('y1',h/2);cross.n.setAttribute('x2',w/2);cross.n.setAttribute('y2',h/2-h/2*c);
 cross.s.setAttribute('x1',w/2);cross.s.setAttribute('y1',h/2);cross.s.setAttribute('x2',w/2);cross.s.setAttribute('y2',h/2+h/2*c);
 cross.w.setAttribute('x1',w/2);cross.w.setAttribute('y1',h/2);cross.w.setAttribute('x2',w/2-w/2*c);cross.w.setAttribute('y2',h/2);
 cross.e.setAttribute('x1',w/2);cross.e.setAttribute('y1',h/2);cross.e.setAttribute('x2',w/2+w/2*c);cross.e.setAttribute('y2',h/2);
 const ho=sm(.36,.52,p);hub.style.opacity=ho;hub.style.transform='scale('+lerp(.5,1,ho)+')';
 qts.forEach((q,i)=>{const v=sm(.5+i*.035,.7+i*.035,p);q.style.opacity=v;q.style.transform='translateY('+(1-v)*24+'px)'});
 texs.forEach((t,i)=>{const v=sm(.58+i*.03,.78+i*.03,p);t.style.opacity=v*.9;t.style.transform='translateY('+(1-v)*18+'px)'});
 /* loading %: 0 at the top of the hero, 100 when the scroll animation is complete; boxes react to the pointer only at 100% */
 const pct=Math.round(clamp(p/.985)*100),live=pct>=100;
 pctApply();
 if(pct!==lastPct){lastPct=pct;pctN.textContent=pct;if(pctR){pctR.style.strokeDasharray=RC.toFixed(2);pctR.style.strokeDashoffset=(RC*(1-pct/100)).toFixed(2)}pctEl.setAttribute('aria-valuenow',pct);pctL.textContent=live?'Loaded':'Loading';pctEl.classList.toggle('full',live);hub.classList.toggle('full',live);if(live&&!pctWasFull){pctWasFull=true;pctWoke=true;pctSup=false;clearTimeout(pctHoldT);clearTimeout(pctIdleT);pctIdleT=setTimeout(()=>{pctWoke=false;pctApply()},1500);pctHoldT=setTimeout(()=>{pctSup=true;pctApply()},1500)}else if(!live&&pctWasFull){pctWasFull=false;clearTimeout(pctHoldT);pctSup=false}pctApply()}
 pctW=pctEl.offsetWidth;pctH=pctEl.offsetHeight;
 {const g=0,hh=hub.offsetHeight/2,pad=SMALL()?14:26,x0=pad+pctW/2,y0=h-pad-pctH,x1=w/2,y1=h/2+hh+22;
  pctEl.style.transform='translate('+(lerp(x0,x1,g)-pctW/2).toFixed(1)+'px,'+lerp(y0,y1,g).toFixed(1)+'px)'}
 board.classList.toggle('live',live);$$('.qbtn',board).forEach(b=>b.tabIndex=live?0:-1);
 if(p>.6)$$('.board [data-count]').forEach(countTo);
}

/* rotating words: We build -> Web apps / Mobile apps / IoT solutions ... */
(()=>{const rw=$('#rotW');if(!rw||RM)return;const ws=rw.dataset.w.split('|'),dec=document.createElement('textarea');let n=0;
 setInterval(()=>{n=(n+1)%ws.length;rw.classList.add('out');setTimeout(()=>{dec.innerHTML=ws[n];rw.textContent=dec.value;rw.classList.remove('out')},260)},2300)})();

/* loop */
let tick2=false;
function onScroll(){if(tick2)return;tick2=true;requestAnimationFrame(()=>{tick2=false;hero()})}
addEventListener('scroll',onScroll,{passive:true});
function onResize(){pctW=0;size();initThreads();onScroll()}
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(onResize,150)});
function frame(t){stepIntro();if(heroVis&&!RM)drawThreads(t);requestAnimationFrame(frame)}
size();initThreads();hero();startIntro();onResize();
if(RM)drawThreads(0);else requestAnimationFrame(frame);
}
window.addEventListener('sitedata',boot);boot();
})();
