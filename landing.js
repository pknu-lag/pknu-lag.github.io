(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const sky = document.querySelector('.sky');
  const currents = sky.querySelector('.currents');
  const play = document.querySelector('#play');
  // Decorative streamlines. No weather or orbit data are encoded here.
  for (let i = 0; i < 44; i++) {
    const t = i / 43;
    const line = document.createElementNS(currents.namespaceURI, 'path');
    line.setAttribute('d', [
      'M -10', 450 + 210*t,
      'C 420', 790 - 120*t, '510', 90 + 610*t, '886', 180 + 310*t,
      'S 1260', 360 - 380*t, '1460', 50 + 335*t
    ].join(' '));
    line.style.opacity = .1 + .22 * Math.sin(t*Math.PI);
    currents.append(line);
    if (i % 3 === 1) {
      const streak = line.cloneNode();
      streak.setAttribute('class','streak');
      streak.setAttribute('pathLength','1000');
      streak.style.animationDuration = (19 + i%9) + 's';
      streak.style.animationDelay = -(i*7.39) + 's';
      currents.append(streak);
    }
  }
  let visible = false;
  function updateMotion() {
    sky.classList.toggle('running', visible && play.dataset.playing === 'true' && !motion.matches);
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updateMotion();
  }).observe(sky);
  new MutationObserver(updateMotion).observe(play,{attributes:true,attributeFilter:['data-playing']});
  motion.addEventListener('change',updateMotion);
  sky.addEventListener('pointermove',event=>{
    if (motion.matches || event.pointerType !== 'mouse' || !sky.classList.contains('running')) return;
    const rect = sky.getBoundingClientRect();
    const drift = Math.round(38*((event.clientY-rect.top)/rect.height-.5));
    sky.style.setProperty('--drift',drift+'px');
  });
  sky.addEventListener('pointerleave',()=>sky.style.removeProperty('--drift'));

  const topics = [...document.querySelectorAll('.atlas-topic button')];
  function activate(selected) {
    topics.forEach(button => {
      const active = button === selected;
      button.setAttribute('aria-expanded',String(active));
      button.setAttribute('aria-disabled',String(active));
      for (const id of button.getAttribute('aria-controls').split(' ')) {
        document.getElementById(id).inert = !active;
      }
    });
  }
  topics.forEach((button,index) => {
    button.addEventListener('click',()=>activate(button));
    button.addEventListener('keydown',e=>{
      if (!['ArrowDown','ArrowUp'].includes(e.key)) return;
      e.preventDefault();
      const next = topics[(index + (e.key==='ArrowDown' ? 1 : -1) + topics.length) % topics.length];
      activate(next);
      next.focus();
    });
  });
  activate(topics[0]);

  const strip = document.querySelector('.filmstrip');
  const [prev,next] = document.querySelectorAll('.album-controls button');
  const indicator = document.querySelector('.album-controls span');
  function reflectPosition() {
    const max = strip.scrollWidth - strip.clientWidth;
    prev.disabled = strip.scrollLeft <= 1;
    next.disabled = strip.scrollLeft >= max - 1;
    indicator.style.width = strip.clientWidth / strip.scrollWidth * 100 + '%';
    indicator.style.transform = 'translateX(' + strip.scrollLeft / strip.clientWidth * 100 + '%)';
  }
  function move(direction) {
    const step = strip.children[1].offsetLeft - strip.children[0].offsetLeft;
    strip.scrollBy({left:direction*step,behavior:motion.matches?'instant':'smooth'});
  }
  prev.onclick = ()=>move(-1);
  next.onclick = ()=>move(1);
  strip.addEventListener('scroll',reflectPosition,{passive:true});
  new ResizeObserver(reflectPosition).observe(strip);
  reflectPosition();

  const enter = new IntersectionObserver(entries=>{
    for(const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('arrived');
      enter.unobserve(entry.target);
    }
  },{rootMargin:'0px 0px -5% 0px'});
  document.querySelectorAll('.atlas-layout,.study-list article,.filmstrip').forEach(el=>enter.observe(el));
})();
