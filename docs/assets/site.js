
(function(){
 const SK=window.SITE_SKINS;
 const pad=document.getElementById('pad'),pick=document.getElementById('pick'),stage=document.getElementById('stage'),hint=document.getElementById('hint');
 const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
 let update=()=>{};
 function show(i){
  const s=SK[i];document.documentElement.style.setProperty('--g',s.ground);
  const def={id:s.skin.family||s.skin.id,name:s.skin.model,brand:s.skin.brand,skins:[s.skin],extras:[]};
  document.getElementById('now').textContent=s.label;
  update=GD.mount(pad,def,GD.mergeConfig({}),{skin:s.skin});
  [...pick.children].forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
 }
 if(!matchMedia('(hover:hover)').matches)hint.textContent='Tap a controller below to try another one.';
 SK.forEach((s,i)=>{const b=document.createElement('button');b.type='button';b.innerHTML='<img alt="">';b.title=s.label;b.setAttribute('aria-label',s.label);b.firstChild.src=s.thumb;b.onclick=()=>show(i);pick.append(b);});
 if(SK.length>6)pick.classList.add('many');
 show(0);
 // tilt follows the pointer
 let tx=0,ty=0,x=0,y=0,mouse=0;
 addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=stage.getBoundingClientRect();tx=Math.max(-1,Math.min(1,(e.clientX-r.left-r.width/2)/(innerWidth/2)));ty=Math.max(-1,Math.min(1,(e.clientY-r.top-r.height/2)/(innerHeight/2)));mouse=performance.now();});
 // your own controller, through the browser
 const MAP=[0x1000,0x2000,0x4000,0x8000,0x100,0x200,0,0,0x20,0x10,0x40,0x80,1,2,4,8,0x400];
 let used=0,blocked=!navigator.getGamepads;
 function real(now){
  let list=[];if(!blocked)try{list=navigator.getGamepads()||[];}catch(e){blocked=true;}
  for(const g of list){if(!g||g.mapping!=='standard')continue;
   let b=0;g.buttons.forEach((k,i)=>{if(k.pressed&&MAP[i])b|=MAP[i];});
   const a=g.axes.map(v=>Math.abs(v)<.08?0:v),lt=g.buttons[6].value,rt=g.buttons[7].value;
   if(b||lt>.05||rt>.05||a.some(Boolean)){if(!used)hint.textContent='That\u2019s your '+'controller, live. This is what your viewers would see.';used=now;}
   if(used&&now-used<15000)return{b,lt:lt*255,rt:rt*255,lx:a[0]*32767,ly:-a[1]*32767,rx:a[2]*32767,ry:-a[3]*32767};}
  return null;}
 // a short demo until then
 const SEQ=[0x1000,0,0x8,0x8|0x4000,0,0x100,0x2000,0,0x1,0x8000,0,0x200,0x1000,0];
 function demo(t){const s=t/1000;return{b:SEQ[Math.floor(s*2.6)%SEQ.length],lt:Math.max(0,Math.sin(s*1.1))*255,rt:Math.max(0,Math.sin(s*1.7+2))*255,lx:Math.cos(s*1.6)*24000,ly:Math.sin(s*1.6)*24000,rx:Math.sin(s*.9)*20000,ry:Math.cos(s*1.3)*14000};}
 function frame(t){
  update(real(t)||(still?{b:0,lt:0,rt:0,lx:0,ly:0,rx:0,ry:0}:demo(t)));
  if(!still){if(!mouse||t-mouse>6000){tx=Math.sin(t/1700)*.55;ty=Math.cos(t/2300)*.45;}
   x+=(tx-x)*.08;y+=(ty-y)*.08;pad.style.transform='rotateX('+(-y*20).toFixed(2)+'deg) rotateY('+(x*26).toFixed(2)+'deg) rotateZ('+(x*5).toFixed(2)+'deg)';}
  requestAnimationFrame(frame);}
 requestAnimationFrame(frame);
 // the bar marks the section you're in
 const bar=document.getElementById('bar'),ln=[...document.querySelectorAll('.links a')].filter(a=>a.getAttribute('href')[0]==='#'),sec=ln.map(a=>document.querySelector(a.getAttribute('href')));
 let cur=null;
 function mark(){bar.classList.toggle('on',scrollY>8);let n=null;const y=bar.offsetHeight+innerHeight*.3;sec.forEach((e,i)=>{if(e.getBoundingClientRect().top<y)n=i;});
  if(n===cur)return;cur=n;ln.forEach((a,i)=>i===n?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
  if(n!==null){const p=ln[n].parentElement;p.scrollTo({left:ln[n].offsetLeft-p.clientWidth/2+ln[n].offsetWidth/2,behavior:still?'auto':'smooth'});}}
 addEventListener('scroll',mark,{passive:true});mark();
})();

(function(){var r=document.documentElement,m=document.getElementById('mode');
 function sync(){m.setAttribute('aria-checked',r.dataset.theme==='light');}
 m.onclick=function(){r.dataset.theme=r.dataset.theme==='light'?'dark':'light';sync();try{localStorage.setItem('gd-theme',r.dataset.theme);}catch(e){}};sync();})();
