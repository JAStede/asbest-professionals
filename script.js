document.querySelector('.menu-toggle')?.addEventListener('click',function(){const nav=document.querySelector('#mainnav');const open=nav.classList.toggle('open');this.setAttribute('aria-expanded',String(open));});document.querySelector('#year')?.replaceChildren(document.createTextNode(new Date().getFullYear()));document.querySelector('#request-form')?.addEventListener('submit', async function (event) {
  event.preventDefault();
  const status = document.querySelector('#form-status');
  const button = this.querySelector('button[type="submit"]');
  button.disabled = true;
  status.classList.remove('form-status-success');
  status.textContent = 'Uw aanvraag wordt verzonden…';
  try {
    const response = await fetch(this.action, {
      method: 'POST',
      body: new FormData(this),
      headers: { Accept: 'application/json' }
    });
    const result = await response.json();
    if (!response.ok || !result.ok) {
      status.textContent = result.message || 'Verzenden is niet gelukt. Probeer het opnieuw of neem telefonisch contact op.';
      return;
    }
    this.reset();
    status.classList.add('form-status-success');
    status.textContent = 'Uw aanvraag is verzonden. We nemen zo spoedig mogelijk contact met u op.';
  } catch {
    status.textContent = 'Verzenden is niet gelukt. Probeer het opnieuw of neem telefonisch contact op.';
  } finally {
    button.disabled = false;
  }
});
// Geanimeerde cijfers, alleen zichtbaar en met respect voor reduced motion.
(()=>{const items=[...document.querySelectorAll('[data-count]')];if(!items.length)return;const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;const animate=(el)=>{if(el.dataset.done)return;el.dataset.done='1';const target=Number(el.dataset.count),suffix=el.dataset.suffix||'';if(reduced){el.textContent=target+suffix;return;}const start=performance.now(),duration=1300;const frame=(now)=>{const t=Math.min(1,(now-start)/duration),ease=1-Math.pow(1-t,3);el.textContent=Math.max(1,Math.round(target*ease))+suffix;if(t<1)requestAnimationFrame(frame);};el.textContent='1'+suffix;requestAnimationFrame(frame);};if(!('IntersectionObserver'in window)){items.forEach(animate);return;}const observer=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){animate(e.target);observer.unobserve(e.target);}})},{threshold:.25});items.forEach(e=>observer.observe(e));})();


