(() => {
  const en = document.documentElement.lang === 'en';
  const pages = Array.from(document.querySelectorAll('main > section'));
  const $ = selector => document.querySelector(selector);
  const jump = $('#jump'), count = $('#count'), lang = $('[data-lang]');
  const dialog = $('dialog'), photo = $('.photo'), close = $('#close'), zoom = $('#zoom');
  const scenes = ['top', 'chain', 'amps', 'console', 'presets', 'download'];
  const query = new URLSearchParams(location.search);
  const key='stage';
  const destination=scenes.includes(query.get(key)) ? query.get(key) : 'top';
  for (const a of document.querySelectorAll('[data-back]')) {
    if(en) a.search='?lang=en';
    if (query.has(key)) a.hash=destination;
  }
  // Keep the return scene when switching language or moving between guides.
  for (const link of document.querySelectorAll('[data-lang], [data-guide]')) {
    link.search = query.has(key) ? '?' + key + '=' + destination : '';
  }
  $('.paging').hidden = false;
  let current = -1;
  function update(index) {
    if (index === current) return;
    current = jump.selectedIndex = index;
    count.textContent = String(index + 1).padStart(2, '0') + ' / ' + String(pages.length).padStart(2, '0');
    lang.hash = pages[index].id;
    for (const [el, next] of [[$('#prev'), index - 1], [$('#next'), index + 1]]) {
      el.setAttribute('aria-disabled', String(!pages[next]));
      if (pages[next]) el.href = '#' + pages[next].id;
      else el.removeAttribute('href');
    }
  }
  function track() {
    const edge = Math.min(240, innerHeight * 0.33);
    let idx = 0;
    for (const [i, page] of pages.entries()) {
      if (page.getBoundingClientRect().top > edge) break;
      idx = i;
    }
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) idx = pages.length - 1;
    update(idx);
  }
  function go(id) {
    if (location.hash !== '#' + id) location.hash = id;
    else document.getElementById(id).scrollIntoView();
  }
  function anchor() {
    const i = pages.findIndex(p => '#' + p.id === location.hash);
    if (i >= 0) update(i);
    else track();
  }
  jump.addEventListener('change', () => go(jump.value));
  addEventListener('hashchange', anchor);
  addEventListener('scroll', track, {passive:true});
  addEventListener('resize', track);
  addEventListener('pageshow', () => requestAnimationFrame(track));
  addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || dialog.open || e.target.matches('select, input, textarea')) return;
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (step && pages[current + step]) {
      e.preventDefault();
      go(pages[current + step].id);
    }
  });
  anchor();

  let frame;
  function magnify(full) {
    photo.classList.toggle('full', full);
    zoom.textContent = full ? (en ? 'Fit' : '맞춤') : (en ? 'Zoom' : '확대');
    photo.scrollTo(full?(photo.scrollWidth-photo.clientWidth)/2:0,0);
  }
  for (const button of document.querySelectorAll('.frame')) {
    button.addEventListener('click', () => {
      frame = button;
      const img = frame.querySelector('img'), display = $('.photo img');
      display.src = img.src;
      display.alt = $('#caption').textContent = img.alt;
      dialog.showModal();
      magnify(false);
    });
  }
  zoom.addEventListener('click', () => magnify(!photo.classList.contains('full')));
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => frame?.focus({preventScroll:true}));
})();
