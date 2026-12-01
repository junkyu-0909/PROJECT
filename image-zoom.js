(() => {
 'use strict';
 if(document.querySelector('.emb-zoom-dialog'))return;
 const selector='.introduction-image img, .craft-feature__image, .feature-image img, .flat-stitch-main-image img, .flat-stitch-gallery img, .eye-detail-gallery img, .work-card__image-wrap img';
 const images=[...document.querySelectorAll(selector)];
 if(!images.length)return;
 const badges=document.createElement('div');badges.className='emb-zoom-badges';document.body.append(badges);
 const lens=document.createElement('div');lens.className='emb-zoom-lens';lens.hidden=true;lens.setAttribute('aria-hidden','true');document.body.append(lens);
 const dialog=document.createElement('div');dialog.className='emb-zoom-dialog';dialog.hidden=true;dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');dialog.setAttribute('aria-labelledby','emb-zoom-name');
 dialog.innerHTML='<div class="emb-zoom-toolbar"><h2 class="emb-zoom-name" id="emb-zoom-name"></h2><div class="emb-zoom-controls"><label for="emb-zoom-scale">放大</label><input id="emb-zoom-scale" type="range" min="1" max="4" value="1" step="0.25"><output class="emb-zoom-value">1×</output><button class="emb-zoom-close" type="button">关闭 ×</button></div></div><div class="emb-zoom-stage"><img class="emb-zoom-large" alt=""></div><p class="emb-zoom-hint">调整滑块查看细节，放大后可滚动浏览；按 Esc 关闭</p>';
 document.body.append(dialog);
 const large=dialog.querySelector('img'),stage=dialog.querySelector('.emb-zoom-stage'),range=dialog.querySelector('input'),closeButton=dialog.querySelector('button');
 let active=null,source=null,previousFocus,previousOverflow='',badgeFrame=0,moveFrame=0,lastPoint;
 const url=img=>img.dataset.zoomSrc||img.currentSrc||img.src;
 // Convert object-fit sizing into source-image coordinates, including letterboxing/cropping.
 function geometry(img){
  const r=img.getBoundingClientRect(),s=getComputedStyle(img);const nw=img.naturalWidth,nh=img.naturalHeight;
  if(!nw||!nh||!r.width||!r.height)return null;
  let rw=r.width,rh=r.height;
  if(s.objectFit==='contain'||s.objectFit==='cover'){const ratio=(s.objectFit==='contain'?Math.min:Math.max)(r.width/nw,r.height/nh);rw=nw*ratio;rh=nh*ratio;}
  const pos=s.objectPosition.split(' ');const factor=v=>v&&v.endsWith('%')?parseFloat(v)/100:.5;
  const ox=r.left+(r.width-rw)*factor(pos[0]),oy=r.top+(r.height-rh)*factor(pos[1]);
  let left=Math.max(r.left,ox),top=Math.max(r.top,oy),right=Math.min(r.right,ox+rw),bottom=Math.min(r.bottom,oy+rh);
  // The horizontal gallery clips images as the user scrolls.
  for(let p=img.parentElement;p&&p!==document.body;p=p.parentElement){const st=getComputedStyle(p),pr=p.getBoundingClientRect();if(/hidden|auto|scroll|clip/.test(st.overflowX)){left=Math.max(left,pr.left);right=Math.min(right,pr.right);}if(/hidden|auto|scroll|clip/.test(st.overflowY)){top=Math.max(top,pr.top);bottom=Math.min(bottom,pr.bottom);}}
  return {left,top,right,bottom,ox,oy,rw,rh};
 }
 const entries=images.map(img=>{
  img.classList.add('emb-zoom-image');
  const button=document.createElement('button');button.type='button';button.className='emb-zoom-badge';button.hidden=true;button.setAttribute('aria-label','放大查看'+(img.alt||'刺绣作品'));button.title='点击查看大图 · 鼠标移入图片查看细节';
  button.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6M7 10h6M10 7v6"/></svg>';badges.append(button);
  button.addEventListener('click',()=>open(img));
  img.addEventListener('load',queueBadges);
  img.addEventListener('pointerenter',e=>{if(!matchMedia('(hover:hover) and (pointer:fine)').matches||e.pointerType==='touch')return;active=img;lens.style.backgroundImage=`url("${url(img).replace(/"/g,'%22')}")`;move(e);});
  img.addEventListener('pointermove',move);img.addEventListener('pointerleave',hideLens);
  // Capture the click to replace any older hash-link image viewer.
  img.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();open(img);},true);
  return {img,button};
 });
 function queueBadges(){if(!badgeFrame)badgeFrame=requestAnimationFrame(updateBadges);}
 function updateBadges(){badgeFrame=0;entries.forEach(({img,button})=>{const g=geometry(img);const visible=g&&g.right-g.left>60&&g.bottom-g.top>60&&g.bottom>0&&g.top<innerHeight&&g.right>0&&g.left<innerWidth&&dialog.hidden;button.hidden=!visible;if(visible){button.style.left=(g.right+scrollX-button.offsetWidth-10)+'px';button.style.top=(g.bottom+scrollY-button.offsetHeight-10)+'px';}});}
 function hideLens(){active=null;lens.hidden=true;cancelAnimationFrame(moveFrame);moveFrame=0;}
 function move(e){if(!active||!dialog.hidden)return;lastPoint={x:e.clientX,y:e.clientY};if(!moveFrame)moveFrame=requestAnimationFrame(renderLens);}
 function renderLens(){moveFrame=0;if(!active)return;const g=geometry(active),p=lastPoint;if(!g||p.x<g.left||p.x>g.right||p.y<g.top||p.y>g.bottom){lens.hidden=true;return;}
  const size=Math.min(172,g.right-g.left,g.bottom-g.top),half=size/2,zoom=2.6;
  const cx=Math.max(g.left+half,Math.min(g.right-half,p.x)),cy=Math.max(g.top+half,Math.min(g.bottom-half,p.y));
  lens.hidden=false;lens.style.width=lens.style.height=size+'px';lens.style.left=cx-half+'px';lens.style.top=cy-half+'px';lens.style.backgroundSize=`${g.rw*zoom}px ${g.rh*zoom}px`;lens.style.backgroundPosition=`${half-(p.x-g.ox)*zoom}px ${half-(p.y-g.oy)*zoom}px`;
 }
 function fit(){if(!source||dialog.hidden||!large.naturalWidth)return;const scale=Number(range.value),base=Math.min(stage.clientWidth/large.naturalWidth,stage.clientHeight/large.naturalHeight,1);large.style.width=large.naturalWidth*base*scale+'px';large.style.height=large.naturalHeight*base*scale+'px';dialog.querySelector('output').textContent=scale+'×';}
 function open(img){hideLens();if(dialog.hidden){previousFocus=document.activeElement;previousOverflow=document.body.style.overflow;}source=img;dialog.hidden=false;document.body.style.overflow='hidden';range.value='1';large.alt=img.alt||'刺绣作品大图';dialog.querySelector('h2').textContent=large.alt;large.src=url(img);fit();stage.scrollTop=stage.scrollLeft=0;closeButton.focus();queueBadges();}
 function close(){dialog.hidden=true;document.body.style.overflow=previousOverflow;previousFocus?.focus();queueBadges();}
 large.addEventListener('load',fit);range.addEventListener('input',fit);closeButton.addEventListener('click',close);
 stage.addEventListener('click',e=>{if(e.target===stage)close();});
 document.addEventListener('keydown',e=>{if(dialog.hidden)return;if(e.key==='Escape')close();if(e.key==='Tab'){if(e.shiftKey&&document.activeElement===range){e.preventDefault();closeButton.focus();}else if(!e.shiftKey&&document.activeElement===closeButton){e.preventDefault();range.focus();}}});
 document.addEventListener('scroll',()=>{hideLens();queueBadges();},{capture:true,passive:true});
 window.addEventListener('resize',()=>{hideLens();queueBadges();fit();});
 const observer=new ResizeObserver(queueBadges);images.forEach(img=>observer.observe(img));
 queueBadges();window.addEventListener('load',queueBadges,{once:true});
})();