/* Projectfoto's homepage: 5 seconden, alleen indien zichtbaar, respecteert reduced motion. */
(()=>{
 const hero=document.querySelector('.hero-slideshow');
 if(!hero)return;
 const slides=[...hero.querySelectorAll('.hero-slide')];
 if(slides.length<2||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 let current=0;
 const showNext=()=>{if(document.hidden)return;slides[current].classList.remove('is-active');current=(current+1)%slides.length;slides[current].classList.add('is-active')};
 window.setInterval(showNext,5000);
})();


/* LJ Studio: optionele verbeteringen zonder wijzigingen aan overige HTML-pagina's. */
(()=>{
  // Eén vaste contactbalk op mobiel; geen duplicatie op desktop.
  const bar=document.createElement('div');bar.className='mobile-contact-bar';bar.setAttribute('aria-label','Snel contact');
  bar.innerHTML='<a href="tel:+31612051430">Bel direct</a><a href="./contact">Offerte aanvragen</a>';
  document.body.append(bar);document.body.classList.add('has-mobile-contact');
  // Scroll-entree alleen op geschikte apparaten, met veilige fallback.
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!reduce&&'IntersectionObserver'in window){
    const candidates=[...document.querySelectorAll('.section .card, .section .service-card, .section .prose, .section .sidebar, .section .project-card')].filter(el=>!el.closest('.process-showcase'));
    if(candidates.length){document.documentElement.classList.add('js-motion');
      const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-visible');io.unobserve(e.target);}}),{threshold:.08,rootMargin:'0px 0px 60px 0px'});
      candidates.forEach(el=>{el.classList.add('motion-reveal');io.observe(el)});
    }
  }
  const root=document.querySelector('.process-showcase');if(!root)return;
  const data=[
    ['✉','Uw aanvraag',"Vertel ons wat er speelt. Foto's, locatie en eventuele rapporten helpen bij het bepalen van de volgende stap."],
    ['☑','Inventarisatie en voorbereiding','We bekijken welke onderzoeken, documenten, meldingen en veiligheidsmaatregelen nodig zijn.'],
    ['⚒','Zorgvuldige uitvoering','De werkzaamheden worden afgestemd op de situatie, de risicoklasse en de geldende eisen.'],
    ['✓','Controle en oplevering','Waar vereist vindt een onafhankelijke eindbeoordeling plaats. Daarna ontvangt u de relevante documenten.']
  ];
  const steps=[...root.querySelectorAll('[data-process-step]')],icon=root.querySelector('.process-art-icon'),title=root.querySelector('.process-heading'),copy=root.querySelector('.process-copy'),idx=root.querySelector('.process-index'),pause=root.querySelector('.process-pause');
  let current=0,paused=reduce||document.hidden,interval;
  const show=i=>{current=i;steps.forEach((s,n)=>{s.classList.toggle('is-current',n===i);if(n===i)s.setAttribute('aria-current','step');else s.removeAttribute('aria-current')});icon.textContent=data[i][0];title.textContent=data[i][1];copy.textContent=data[i][2];idx.textContent=String(i+1).padStart(2,'0');icon.style.animation='none';void icon.offsetWidth;icon.style.animation='';};
  const stop=()=>{if(interval){clearInterval(interval);interval=null}};
  const start=()=>{stop();if(paused||document.hidden)return;interval=setInterval(()=>show((current+1)%data.length),4400)};
  steps.forEach((button,i)=>button.addEventListener('click',()=>{show(i);start()}));
  pause.addEventListener('click',()=>{paused=!paused;pause.textContent=paused?'Start animatie':'Pauzeer animatie';pause.setAttribute('aria-pressed',String(paused));start()});
  if(paused){pause.textContent='Start animatie';pause.setAttribute('aria-pressed','true')}
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else start()});
  const observer=('IntersectionObserver'in window)?new IntersectionObserver(entries=>{if(entries[0].isIntersecting)start();else stop()},{threshold:0}):null;
  if(observer)observer.observe(root);else start();
})();

/* LJ Studio: consistente niet-emoji pijltjes in alle CTA-links. */
(() => {
  const svgNS = 'http://www.w3.org/2000/svg';
  const makeArrow = () => {
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '16');
    svg.setAttribute('height', '16');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.cssText = 'display:inline-block;vertical-align:-.15em;flex-shrink:0;margin-left:.3em';
    const path = document.createElementNS(svgNS, 'path');
    path.setAttribute('d', 'M7 17 17 7M8 7h9v9');
    svg.appendChild(path);
    return svg;
  };
  document.querySelectorAll('a, button').forEach(el => {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const matches = [];
    while (walker.nextNode()) {
      if (walker.currentNode.nodeValue.includes('↗')) matches.push(walker.currentNode);
    }
    matches.forEach(node => {
      const parts = node.nodeValue.split('↗');
      const fragment = document.createDocumentFragment();
      parts.forEach((part, i) => {
        if (i) fragment.appendChild(makeArrow());
        if (part) fragment.appendChild(document.createTextNode(part));
      });
      node.replaceWith(fragment);
    });
  });
})();


/* LJ Studio: vaste vector-iconen voor decoratieve symbolen, inclusief FiberCover. */
(() => {
  const ns = 'http://www.w3.org/2000/svg';
  const icon = (type) => {
    const svg = document.createElementNS(ns, 'svg');
    for (const [key,val] of Object.entries({viewBox:'0 0 24 24',width:'20',height:'20',fill:'none',stroke:'currentColor','stroke-width':'2','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true',focusable:'false'})) svg.setAttribute(key,val);
    svg.style.cssText='display:inline-block;width:1.1em;height:1.1em;vertical-align:-.13em;flex-shrink:0';
    const path=document.createElementNS(ns,'path');
    path.setAttribute('d',type==='arrow'?'M7 17 17 7M8 7h9v9':'M12 2l2.4 6.9L21 12l-6.6 3.1L12 22l-2.4-6.9L3 12l6.6-3.1L12 2z');
    svg.appendChild(path);return svg;
  };
  // Ook pijltjes buiten links, zoals decoratieve ronde iconen, worden SVG.
  document.querySelectorAll('.icon-bubble, .process-step-icon, .process-art-icon').forEach(el => {
    const symbol=el.textContent.trim();
    if(symbol==='↗'||symbol==='↗️'||symbol==='↗︎')el.replaceChildren(icon('arrow'));
    if(['✳','✳️','✳︎','★','⭐','🌟','✦'].includes(symbol))el.replaceChildren(icon('star'));
  });
  // Alleen resterende pijltjes in zichtbare tekst, zonder inhoud of links te wissen.
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  const targets=[];
  while(walker.nextNode()) {
    const node=walker.currentNode, parent=node.parentElement;
    if(!parent||parent.closest('script,style,svg,textarea,code,pre'))continue;
    if(/↗[\uFE0E\uFE0F]?/.test(node.nodeValue))targets.push(node);
  }
  targets.forEach(node=>{
    const pieces=node.nodeValue.split(/↗[\uFE0E\uFE0F]?/),frag=document.createDocumentFragment();
    pieces.forEach((part,i)=>{if(i)frag.appendChild(icon('arrow'));if(part)frag.appendChild(document.createTextNode(part))});
    node.replaceWith(frag);
  });
})();


