/* Trail Trust Travel: interaction layer. Plain script, no library. */
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const still = matchMedia('(prefers-reduced-motion:reduce)');
const EMAIL = 'rajyesnt1@gmail.com';
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const icons = (a, b) => `<span class="xf">${svg(a)}${svg(b)}</span>`;
const I = {
  chat: 'M4 5h16v11H10l-5 4v-4H4z', close: 'M6 6l12 12M18 6L6 18',
  copy: 'M9 9h11v11H9zM15 9V4H4v11h5', check: 'M4.5 12.5l5 5 10-11', menu: 'M4 8h16M4 16h16'
};

/* keyboard users get instant responses, pointers get motion */
addEventListener('keydown', () => { root.dataset.key = '' }, true);
addEventListener('pointerdown', () => { delete root.dataset.key }, true);

/* past an edge, movement gets heavier and heavier but never quite stops */
const rubber = (over, limit) => (1 - 1 / (over * .55 / limit + 1)) * limit;

/* pulse once, only when something has really happened */
const pulse = el => still.matches || el.animate(
  [{ scale: 1, boxShadow: '0 0 0 0 rgb(184 48 28/.7)' }, { scale: 1.07, offset: .35 }, { scale: 1, boxShadow: '0 0 0 14px rgb(184 48 28/0)' }],
  { duration: 420, easing: 'ease-out' });

/* menu icon */
const head = $('.site-header'), menu = $('.menu-button');
if (menu) {
  menu.insertAdjacentHTML('beforeend', icons(I.menu, I.close));
  const watchMenu = new MutationObserver(() => menu.classList.toggle('is-on', head.classList.contains('is-open')));
  watchMenu.observe(head, { attributes: true, attributeFilter: ['class'] });
}

/* copy the email address */
const copyButton = () => {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'copy';
  b.innerHTML = icons(I.copy, I.check) + '<span>Copy email</span><span class="vh" role="status"></span>';
  const [, word, say] = b.children;
  let timer;
  b.setAttribute('aria-label', 'Copy email address');
  b.addEventListener('click', async () => {
    let ok = false;
    try { await navigator.clipboard.writeText(EMAIL); ok = true } catch {
      const t = document.createElement('textarea');
      t.value = EMAIL; t.style.cssText = 'position:fixed;opacity:0';
      b.after(t); t.select();
      try { ok = document.execCommand('copy') } catch {}
      t.remove(); b.focus({ preventScroll: true });
    }
    clearTimeout(timer);
    b.classList.toggle('is-on', ok);
    word.textContent = ok ? 'Copied' : 'Copy email';
    say.textContent = ok ? 'Email address copied' : 'Could not copy. Select the address to copy it.';
    if (ok) pulse(b);
    timer = setTimeout(() => { b.classList.remove('is-on'); word.textContent = 'Copy email'; say.textContent = '' }, 1800);
  });
  return b;
};
const mail = $('.contact__details a[href^="mailto:"]');
if (mail) { const row = mail.parentElement; row.classList.add('copy-row'); row.append(copyButton()) }

