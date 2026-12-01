(() => {
 'use strict';
 const header=document.querySelector('.header');
 const chapters=[...document.querySelectorAll('main > section, footer#about')];
 const links=[...document.querySelectorAll('.header .main-navigation__link')];
 if(!header||!chapters.length||!links.length)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let height=header.offsetHeight,frame=0,spyFrame=0,target=scrollY,animating=false;
 let boundaryLocked=false,unlockTimer=0;
 function measure(){height=header.offsetHeight;document.documentElement.style.setProperty('--xiang-header-height',height+'px');update();}
 const maxScroll=()=>Math.max(0,document.documentElement.scrollHeight-innerHeight);
 const top=section=>Math.max(0,Math.min(maxScroll(),section.getBoundingClientRect().top+scrollY-height));
 function index(){let current=0;chapters.forEach((section,i)=>{if(section.getBoundingClientRect().top<=height+6)current=i;});return current;}
 function update(){spyFrame=0;const chapter=chapters[index()];let hash='#craft';
  if(chapter.id==='home')hash='#home';else if(chapter.id==='intro')hash='#intro';else if(chapter.id==='works')hash='#works';else if(chapter.id==='about')hash='#about';
  if(scrollY>=maxScroll()-3&&maxScroll()>0)hash='#about';
  links.forEach(link=>{const active=link.getAttribute('href')===hash;link.classList.toggle('is-current',active);if(active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});
 }
 function cancel(){cancelAnimationFrame(frame);animating=false;target=scrollY;}
 function moveTo(value){cancelAnimationFrame(frame);target=Math.max(0,Math.min(maxScroll(),value));
  if(reduced.matches){window.scrollTo({top:target,behavior:'instant'});animating=false;return;}
  const from=scrollY,to=target,start=performance.now();animating=true;
  function tick(now){const f=Math.min(1,(now-start)/480),e=1-Math.pow(1-f,3);window.scrollTo({top:from+(to-from)*e,behavior:'instant'});if(f<1)frame=requestAnimationFrame(tick);else animating=false;}
  frame=requestAnimationFrame(tick);
 }
 links.forEach(link=>link.addEventListener('click',event=>{const section=document.querySelector(link.getAttribute('href'));if(!section)return;event.preventDefault();boundaryLocked=false;moveTo(top(section));}));
 document.querySelector('.header-logo')?.addEventListener('click',event=>{event.preventDefault();boundaryLocked=false;moveTo(0);});
 function innerScroll(event){for(let node=event.target instanceof Element?event.target:null;node&&node!==document.body;node=node.parentElement){const style=getComputedStyle(node);if(/auto|scroll/.test(style.overflowY)&&node.scrollHeight>node.clientHeight+2)return true;}return false;}
 function holdBoundary(){boundaryLocked=true;clearTimeout(unlockTimer);unlockTimer=setTimeout(()=>{boundaryLocked=false;},240);}
 window.addEventListener('wheel',event=>{
  if(event.ctrlKey||event.metaKey||Math.abs(event.deltaX)>Math.abs(event.deltaY)||!event.deltaY||innerScroll(event)||getComputedStyle(document.body).overflow==='hidden')return;
  // Preserve native touch scrolling and desktop accessibility zoom gestures.
  if(!matchMedia('(min-width: 901px) and (pointer:fine)').matches)return;
  event.preventDefault();
  if(boundaryLocked){holdBoundary();return;}
  const current=index(),chapter=chapters[current],start=top(chapter),next=current<chapters.length-1?top(chapters[current+1]):maxScroll();
  const base=animating?target:scrollY,direction=Math.sign(event.deltaY);
  const delta=event.deltaY*(event.deltaMode===1?22:event.deltaMode===2?innerHeight:1);
  const step=Math.min(innerHeight*.7,Math.max(65,Math.abs(delta)*1.35));
  let value;
  if(direction>0){
   const fits=chapter.getBoundingClientRect().height<=innerHeight-height+12;
   value=fits?next:Math.min(next,base+step);
   if(value>=next-1&&current<chapters.length-1)holdBoundary();
  }else{
   if(base<=start+5){value=current>0?top(chapters[current-1]):0;holdBoundary();}
   else {value=Math.max(start,base-step);if(value<=start+1)holdBoundary();}
  }
  moveTo(value);
 },{passive:false});
 // Keyboard, dragging the scrollbar and other page interactions retain native control.
 window.addEventListener('keydown',event=>{if(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(event.key))cancel();});
 window.addEventListener('pointerdown',cancel,{passive:true});
 window.addEventListener('scroll',()=>{if(!spyFrame)spyFrame=requestAnimationFrame(update);},{passive:true});
 window.addEventListener('resize',()=>{cancel();measure();});
 new ResizeObserver(measure).observe(header);measure();
})();
