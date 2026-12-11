'use strict';
(() => {
  const loader = document.querySelector('[data-site-loader]');
  if (!loader) return;
  loader.hidden = false;
  document.body.classList.add('site-loading');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const started = performance.now();
  const duration = reduced ? 200 : 850;
  const fill = loader.querySelector('.site-loader-fill');
  const percent = loader.querySelector('.site-loader-percent');
  const release = () => {
    loader.hidden = true;
    document.body.classList.remove('site-loading');
  };
  const timer = setInterval(() => {
    const progress = Math.min(100, Math.round((performance.now() - started) / duration * 100));
    fill.style.width = `${progress}%`;
    percent.textContent = `${progress}%`;
    if (progress === 100) { clearInterval(timer); finish(); }
  }, 40);
  async function finish() {
    if (reduced) { release(); return; }
    const logo = loader.querySelector('.site-loader-logo');
    const target = document.querySelector('.site-overlay-1 .site-image-1, .sidebar .brand img, .auth-brand img');
    const from = logo.getBoundingClientRect();
    const to = target?.getBoundingClientRect();
    loader.classList.add('is-finishing');
    try {
      await loader.querySelector('.site-loader-brand').animate([{opacity:1},{opacity:0}], {duration:180,fill:'forwards'}).finished;
      const animations = [loader.animate([{background:getComputedStyle(loader).background},{background:'transparent'}], {duration:450,fill:'forwards'}).finished];
      if (to?.width && to?.height && to.right > 0 && to.bottom > 0) {
        target.style.visibility = 'hidden';
        animations.push(logo.animate([
          {transform:'translate(0,0) scale(1)'},
          {transform:`translate(${to.left + to.width/2 - from.left - from.width/2}px, ${to.top + to.height/2 - from.top - from.height/2}px) scale(${to.width/from.width}, ${to.height/from.height})`}
        ], {duration:450,easing:'cubic-bezier(.22,1,.36,1)',fill:'forwards'}).finished);
      } else {
        animations.push(logo.animate([{opacity:1},{opacity:0}], {duration:450,fill:'forwards'}).finished);
      }
      await Promise.all(animations);
    } finally {
      if (target) target.style.visibility = '';
      release();
    }
  }
})();
