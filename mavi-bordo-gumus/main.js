(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => 1 - Math.pow(1 - t, 3);
  const inOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  /* silver chrome: wrap only the white words of a heading, so the silver never sits behind the red ones */
  $$('.brand>span,.foot-brand>span,.display,.h2,.letter-h,.last-head h3,.role h3,.way-h h3,.day-n,.who,.salute,.sign b,.con-big,.con-link,.past-row .nm').forEach(el =>
    [...el.childNodes].forEach(n => {
      if (n.nodeType !== 3 || !n.data.trim()) return;
      const s = document.createElement('span');
      s.className = 'wh'; n.replaceWith(s); s.append(n);
    }));

  /* nav */
  const nav = $('#nav');
  const navTick = () => nav.classList.toggle('solid', scrollY > 40);

  /* statement words */
  const words = $('[data-words]');
  const hl = new Set(['Marmara', 'University', 'delegates,', 'hold', 'a', 'room.', "MarmaraMUN'27"]);
  if (words) {
    const parts = words.textContent.trim().split(/\s+/);
    words.innerHTML = parts.map(w => `<span${hl.has(w) ? ' class="hl"' : ''}>${w}</span>`).join(' ');
  }
  const wordSpans = words ? $$('span', words) : [];

  /* committees: cards, chips and the committee panel (data in committees.js) */
  const DATA = window.MMUN_COMMITTEES || {};
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const icon = (n, c = 'ic') => `<svg class="${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  // a committee's logo: its own, or the family it belongs to (UN bodies, NATO, UNESCO)
  const logoOf = c => c.logo || (/NATO/.test(c.n) ? 'assets/img/com/nato.png' : /UNESCO/.test(c.n) ? 'assets/img/com/unesco.png'
    : /^(UN|H-UNSC|SPECPOL|SOCHUM|DISEC|ECOFIN|ECOSOC|ONU)/.test(c.n) ? 'assets/img/com/un.png' : '');
  $$('[data-coms]').forEach(box => {
    const key = box.dataset.coms, set = DATA[key];
    if (!set) return;
    box.innerHTML = set.items.map((c, i) => box.classList.contains('com-cards')
      ? `<button type="button" class="com-card" data-com="${key}:${i}" style="--i:${i}">
           <span class="cc-logo">${logoOf(c) ? `<img src="${logoOf(c)}" alt="" loading="lazy">` : icon('gavel')}</span>
           <span class="cc-n">${esc(c.n)}</span>
           <span class="cc-ag">${esc(c.ag)}</span>
           <span class="cc-go">${c.guide ? 'Study guide' : 'Agenda and board'}</span>
         </button>`
      : `<button type="button" class="chip" data-com="${key}:${i}" style="--i:${i}">${esc(c.n)}</button>`).join('');
  });

  // Past Conferences: the same plain list for every edition
  $$('[data-past-coms]').forEach(box => {
    const key = box.dataset.pastComs, set = DATA[key];
    if (set) box.innerHTML = set.items.map((c, i) => `<button type="button" data-com="${key}:${i}" data-brief>${esc(c.n)}</button>`).join('');
  });

  const dlg = $('#com-dlg'), dlgIn = dlg && $('[data-dlg]', dlg);
  // brief: a past edition's committee, its agenda item and board only
  const openCom = (ref, brief) => {
    const [key, i] = ref.split(':'), set = DATA[key], c = set && set.items[+i];
    if (!c || !dlg) return;
    const logo = logoOf(c);
    dlgIn.innerHTML = `
      <div class="dlg-head">
        <span class="dlg-logo">${logo ? `<img src="${logo}" alt="">` : icon(c.icon || 'gavel')}</span>
        <div>
          <p class="eyebrow">${esc(set.title)}</p>
          <h3 id="dlg-n"><span class="wh">${esc(c.n)}</span></h3>
          ${c.full ? `<p class="dlg-full">${esc(c.full)}</p>` : ''}
        </div>
      </div>
      <div class="dlg-ag">
        <p class="dlg-k">${c.open ? 'Open agenda' : 'Agenda item'}</p>
        <p class="${c.ag ? 'dlg-agt' : 'dlg-soon'}">${esc(c.ag || 'To be announced')}</p>
      </div>
      ${c.about && !brief ? `<div class="dlg-about">${c.about.map(p => `<p>${esc(p)}</p>`).join('')}</div>` : ''}
      ${c.board ? `<div class="dlg-board"><p class="dlg-k">Board members</p><ul>${c.board.map(b => `<li>${esc(b)}</li>`).join('')}</ul></div>` : ''}
      ${c.board || !(brief || (c.chairs && c.chairs.length)) ? '' : `<div class="dlg-chairs">
        <p class="dlg-k">${c.chairs && c.chairs.length === 1 ? 'Chair' : 'Chairs'}</p>
        ${!(c.chairs && c.chairs.length) ? `<p class="dlg-soon">Coming soon</p>` : `<ul>${c.chairs.map(n => `<li><span class="chair-av" aria-hidden="true">${esc(n.split(' ').map(w => w[0]).join('').slice(0, 2))}</span><span>${esc(n)}</span></li>`).join('')}</ul>`}
      </div>`}
      ${brief ? `<div class="dlg-res">
        <p class="dlg-k">Resolution Paper</p>
        ${c.resolution ? `<a class="btn" href="${esc(c.resolution)}" target="_blank" rel="noopener">Read the resolution</a>` : '<p class="dlg-soon">Coming soon</p>'}
      </div>` : ''}
      ${c.guide && !brief ? `<div class="dlg-act">
        <a class="btn" href="${c.guide}" target="_blank" rel="noopener"><span class="wh">Study Guide</span></a>
        <a class="btn btn-ghost btn-silver" href="${c.rop}" target="_blank" rel="noopener"><span class="wine-t">Rules of Procedure</span></a>
      </div>` : ''}`;
    dlg.showModal();
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-com]');
    if (b) { openCom(b.dataset.com, 'brief' in b.dataset); return; }
    if (dlg && (e.target === dlg || e.target.closest('[data-close]'))) dlg.close();
  });

  /* Past Conferences: a row opens into its edition's box, one at a time */
  $$('[data-past] .past-row').forEach(btn => btn.addEventListener('click', () => {
    const li = btn.parentElement, open = !li.classList.contains('open');
    $$('[data-past] .past-item.open').forEach(o => { if (o !== li) { o.classList.remove('open'); $('.past-row', o).setAttribute('aria-expanded', 'false'); } });
    li.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open));
    // the box above may close as this one opens: once both have settled, bring this row under the header
    if (open) setTimeout(() => {
      const top = li.getBoundingClientRect().top, navH = nav ? nav.offsetHeight : 0;
      if (top < navH || top > innerHeight * .6) {
        const y = top + scrollY - navH - 16;
        window.__lenis ? window.__lenis.scrollTo(y) : scrollTo({ top: y, behavior: 'smooth' });
      }
    }, 640);
  }));

  /* cards light up under the pointer */
  document.addEventListener('pointermove', e => {
    const c = e.target.closest && e.target.closest('.com-card');
    if (!c) return;
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', `${e.clientX - r.left}px`);
    c.style.setProperty('--my', `${e.clientY - r.top}px`);
  }, { passive: true });

  /* committees marquee */
  const mqb = $('[data-mq-toggle]');
  if (mqb) mqb.addEventListener('click', () => {
    const on = mqb.parentElement.classList.toggle('paused');
    mqb.setAttribute('aria-pressed', on);
    mqb.setAttribute('aria-label', on ? 'Play the committee ticker' : 'Pause the committee ticker');
  });
  const mq = $('[data-marquee]');
  if (mq) {
    const names = [...new Set(Object.values(DATA).flatMap(s => s.items.map(c => c.n)))];
    const run = names.map(n => `<span>${esc(n)}</span>${icon('globe', 'ic mq-dot')}`).join('');
    mq.innerHTML = `<div class="mq-run">${run}</div><div class="mq-run">${run}</div>`;
  }

  /* countdown to the first day of the conference */
  const cd = $('[data-countdown]');
  if (cd) {
    const end = new Date(cd.dataset.countdown).getTime(), out = {};
    $$('[data-cd]', cd).forEach(s => out[s.dataset.cd] = s);
    const pad = (v, n = 2) => String(v).padStart(n, '0');
    const tickCd = () => {
      let s = Math.max(0, Math.floor((end - Date.now()) / 1000));
      out.d.textContent = pad(Math.floor(s / 86400), 2); s %= 86400;
      out.h.textContent = pad(Math.floor(s / 3600)); s %= 3600;
      out.m.textContent = pad(Math.floor(s / 60)); out.s.textContent = pad(s % 60);
    };
    tickCd(); setInterval(tickCd, 1000);
  }

  /* apply page */
  const form = $('[data-apply-form]');
  if (form) {
    const roleSel = $('#f-role', form);
    $$('[data-role]').forEach(a => a.addEventListener('click', () => {
      const opt = $(`option[data-key="${a.dataset.role}"]`, roleSel);
      if (opt) { roleSel.value = opt.value; roleSel.dispatchEvent(new Event('change')); }
      setTimeout(() => roleSel.focus({ preventScroll: true }), 600);
    }));
    const msg = el => {
      if (el.validity.valueMissing) return el.type === 'checkbox' ? 'Please confirm to send your application.' : 'Please fill in this field.';
      if (el.validity.typeMismatch) return 'Please enter a valid e-mail address.';
      if (el.validity.rangeUnderflow || el.validity.rangeOverflow) return 'Please enter a number between 0 and 99.';
      return '';
    };
    const check = el => {
      const box = el.closest('[data-field]'), err = box && $('.f-err', box), m = msg(el);
      if (err) err.textContent = m;
      if (box) box.classList.toggle('bad', !!m);
      el.setAttribute('aria-invalid', m ? 'true' : 'false');
      return !m;
    };
    const ctrls = $$('input:not([type=hidden]):not([name=company]), select, textarea', form);
    ctrls.forEach(el => {
      el.addEventListener('blur', () => { if (el.closest('.bad') || el.value) check(el); });
      el.addEventListener('change', () => { if (el.closest('.bad')) check(el); });
      // clear an error while typing, not on blur: otherwise the send button moves away under the click
      el.addEventListener('input', () => { if (el.closest('.bad')) check(el); });
    });
    form.addEventListener('submit', e => {
      const bad = ctrls.filter(el => !check(el));
      if (bad.length) { e.preventDefault(); bad[0].focus(); $('[data-form-status]', form).textContent = `Please check the ${bad.length === 1 ? 'highlighted field' : bad.length + ' highlighted fields'}.`; }
    });
    const want = new URLSearchParams(location.search).get('for');
    const pre = want && [...roleSel.options].find(o => o.dataset.key === want);
    if (pre) roleSel.value = pre.value;
    // preview only: a form marked data-demo never sends or stores anything
    if ('demo' in form.dataset) {
      const done = $('[data-form-done]'), status = $('[data-form-status]', form);
      form.addEventListener('submit', e => {
        if (e.defaultPrevented) return;
        e.preventDefault(); status.textContent = ''; form.hidden = true; done.hidden = false; done.focus({ preventScroll: true });
        const y = Math.max(0, done.getBoundingClientRect().top + scrollY - 190);
        window.__lenis ? window.__lenis.scrollTo(y, { immediate: true }) : scrollTo(0, y);
      });
      $('[data-form-again]').addEventListener('click', () => {
        form.reset(); if (pre) roleSel.value = pre.value;
        done.hidden = true; form.hidden = false; $('#f-name', form).focus();
      });
    }
    // Netlify sends the visitor back here with ?sent=1 only after it has stored the application
    if (new URLSearchParams(location.search).get('sent') === '1') {
      form.hidden = true;
      $('[data-form-done]').hidden = false;
    }
  }

  /* phone menu */
  const mb = $('[data-menu]'), navEl = $('#nav');
  if (mb && navEl) {
    const setMenu = open => {
      navEl.classList.toggle('menu-open', open); mb.setAttribute('aria-expanded', open);
      document.documentElement.style.overflow = open ? 'hidden' : '';
      if (window.__lenis) open ? window.__lenis.stop() : window.__lenis.start();
    };
    mb.addEventListener('click', () => setMenu(mb.getAttribute('aria-expanded') !== 'true'));
    addEventListener('keydown', e => { if (e.key === 'Escape' && navEl.classList.contains('menu-open')) { setMenu(false); mb.focus(); } });
    $$('#nav-links a').forEach(a => a.addEventListener('click', () => setMenu(false)));
    matchMedia('(min-width: 769px)').addEventListener('change', e => { if (e.matches) setMenu(false); });
  }

  /* committees page: big cards + level filter */
  $$('[data-com-grid]').forEach(grid => {
    const key = grid.dataset.comGrid, set = DATA[key];
    if (!set) return;
    const ORDER = { Beginner: 0, Intermediate: 1, Advanced: 2, Special: 3 };
    const list = set.items.map((c, i) => [c, i]).sort((a, b) => (ORDER[a[0].level] ?? 9) - (ORDER[b[0].level] ?? 9) || a[1] - b[1]);
    grid.innerHTML = list.map(([c, i], k) => `
      <article class="cg" data-lv="${c.level || ''}" style="--i:${k}">
        <button type="button" class="cg-main" data-com="${key}:${i}">
          <span class="cg-logo">${logoOf(c) ? `<img src="${logoOf(c)}" alt="" loading="lazy">` : icon(c.icon || 'gavel')}</span>
          <span class="cg-lv">${esc(c.level || '')}</span>
          <span class="cg-n"><span class="wh">${esc(c.n)}</span></span>
          <span class="cg-full">${esc(c.full || '')}</span>
          <span class="cg-ag"><b>${c.open ? 'Open agenda' : 'Agenda item'}</b>${c.ag ? esc(c.ag) : '<i>To be announced</i>'}</span>
          ${c.chairs && c.chairs.length ? `<span class="cg-chairs"><b>${c.chairs.length > 1 ? 'Chairs' : 'Chair'}</b>${c.chairs.map(esc).join('<br>')}</span>` : ''}
        </button>
        <div class="cg-act">
          ${c.guide ? `<a href="${c.guide}" target="_blank" rel="noopener">Study Guide</a>` : ''}
          <button type="button" data-com="${key}:${i}">Details</button>
        </div>
      </article>`).join('');
  });
  $$('[data-filters]').forEach(f => f.addEventListener('click', e => {
    const b = e.target.closest('[data-level]'); if (!b) return;
    $$('[data-level]', f).forEach(x => { const on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on); });
    $$('.cg').forEach(c => {
      const hide = b.dataset.level !== 'all' && c.dataset.lv !== b.dataset.level;
      c.hidden = hide;
    });
  }));

  /* copy the e-mail address */
  $$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); } catch (_) { return; }
    const sp = $('span', b), was = sp.textContent; sp.textContent = 'Copied';
    b.classList.add('is-done'); setTimeout(() => { sp.textContent = was; b.classList.remove('is-done'); }, 1800);
  }));

  /* home page photos: a click opens the photo large, with previous / next */
  $$('[data-gallery]').forEach(gal => {
    const items = $$('button', gal), lb = $('#lb');
    if (!lb) return;
    const img = $('[data-lb-img]', lb), num = $('[data-lb-n]', lb);
    let at = 0, sx = null;
    const show = (k, swap) => {
      at = (k + items.length) % items.length;
      const t = $('img', items[at]);
      img.src = t.src; img.alt = t.alt;
      num.textContent = `${at + 1} / ${items.length}`;
      if (swap) { img.classList.remove('swap'); void img.offsetWidth; img.classList.add('swap'); }
    };
    items.forEach((b, k) => b.addEventListener('click', () => { show(k); lb.showModal(); window.__lenis && window.__lenis.stop(); }));
    lb.addEventListener('close', () => { window.__lenis && window.__lenis.start(); items[at].focus({ preventScroll: true }); });
    lb.addEventListener('click', e => {
      const step = e.target.closest('[data-lb-step]');
      if (step) show(at + +step.dataset.lbStep, 1);
      else if (e.target === lb || e.target.closest('[data-lb-close]')) lb.close();
    });
    lb.addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(at + 1, 1); if (e.key === 'ArrowLeft') show(at - 1, 1); });
    img.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    img.addEventListener('touchend', e => {
      if (sx === null) return;
      const dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 50) show(at + (dx < 0 ? 1 : -1), 1);
    });
  });

  /* photo carousel with previous / next */
  $$('[data-carousel]').forEach(car => {
    const strip = $('[data-strip]', car), n = $('[data-car-n]', car), items = $$('figure', strip);
    const cur = () => {
      const x = strip.scrollLeft + 1; let i = 0;
      items.forEach((f, k) => { if (f.offsetLeft - items[0].offsetLeft <= x) i = k; });
      if (strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 4) i = items.length - 1;
      return i;
    };
    const go = d => {
      const i = Math.max(0, Math.min(items.length - 1, cur() + d));
      strip.scrollTo({ left: items[i].offsetLeft - items[0].offsetLeft, behavior: reduce ? 'auto' : 'smooth' });
    };
    $$('[data-car]', car).forEach(b => b.addEventListener('click', () => go(+b.dataset.car)));

    // hold and drag with the mouse (touch already scrolls natively)
    let drag = null, dragged = false;

    // a click (not a drag) opens the photo large
    const lb = $('#lb'), lbImg = lb && $('[data-lb-img]', lb), lbN = lb && $('[data-lb-n]', lb);
    let at = 0;
    const show = (k, swap) => {
      at = (k + items.length) % items.length;
      const img = $('img', items[at]);
      lbImg.src = img.currentSrc || img.src; lbImg.alt = img.alt;
      lbN.textContent = `${at + 1} / ${items.length}`;
      if (swap) { lbImg.classList.remove('swap'); void lbImg.offsetWidth; lbImg.classList.add('swap'); }
    };
    if (lb) {
      items.forEach((f, k) => {
        f.tabIndex = 0; f.setAttribute('role', 'button');
        f.setAttribute('aria-label', 'Enlarge photo: ' + $('img', f).alt);
        f.addEventListener('click', () => {
          if (dragged) { dragged = false; return; }
          show(k); lb.showModal(); window.__lenis && window.__lenis.stop();
        });
        f.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f.click(); } });
      });
      lb.addEventListener('close', () => { window.__lenis && window.__lenis.start(); items[at].focus({ preventScroll: true }); });
      $('[data-lb-close]', lb).addEventListener('click', () => lb.close());
      $$('[data-lb-step]', lb).forEach(b => b.addEventListener('click', () => show(at + +b.dataset.lbStep, 1)));
      lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
      lb.addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(at + 1, 1); if (e.key === 'ArrowLeft') show(at - 1, 1); });
      // swipe between photos on a phone
      let sx = null;
      lbImg.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
      lbImg.addEventListener('touchend', e => {
        if (sx === null) return;
        const dx = e.changedTouches[0].clientX - sx; sx = null;
        if (Math.abs(dx) > 50) show(at + (dx < 0 ? 1 : -1), 1);
      });
    }
    strip.addEventListener('pointerdown', e => {
      dragged = false;
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      drag = { x: e.clientX, left: strip.scrollLeft, i: cur(), moved: 0, lx: e.clientX, v: 0, t: performance.now(), id: e.pointerId };
    });
    strip.addEventListener('pointermove', e => {
      if (!drag) return;
      const now = performance.now(), dx = e.clientX - drag.x;
      drag.v = (e.clientX - drag.lx) / Math.max(1, now - drag.t); drag.lx = e.clientX; drag.t = now;
      drag.moved = Math.max(drag.moved, Math.abs(dx));
      // grab the pointer only once it really moves, so a plain click still reaches the photo
      if (drag.moved > 4 && !strip.classList.contains('is-drag')) { strip.setPointerCapture(drag.id); strip.classList.add('is-drag'); }
      strip.scrollLeft = drag.left - dx;
    });
    const endDrag = e => {
      if (!drag) return;
      const dx = e.clientX - drag.x, fling = Math.abs(drag.v) > .5;
      strip.classList.remove('is-drag');
      let i = cur();
      // one drag moves exactly one photo, so the strip always stops on a whole section
      if (fling || Math.abs(dx) > 50) i = Math.max(0, Math.min(items.length - 1, drag.i + (dx < 0 ? 1 : -1)));
      if (drag.moved > 4) strip.scrollTo({ left: items[i].offsetLeft - items[0].offsetLeft, behavior: reduce ? 'auto' : 'smooth' });
      dragged = drag.moved > 6;
      drag = null;
    };
    strip.addEventListener('pointerup', endDrag);
    strip.addEventListener('pointercancel', endDrag);
    strip.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); go(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); } });
    const upd = () => {
      const i = cur();
      if (n) n.textContent = `${i + 1} / ${items.length}`;
      $$('[data-car]', car).forEach(b => b.disabled = (+b.dataset.car < 0 && strip.scrollLeft < 4) || (+b.dataset.car > 0 && strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 4));
    };
    strip.addEventListener('scroll', () => requestAnimationFrame(upd), { passive: true });
    addEventListener('resize', upd); upd();
  });

  /* motion, type 1 of 2: everything that enters on scroll does it the same way, a short fade up.
     (type 2 is the photo that opens to full screen, below) */
  const rvs = $$('main .h2, .pg-hero .display, .xp-pre .display, .letter-h, .portrait, .letter-body, .stats, .cg, .day, .way, .qas, .role, .con-card, .past-item');
  if (!reduce) {
    const rio = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); }
    }), { threshold: 0, rootMargin: '0px 0px -8% 0px' });
    rvs.forEach(el => { el.classList.add('rv'); rio.observe(el); });
  }

  window.addEventListener('scroll', navTick, { passive: true });
  navTick();
  if (reduce) { wordSpans.forEach(s => s.classList.add('on')); return; }

  /* "Strive for Perfection" watermark: an engraved field of the motto that only
     the light under the pointer reveals, like a watermark held up to a lamp */
  const sfps = $$('[data-sfp]');
  const startLight = () => {
    document.documentElement.classList.add('sfp-live');
    const PHRASE = 'STRIVE FOR PERFECTION';
    // text blocks (the innermost ones) the light should only glance over
    const TEXT = 'h1,h2,h3,h4,p,li,dt,dd,blockquote,address,label,figcaption,.btn,.chip,.countdown,.cc-n,.cc-ag,.cc-go,.sch-t,.sch-w,.yr,.nm,.dt';
    const MID = .1;
    // whole lists the light dims over as one block (the committee grids, the previous conferences list, the contact cards)
    const ZONES = '[data-com-grid],[data-past],.con-card', ZONE = .1;
    // the dimming map: an SVG the size of the section, light everywhere except soft grey boxes
    // behind the text and the lists. Positions are relative to the section, so scrolling never
    // changes it; it is redrawn only when the section's layout changes.
    const draw = el => {
      const host = el.parentElement, hr = host.getBoundingClientRect();
      if (!hr.width || !hr.height) return;
      const box = (t, v) => {
        const b = t.getBoundingClientRect();
        if (!b.width || !b.height) return '';
        const q = [Math.round(b.left - hr.left - 28), Math.round(b.top - hr.top - 24), Math.round(b.width + 56), Math.round(b.height + 48), v];
        el.__boxes.push(q);
        return q.join(',') + ';';
      };
      el.__boxes = [];
      const zones = $$(ZONES, host);
      const rects = zones.map(z => box(z, ZONE)).join('') +
        el.__t.filter(t => !t.closest(ZONES)).map(t => box(t, MID)).join('');
      const near = (a, b) => a[0] < b[0] + b[2] + 150 && b[0] < a[0] + a[2] + 150 && a[1] < b[1] + b[3] + 130 && b[1] < a[1] + a[3] + 130;
      for (let i = 0; i < el.__boxes.length; i++) for (let j = i + 1; j < el.__boxes.length; j++) {
        const a = el.__boxes[i], b = el.__boxes[j];
        if (!near(a, b)) continue;
        const l = Math.min(a[0], b[0]), tp = Math.min(a[1], b[1]);
        el.__boxes[i] = [l, tp, Math.max(a[0] + a[2], b[0] + b[2]) - l, Math.max(a[1] + a[3], b[1] + b[3]) - tp, Math.min(a[4], b[4])];
        el.__boxes.splice(j, 1); i = -1; break;
      }
      const S = .5, W = Math.ceil(hr.width * S), H = Math.ceil(hr.height * S);
      if (rects === el.__sig && W === el.__w && H === el.__hh) return;
      el.__sig = rects; el.__w = W; el.__hh = H;
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      const c = cv.getContext('2d');
      c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
      // each box takes light away by (1 - its level), drawn as a soft shadow cast from off the canvas
      c.globalCompositeOperation = 'destination-out';
      c.shadowBlur = 34; c.shadowOffsetX = W + 400;
      for (const [x, y, w, h, v] of el.__boxes) {
        c.shadowColor = `rgba(0,0,0,${(1 - v).toFixed(3)})`;
        c.beginPath();
        const X = x * S - W - 400, Y = y * S, ww = w * S, hh = h * S;
        if (c.roundRect) c.roundRect(X, Y, ww, hh, 7); else c.rect(X, Y, ww, hh);
        c.fill();
      }
      cv.toBlob(blob => {
        if (!blob || el.__sig !== rects) return;
        const url = URL.createObjectURL(blob);
        // swap the map in only once it is decoded: an image still loading counts as empty in a mask
        const im = new Image(); im.src = url;
        (im.decode ? im.decode() : Promise.resolve()).catch(() => {}).then(() => {
          if (el.__sig !== rects) { URL.revokeObjectURL(url); return; }
          el.style.setProperty('--holes', `url("${url}")`);
          if (el.__url) URL.revokeObjectURL(el.__url);
          el.__url = url;
        });
      });
    };
    // one pattern for the whole page: every line sits on a page-wide grid, so a section draws
    // exactly the piece of the pattern that belongs to it and the motto runs on across the
    // line between two sections instead of starting again
    const CYCLE = 4; // lines repeat (direction, offset) every four
    let pitch = 0;
    const lay = () => {
      const W = document.documentElement.clientWidth;
      const fs = Math.min(76, Math.max(40, W * .046));
      pitch = Math.round(fs * 1.75);
      // only as many phrases as the width needs: very wide rows are costly to redraw and flicker on Mac
      const n = Math.max(2, Math.ceil(W * 1.35 / (fs * 21)));
      const line = Array(n).fill(PHRASE).join('<i>✦</i>') + '<i>✦</i>';
      sfps.forEach(el => {
        const count = Math.ceil(el.parentElement.offsetHeight / pitch) + CYCLE + 4;
        const key = [pitch, n, count].join();
        if (key === el.__key) return;
        el.__key = key; el.__a = null; el.__off = null;
        let html = '';
        for (let k = -2; k < count - 2; k++) {
          const c = (k + CYCLE) % CYCLE;
          html += `<div class="sfp-line" style="top:${k * pitch}px"><div class="sfp-row" style="--dir:${c % 2 ? 1 : -1};--off:${(c * 37) % 100};--dur:${15 * n}s"><span>${line}</span><span>${line}</span></div></div>`;
        }
        el.innerHTML = `<div class="sfp-layer"><div class="sfp-lines">${html}</div></div><div class="sfp-layer sfp-core"><div class="sfp-lines">${html}</div></div>`;
        el.__l = $$('.sfp-lines', el);
      });
    };
    lay();
    sfps.forEach(el => {
      el.classList.add('is-idle');
      // the text this field sits behind: the light dims over these, and only these
      el.__t = $$(TEXT, el.parentElement).filter(t => !t.closest('[data-sfp]') && !$(TEXT, t));
    });
    const redraw = new Set();
    // a section that is still changing size (a row opening, a photo loading) is redrawn once it settles
    const later = new Map();
    const ro = new ResizeObserver(es => es.forEach(e => sfps.forEach(el => {
      if (el.parentElement !== e.target) return;
      clearTimeout(later.get(el));
      later.set(el, setTimeout(() => { lay(); redraw.add(el); }, 260));
    })));
    sfps.forEach(el => { ro.observe(el.parentElement); redraw.add(el); });
    addEventListener('resize', () => { lay(); sfps.forEach(el => redraw.add(el)); });
    if (document.fonts) document.fonts.ready.then(() => sfps.forEach(el => redraw.add(el)));
    const host = el => el.parentElement;
    let mx = -1, my = -1;
    // one light for the whole page, in screen coordinates, shared by every section
    const L = { x: 0, y: 0, on: 0 };
    const aim = () => {
      if (mx < 0) return;
      // keep the light off the elements listed in data-avoid (the emblem and the countdown)
      // groups are split by "|"; "a+b" makes one hole around both elements
      sfps.forEach(el => {
        if (!el.dataset.avoid) return;
        const r = host(el).getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        el.dataset.avoid.split('|').forEach((grp, i) => {
          const rs = grp.split('+').map(s => document.querySelector(s)).filter(Boolean).map(a => a.getBoundingClientRect());
          if (!rs.length) return;
          const l = Math.min(...rs.map(q => q.left)), tp = Math.min(...rs.map(q => q.top));
          const w = Math.max(...rs.map(q => q.right)) - l, h = Math.max(...rs.map(q => q.bottom)) - tp;
          el.style.setProperty(`--a${i}x`, `${(l + w / 2 - r.left).toFixed(0)}px`);
          el.style.setProperty(`--a${i}y`, `${(tp + h / 2 - r.top).toFixed(0)}px`);
          el.style.setProperty(`--a${i}w`, `${(w * .8 + 50).toFixed(0)}px`);
          el.style.setProperty(`--a${i}h`, `${(h * .8 + 50).toFixed(0)}px`);
        });
      });
    };
    addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; aim(); }, { passive: true });
    addEventListener('scroll', aim, { passive: true });
    document.addEventListener('pointerleave', () => { mx = -1; });
    const tick = () => {
      requestAnimationFrame(tick);
      if (redraw.size) { redraw.forEach(draw); redraw.clear(); }
      // the header bar is never lit: the light only lives below it
      const navB = nav ? nav.getBoundingClientRect().bottom : 0;
      const want = mx >= 0 && my >= navB ? 1 : 0;
      if (want) {
        // the light appears right under the pointer, never sweeping in from where it last was
        if (L.on < .05) { L.x = mx; L.y = my; }
        L.x += (mx - L.x) * .12; L.y += (my - L.y) * .12;
      }
      L.on += (want - L.on) * .08;
      if (!want && L.on < .004) L.on = 0;
      const reach = Math.min(320, Math.max(200, innerWidth * .19));
      const rects = sfps.map(el => host(el).getBoundingClientRect());
      sfps.forEach((el, i) => {
        const r = rects[i];
        const dx = Math.max(r.left - L.x, 0, L.x - r.right), dy = Math.max(r.top - L.y, 0, L.y - r.bottom);
        const live = L.on > 0 && r.bottom > navB && r.top < innerHeight && Math.hypot(dx, dy) < reach;
        if (!live) {
          // sleep while the light is elsewhere: nothing is drawn and nothing drifts
          if (!el.classList.contains('is-idle')) { el.classList.add('is-idle'); (el.__a || []).forEach(a => a.pause()); }
          return;
        }
        // hold the lines to the page: shift this section's copy by where the section sits in it
        const C = CYCLE * pitch, off = -(((r.top + scrollY) % C + C) % C);
        if (off !== el.__off) { el.__off = off; el.__l.forEach(l => { l.style.transform = `translateY(${off.toFixed(1)}px)`; }); }
        if (el.classList.contains('is-idle') || !el.__a) {
          el.classList.remove('is-idle');
          // every section's drift runs on the same clock, so the letters meet at the seam
          el.__a = el.__a || $$('.sfp-row', el).flatMap(q => q.getAnimations());
          el.__a.forEach(a => { a.startTime = 0; });
        }
        el.style.setProperty('--sx', `${(L.x - r.left).toFixed(1)}px`);
        el.style.setProperty('--sy', `${(L.y - r.top).toFixed(1)}px`);
        el.style.setProperty('--son', L.on.toFixed(3));
      });
    };
    requestAnimationFrame(tick);
  };
  if (sfps.length) {
    if (matchMedia('(pointer:fine)').matches) startLight();
    else {
      // touch first: stay off, but switch on as soon as a real mouse moves
      const wake = e => { if (e.pointerType !== 'mouse') return; removeEventListener('pointermove', wake); startLight(); };
      addEventListener('pointermove', wake, { passive: true });
    }
  }

  /* scroll-driven scenes
     Performance: element positions are measured once (and again on resize / when the page
     height changes), so a frame only does arithmetic and style writes, never layout reads.
     A scene whose progress has not changed since the last frame writes nothing. */
  const hero = $('.hero'), mark = $('[data-hero-mark]'), photo = $('[data-hero-photo]'),
        pImg = photo && $('img', photo), pText = $('[data-hero-text]'), cue = $('.scroll-cue');
  const statement = $('.statement');
  const days = $('#days'), track = $('[data-track]'), bar = $('[data-days-bar]');
  const crisis = $('.crisis'), cBg = $('[data-crisis-bg] img'), cType = $$('[data-crisis-type] span');
  const bar2 = $('[data-bar]');
  const xps = $$('[data-expand]').map(sec => ({
    sec,
    ph: $('[data-xp-photo]', sec), tx: $('[data-xp-text]', sec), pre: $('.xp-pre', sec), cue: $('.scroll-cue', sec),
    inset: (sec.dataset.inset || '22 22 30').split(' ').map(Number), shift: +(sec.dataset.shift || 0), lp: -1
  }));
  xps.forEach(x => { x.im = x.ph && $('img', x.ph); });
  const pars = $$('.duo.par');
  const panels = track ? $$('.panel', track) : [];
  const emblem = $('.emblem');
  const applyMark = $('.apply-mark'), apply = $('#apply');
  if (track && innerWidth > 768) track.classList.add('live');

  // geometry cache: document-relative top and height of everything the frame needs
  const geo = new Map();
  let docH = 0, vh = innerHeight, vw = innerWidth;
  const tracked = [hero, statement, days, crisis, apply, ...pars, ...xps.map(x => x.sec)].filter(Boolean);
  const measure = () => {
    vh = innerHeight; vw = innerWidth;
    const y = scrollY;
    tracked.forEach(el => { const r = el.getBoundingClientRect(); geo.set(el, { top: r.top + y, h: r.height }); });
    docH = document.documentElement.scrollHeight;
    if (track && vw > 768) track.__dist = track.scrollWidth - vw;
    xps.forEach(x => x.lp = -1);
    lastHero = lastStatement = lastDays = lastCrisis = -1;
  };
  const top = el => geo.get(el).top - scrollY;
  const prog = el => {
    const g = geo.get(el), span = g.h - vh;
    return span > 0 ? clamp((scrollY - g.top) / span) : 0;
  };
  const near = el => { const g = geo.get(el), t = g.top - scrollY; return t < vh && t + g.h > 0; };

  let lastHero = -1, lastStatement = -1, lastDays = -1, lastCrisis = -1;

  const frame = () => {
    // page progress bar
    if (bar2) bar2.style.transform = `scaleX(${clamp(scrollY / (docH - vh))})`;

    // photo parallax inside frames
    pars.forEach(f => {
      const g = geo.get(f), t = g.top - scrollY;
      if (t + g.h < -50 || t > vh + 50) return;
      const c = (t + g.h / 2 - vh / 2) / vh; // -1..1
      f.style.setProperty('--py', `${(-c * 6).toFixed(2)}%`);
    });

    // hero: emblem and title step back, the photo opens from a framed card
    if (hero) {
      const p = prog(hero);
      if (p !== lastHero) {
        lastHero = p;
        // at rest the emblem carries no transform, so it stays sharp on Retina screens
        if (emblem) emblem.style.transform = p > 0 ? `perspective(900px) rotateY(${p * 70}deg)` : '';
        mark.classList.toggle('off', p > .45);
        const t1 = ease(clamp(p / .42));
        mark.style.transform = t1 > 0 ? `translate(0,${-10 * t1}vh) scale(${1 - .22 * t1})` : '';
        mark.style.opacity = 1 - clamp(t1 * 1.25);
        if (cue) cue.style.opacity = 1 - clamp(p * 8);
        const t2 = inOut(clamp((p - .14) / .56));
        const iy = 26 * (1 - t2), ix = (vw > vh ? 34 : 14) * (1 - t2);
        photo.style.clipPath = `inset(${iy}% ${ix}% ${iy}% ${ix}% round ${28 * (1 - t2)}px)`;
        photo.style.opacity = ease(clamp((p - .1) / .12));
        pImg.style.transform = `scale(${1.1 - .1 * t2})`;
        const t3 = ease(clamp((p - .72) / .2));
        pText.style.opacity = t3;
        pText.style.transform = `translateY(${30 * (1 - t3)}px)`;
      }
    }

    // apply emblem grows in
    if (applyMark && apply) {
      const t = ease(clamp((vh - top(apply)) / vh));
      applyMark.style.transform = `scale(${.6 + .4 * t}) rotate(${(1 - t) * -20}deg)`;
      applyMark.style.opacity = t;
    }

    // statement
    if (statement) {
      const p = prog(statement);
      if (p !== lastStatement) {
        lastStatement = p;
        const n = Math.floor(clamp(p * 1.25) * wordSpans.length);
        wordSpans.forEach((s, i) => s.classList.toggle('on', i < n));
      }
    }

    // days: horizontal track
    if (days && track) {
      const p = prog(days);
      if (p !== lastDays) {
        lastDays = p;
        if (vw > 768) track.style.transform = `translate3d(${-(track.__dist || 0) * inOut(p)}px,0,0)`;
        if (bar) bar.style.transform = `scaleX(${p})`;
        if (vw > 768 && panels.length) {
          const cur = Math.min(panels.length - 1, Math.floor(p * panels.length * .999));
          panels.forEach((el, i) => el.classList.toggle('cur', i === cur));
        }
      }
    }

    // crisis type slides
    if (crisis) {
      const p = prog(crisis);
      if (p !== lastCrisis) {
        lastCrisis = p;
        cType.forEach((s, i) => {
          const dir = i % 2 ? 1 : -1;
          s.style.transform = `translateX(${dir * (1 - ease(clamp(p * 1.6))) * 18}vw)`;
          s.style.opacity = clamp(p * 2.5 - i * .25);
        });
        if (cBg) cBg.style.transform = `scale(${1.15 - .15 * p})`;
      }
    }

    // expand scenes: the hero's photo opening, the same on every page
    xps.forEach(x => {
      if (!near(x.sec)) return;
      const p = prog(x.sec);
      if (p === x.lp) return;
      x.lp = p;
      const { ph, im, tx, pre } = x;
      const t = inOut(clamp(p / .62));
      const [it, ib, is] = x.inset;
      const ix = (vw > vh ? is : Math.min(is, 8)) * (1 - t);
      ph.style.clipPath = `inset(${it * (1 - t)}% ${ix}% ${ib * (1 - t)}% ${ix}% round ${28 * (1 - t)}px)`;
      if (x.cue) x.cue.style.opacity = 1 - clamp(p * 6);
      // while it is still a card, show the middle of the picture (faces), not its lower part
      if (im) im.style.transform = `translateY(${(x.shift * (1 - t)).toFixed(2)}%) scale(${1.1 - .1 * t})`;
      if (pre) pre.style.opacity = 1 - clamp(p * 4);
      if (tx) { const t3 = ease(clamp((p - .55) / .25)); tx.style.opacity = t3; tx.style.transform = `translateY(${40 * (1 - t3)}px)`; }
    });

  };

  measure();
  frame();
  // the first frame has put every photo in its starting shape; now it may show
  requestAnimationFrame(() => xps.forEach(x => x.sec.classList.add('xp-ready')));
  let raf = 0;
  const schedule = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; frame(); }); };
  const remeasure = () => { measure(); schedule(); };
  addEventListener('resize', remeasure);
  addEventListener('load', remeasure);
  // images, fonts and opened panels change the page height: measure again when it does
  if (window.ResizeObserver) new ResizeObserver(() => remeasure()).observe(document.body);

  /* smooth scroll: Windows and Linux mice only. On a Mac the trackpad's own momentum
     scrolling is already the smoothest there is; a JS scroller on top of it feels laggy. */
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || '') || /Mac OS X/.test(navigator.userAgent);
  const coarse = matchMedia('(pointer: coarse)').matches;
  if (window.Lenis && !isMac && !coarse) {
    const lenis = new Lenis({ lerp: .1, smoothWheel: true }); window.__lenis = lenis;
    // run the frame inside Lenis's own tick so the scenes never lag a frame behind the scroll
    lenis.on('scroll', frame);
    const loop = t => { lenis.raf(t); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      const el = id === '#top' ? 0 : $(id);
      if (el === null) return;
      e.preventDefault(); lenis.scrollTo(el, { offset: 0 });
    }));
  } else {
    addEventListener('scroll', schedule, { passive: true });
  }
})();