/* Privacyvriendelijke cookievoorkeuren: geen analytische tracking zonder toestemming. */
(function(){
  const KEY='asbest_professionals_cookie_consent_v1';
  function read(){try{const x=JSON.parse(localStorage.getItem(KEY)||'null');return x&&typeof x.analytics==='boolean'?x:null;}catch(e){return null;}}
  const panel=document.createElement('section');
  panel.className='ap-cookie-panel';panel.setAttribute('aria-label','Cookievoorkeuren');
  panel.innerHTML='<div class="ap-cookie-inner"><div class="ap-cookie-copy"><strong>Uw privacy is belangrijk</strong><p>We gebruiken noodzakelijke opslag om uw keuze te onthouden. Analytische cookies zijn optioneel en staan standaard uit. Deze website gebruikt momenteel geen statistiekentool. <a href="./privacyverklaring">Lees de privacyverklaring</a>.</p><div class="ap-cookie-preferences" hidden><label><input type="checkbox" checked disabled> Noodzakelijk (altijd actief)</label><label><input type="checkbox" class="ap-cookie-analytics"> Analytische cookies (optioneel)</label></div></div><div class="ap-cookie-actions"><button type="button" class="ap-cookie-btn ap-cookie-accept">Alles accepteren</button><button type="button" class="ap-cookie-btn ap-cookie-reject">Weigeren</button><button type="button" class="ap-cookie-btn ap-cookie-settings">Voorkeuren aanpassen</button><button type="button" class="ap-cookie-btn ap-cookie-save" hidden>Keuze opslaan</button></div></div>';
  document.body.appendChild(panel);
  const pref=panel.querySelector('.ap-cookie-preferences'),analytics=panel.querySelector('.ap-cookie-analytics'),saveBtn=panel.querySelector('.ap-cookie-save'),settings=panel.querySelector('.ap-cookie-settings');
  function save(value){try{localStorage.setItem(KEY,JSON.stringify({necessary:true,analytics:value,updated:new Date().toISOString()}));}catch(e){}window.dispatchEvent(new CustomEvent('cookie-consent-changed',{detail:{analytics:value}}));panel.hidden=true;}
  function show(){const old=read();analytics.checked=old?old.analytics:false;pref.hidden=true;saveBtn.hidden=true;settings.hidden=false;panel.hidden=false;}
  panel.querySelector('.ap-cookie-accept').addEventListener('click',()=>save(true));
  panel.querySelector('.ap-cookie-reject').addEventListener('click',()=>save(false));
  settings.addEventListener('click',()=>{pref.hidden=false;saveBtn.hidden=false;settings.hidden=true;});
  saveBtn.addEventListener('click',()=>save(analytics.checked));
  const footer=document.querySelector('.footer-bottom');
  if(footer){const links=document.createElement('span');links.className='ap-cookie-footer-links';const privacy=document.createElement('a');privacy.href='./privacyverklaring';privacy.textContent='Privacyverklaring';const button=document.createElement('button');button.type='button';button.textContent='Cookievoorkeuren';button.className='ap-cookie-footer-button';button.addEventListener('click',show);links.append(privacy,button);footer.appendChild(links);}
  panel.hidden=!!read();
})();