/* the Ask button that opens into a panel */
const form = $('#enquiry');
if (!$('.contact__details')) {
  const trek = form && $('.trek-hero__title')?.textContent.trim();
  const wrap = document.createElement('div'), dim = document.createElement('div');
  dim.className = 'ask-dim'; wrap.className = 'ask-wrap';
  wrap.innerHTML = `<div class="ask" id="ask" aria-labelledby="ask-t">
    <div class="ask__body" inert tabindex="-1">
      <div class="ask__grab"><p class="ask__title" id="ask-t"></p>
      <p class="ask__text">Someone in our Lakeside office reads every enquiry, 8 am to 7 pm Nepal time.</p></div>
      <a class="ask__opt" href="${form ? '#enquiry' : '/contact'}"><span>Fill in the enquiry form</span>${svg('M5 12h14M13 6l6 6-6 6').replace('<svg', '<svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"')}</a>
      <div class="copy-row ask__mail"><a href="mailto:${EMAIL}">${EMAIL}</a></div>
      <div class="ask__foot"></div>
    </div>
    <button class="ask__btn" type="button" aria-expanded="false" aria-controls="ask">${icons(I.chat, I.close)}<span class="ask__word"><span>Ask a question</span><span aria-hidden="true">Close</span></span></button>
  </div>`;
  document.body.append(dim, wrap);
  const ask = $('.ask', wrap), body = $('.ask__body', wrap), btn = $('.ask__btn', wrap), grab = $('.ask__grab', wrap), words = $$('.ask__word>*', wrap);
  $('.ask__title', wrap).textContent = trek ? 'Ask us about ' + trek : 'Ask us about a trek';
  $('.ask__mail', wrap).append(copyButton());
  const fit = () => { ask.style.setProperty('--w', btn.offsetWidth + 'px'); ask.style.setProperty('--shift', words[0].offsetWidth - words[1].offsetWidth + 'px') };
  fit(); document.fonts?.ready.then(fit);
  const rest = $$('body > :is(.skip-link,header,main,footer)');
  let open = false;
  const set = (on, back = true) => {
    if (on === open) return;
    open = on;
    ask.classList.toggle('is-open', on); btn.classList.toggle('is-on', on); dim.classList.toggle('is-open', on);
    btn.setAttribute('aria-expanded', on);
    words[0].toggleAttribute('aria-hidden', on); words[1].toggleAttribute('aria-hidden', !on);
    body.inert = !on; rest.forEach(e => e.inert = on);
    ask.style.transform = '';
    if (on) { ask.setAttribute('role', 'dialog'); ask.setAttribute('aria-modal', 'true'); ('key' in root.dataset ? $('.ask__opt', wrap) : body).focus({ preventScroll: true }) }
    else { ask.removeAttribute('role'); ask.removeAttribute('aria-modal'); if (back) btn.focus({ preventScroll: true }) }
  };
  btn.addEventListener('click', () => set(!open));
  dim.addEventListener('click', () => set(false));
  addEventListener('keydown', e => { if (e.key === 'Escape') set(false) });
  $('.ask__opt', wrap).addEventListener('click', () => {
    if (!form) return;
    set(false, false);
    setTimeout(() => $('input[name=name]', form)?.focus({ preventScroll: true }), 60);
  });
  /* drag down to put it away, drag up and it pulls back */
  let from = null, last = 0, lastT = 0, speed = 0;
  grab.addEventListener('pointerdown', e => { from = last = e.clientY; lastT = e.timeStamp; speed = 0; grab.setPointerCapture(e.pointerId); ask.classList.add('is-drag') });
  grab.addEventListener('pointermove', e => {
    if (from === null) return;
    const y = e.clientY - from;
    speed = (e.clientY - last) / Math.max(1, e.timeStamp - lastT); last = e.clientY; lastT = e.timeStamp;
    ask.style.transform = `translateY(${y < 0 ? -rubber(-y, 60) : y}px)`;
  });
  const drop = () => {
    if (from === null) return;
    const y = last - from; from = null;
    ask.classList.remove('is-drag'); ask.offsetWidth;
    ask.style.transform = '';
    if (y > 90 || (y > 12 && speed > .5)) set(false);
  };
  grab.addEventListener('pointerup', drop); grab.addEventListener('pointercancel', drop);
  /* out of the way once the form itself is on screen */
  if (form) { const watchForm = new IntersectionObserver(([x]) => { if (!open) wrap.classList.toggle('is-away', x.isIntersecting) }, { rootMargin: '0px 0px -25% 0px' }); watchForm.observe(form) }
}

/* trek list: one question, instant answer */
const track = $('.seg__track');
if (track) {
  const f = track.closest('form'), radios = $$('input', track), thumb = $('.seg__thumb', track), count = $('#filter-count'), list = $('.trek-index');
  const rows = $$('.trek-row', list).map(el => ({ el, region: $('.trek-row__meta span', el).textContent.trim(), grade: $('.grade', el).title.match(/\d/)[0], days: +$('.trek-row__days .mono', el).textContent }));
  const none = document.createElement('div');
  none.className = 'none'; none.hidden = true;
  none.innerHTML = '<p>No trek matches all of that.</p><button class="button" type="button"><span class="button__label">Show all ten treks</span></button>';
  list.after(none);
  const span = { '': [0, 99], short: [0, 5], mid: [6, 9], long: [10, 99] };
  const show = () => {
    const d = radios.find(r => r.checked).value, region = f.region.value, grade = f.grade.value;
    track.style.setProperty('--i', radios.findIndex(r => r.checked));
    let n = 0;
    for (const r of rows) { const ok = r.days >= span[d][0] && r.days <= span[d][1] && (!region || r.region === region) && (!grade || r.grade === grade); r.el.hidden = !ok; n += ok }
    count.textContent = `${n} of ${rows.length} treks`;
    none.hidden = n > 0;
  };
  f.addEventListener('change', show);
  $('button', none).addEventListener('click', () => { f.reset(); show(); radios[0].focus({ preventScroll: true }) });
  show();
  let g = null, dragged = false;
  track.addEventListener('pointerdown', e => {
    const t = thumb.getBoundingClientRect();
    dragged = false;
    if (e.clientX >= t.left && e.clientX <= t.right) g = { x: e.clientX, w: t.width, at: radios.findIndex(r => r.checked) * t.width, pos: 0, id: e.pointerId };
  });
  track.addEventListener('pointermove', e => {
    if (!g) return;
    const dx = e.clientX - g.x;
    if (!dragged && Math.abs(dx) < 6) return;
    if (!dragged) { dragged = true; track.setPointerCapture(g.id); track.classList.add('is-drag') }
    const max = g.w * (radios.length - 1), p = g.at + dx;
    g.pos = p;
    thumb.style.transform = `translateX(${p < 0 ? -rubber(-p, 16) : p > max ? max + rubber(p - max, 16) : p}px)`;
  });
  const drop = () => {
    if (g && dragged) {
      const i = Math.max(0, Math.min(radios.length - 1, Math.round(g.pos / g.w)));
      track.classList.remove('is-drag'); thumb.offsetWidth; thumb.style.transform = '';
      radios[i].checked = true; radios[i].dispatchEvent(new Event('change', { bubbles: true }));
    }
    g = null;
  };
  track.addEventListener('pointerup', drop); track.addEventListener('pointercancel', drop);
  track.addEventListener('click', e => { if (dragged) { e.preventDefault(); dragged = false } }, true);
}

/* reveal headings and photos from behind a mask, the first time a page is opened in a visit */
let seen = [];
try { seen = JSON.parse(sessionStorage.getItem('tt-seen')) || [] } catch {}
const here = location.pathname;
if (!still.matches && !seen.includes(here)) {
  const wipe = (el, from, ms) => el.animate([{ clipPath: from, translate: '0 .6rem' }, { clipPath: 'inset(0)', translate: '0 0' }], { duration: ms, easing: 'cubic-bezier(.16,1,.3,1)' });
  const reveal = new IntersectionObserver(all => {
    for (const x of all) if (x.isIntersecting) {
      const el = x.target; reveal.unobserve(el);
      if (el.matches('.trek-photo__frame')) { wipe(el, 'inset(0 0 100% 0)', 700); el.firstElementChild?.animate([{ scale: 1.12 }, { scale: 1 }], { duration: 900, easing: 'cubic-bezier(.16,1,.3,1)' }) }
      else wipe(el, 'inset(0 0 100% 0)', 480);
    }
  });
  requestAnimationFrame(() => $$('main h2.display, .statement__text, .trek-photo__frame').forEach(el => { if (el.getBoundingClientRect().top > innerHeight) reveal.observe(el) }));
  try { sessionStorage.setItem('tt-seen', JSON.stringify([...seen, here])) } catch {}
}

/* fetch the next page as soon as someone points at it */
const fetched = new Set([here]);
const warm = e => {
  const a = e.target.closest?.('a[href]'), h = a?.getAttribute('href').split('#')[0];
  if (!h || !/^\/[\w/-]*$/.test(h) || fetched.has(h)) return;
  fetched.add(h);
  document.head.append(Object.assign(document.createElement('link'), { rel: 'prefetch', href: h }));
};
for (const t of ['pointerover', 'touchstart', 'focusin']) document.addEventListener(t, warm, { passive: true });
}
