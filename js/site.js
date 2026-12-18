
(function () {
  // Active nav item
  var page = document.body.getAttribute('data-page');
  document.querySelectorAll('.dd-item, .dd-all').forEach(function (a) {
    a.addEventListener('click', function () { document.body.classList.remove('nav-mobile-open'); });
  });
  document.querySelectorAll('.nav-btn').forEach(function (a) {
    if (a.getAttribute('data-page') === page) a.classList.add('active');
    a.addEventListener('click', function () { document.body.classList.remove('nav-mobile-open'); });
  });

  // Expand cards
  document.querySelectorAll('.xcard').forEach(function (card) {
    var btn = card.querySelector('.xcard-btn');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var open = card.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });

  // Map: list and dots highlight each other
  document.querySelectorAll('[data-map]').forEach(function (wrap) {
    function set(key, on) {
      wrap.querySelectorAll('[data-site="' + key + '"]').forEach(function (el) { el.classList.toggle('hl', on); });
    }
    wrap.querySelectorAll('[data-site]').forEach(function (el) {
      var key = el.getAttribute('data-site');
      el.addEventListener('mouseenter', function () { set(key, true); });
      el.addEventListener('mouseleave', function () { set(key, false); });
    });
  });

  // Run-time check (Power page)
  document.querySelectorAll('[data-runtime]').forEach(function (rt) {
    var r = rt.querySelector('#rt-w'), n = rt.querySelector('#rt-w-n');
    function update(v) {
      v = Math.max(+r.min, Math.min(+r.max, +v || +r.min));
      r.value = v; n.value = v;
      var hrs = 7680 / v;
      rt.querySelector('[data-out="rt-hours"]').textContent = (hrs >= 10 ? Math.round(hrs) : hrs.toFixed(1)) + ' hrs';
      var nights = hrs / 10;
      rt.querySelector('[data-out="rt-nights"]').textContent = nights >= 10 ? Math.round(nights) : nights.toFixed(1);
    }
    r.addEventListener('input', function () { update(r.value); });
    n.addEventListener('change', function () { update(n.value); });
    rt.querySelectorAll('[data-w]').forEach(function (b) { b.addEventListener('click', function () { update(b.getAttribute('data-w')); }); });
    update(r.value);
  });

  // Contact: site survey / quick message tabs
  var tabs = document.querySelectorAll('.form-tabs [data-tab]');
  tabs.forEach(function (b) {
    b.addEventListener('click', function () {
      tabs.forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-selected', on ? 'true' : 'false'); });
      document.querySelectorAll('form[data-pane]').forEach(function (f) { f.hidden = f.getAttribute('data-pane') !== b.getAttribute('data-tab'); });
    });
  });

  // Site calculator
  document.querySelectorAll('[data-calc]').forEach(function (calc) {
    var fmtK = function (n) { return '$' + Math.round(n / 1000) + 'K'; };
    function link(rangeId, numId, fn) {
      var r = calc.querySelector('#' + rangeId), n = calc.querySelector('#' + numId);
      if (!r || !n) return;
      function update(v) {
        v = Math.max(+r.min, Math.min(+r.max, +v || +r.min));
        r.value = v; n.value = v; fn(v);
      }
      r.addEventListener('input', function () { update(r.value); });
      n.addEventListener('change', function () { update(n.value); });
      update(r.value);
    }
    link('calc-ft', 'calc-ft-n', function (ft) {
      calc.querySelector('[data-out="trench"]').textContent = fmtK(ft * 44) + ' to ' + fmtK(ft * 56);
    });
    link('calc-w', 'calc-w-n', function (w) {
      var hrs = 7680 / w;
      calc.querySelector('[data-out="hours"]').textContent = (hrs >= 10 ? Math.round(hrs) : hrs.toFixed(1)) + ' hrs';
      var nights = hrs / 10;
      calc.querySelector('[data-out="nights"]').textContent = nights >= 10 ? Math.round(nights) : nights.toFixed(1);
    });
    calc.querySelectorAll('.calc-toggle button').forEach(function (b) {
      b.addEventListener('click', function () {
        calc.querySelectorAll('.calc-toggle button').forEach(function (x) {
          var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        calc.querySelectorAll('.calc-pane').forEach(function (p) { p.hidden = p.getAttribute('data-pane') !== b.getAttribute('data-mode'); });
      });
    });
  });
})();

function handleSubmit(e) {
  e.preventDefault();
  var form = e.target;
  var btn = form.querySelector('[type="submit"]');
  var note = form.querySelector('.form-note');
  var label = btn.getAttribute('data-label') || btn.textContent;
  btn.setAttribute('data-label', label);
  btn.textContent = 'Sending...';
  btn.disabled = true;
  sendForm(form)
    .then(function () {
      btn.textContent = 'Sent';
      note.textContent = 'Thanks. We will be in touch within one business day.';
      form.reset();
      setTimeout(function () { btn.textContent = label; btn.disabled = false; note.textContent = 'We respond within one business day.'; }, 5000);
    })
    .catch(function () {
      btn.textContent = 'Something went wrong';
      btn.disabled = false;
      note.textContent = 'Please try again or email james@thegaiabox.com directly.';
      setTimeout(function () { btn.textContent = label; note.textContent = 'We respond within one business day.'; }, 5000);
    });
}

// Section bar: on narrow screens, scroll the current page's tab into view
document.querySelectorAll('.part-nav .wrap').forEach(function (bar) {
  var on = bar.querySelector('a.on');
  if (on && bar.scrollWidth > bar.clientWidth) {
    bar.scrollLeft = on.offsetLeft - (bar.clientWidth - on.offsetWidth) / 2;
  }
});

// Menu bar: smoky glass while scrolling, back to white once scrolling stops
(function () {
  var nav = document.querySelector('nav');
  if (!nav) return;
  var timer;
  window.addEventListener('scroll', function () {
    nav.classList.add('is-scrolling');
    clearTimeout(timer);
    timer = setTimeout(function () { nav.classList.remove('is-scrolling'); }, 450);
  }, { passive: true });
})();

// Footer: one-field call request, sent to the same inbox as the contact forms
function footerSubmit(e) {
  e.preventDefault();
  var form = e.target;
  var btn = form.querySelector('button[type="submit"]');
  var note = form.querySelector('.ft-note');
  var original = note.innerHTML;
  btn.disabled = true;
  note.textContent = 'Sending...';
  sendForm(form)
    .then(function () {
      note.textContent = 'Thanks. We will be in touch within one business day.';
      form.reset();
    })
    .catch(function () {
      note.innerHTML = 'Something went wrong. Please email <a href="mailto:james@thegaiabox.com">james@thegaiabox.com</a>.';
    })
    .finally(function () {
      setTimeout(function () { btn.disabled = false; note.innerHTML = original; }, 6000);
    });
}

// ── Phone app layer ──
(function () {
  var page = document.body.getAttribute('data-page');
  // Tab bar: highlight the section you're in
  var tabOf = { home: 'home', how: 'how', who: 'who', projects: 'projects', survey: 'survey' };
  document.querySelectorAll('.tabbar .tb').forEach(function (t) {
    if (t.getAttribute('data-tab') === tabOf[page]) { t.classList.add('on'); t.setAttribute('aria-current', 'page'); }
  });

  // Bottom sheets
  var sheet = document.querySelector('.sheet');
  var scrim = document.querySelector('.sheet-scrim');
  if (!sheet) return;
  var lastFocus = null;
  function openSheet(name) {
    lastFocus = document.activeElement;
    sheet.querySelectorAll('.sh-body').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-sheet') === name); });
    sheet.setAttribute('aria-label', name === 'product' ? 'Product' : name === 'who' ? "Who it's for" : 'Menu');
    sheet.hidden = false; scrim.hidden = false; sheet.scrollTop = 0;
    requestAnimationFrame(function () { requestAnimationFrame(function () { document.body.classList.add('sheet-open'); }); });
    var first = sheet.querySelector('.sh-body.on a');
    if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 50);
  }
  function closeSheet() {
    if (sheet.hidden) return;
    document.body.classList.remove('sheet-open');
    sheet.style.transform = '';
    setTimeout(function () { sheet.hidden = true; scrim.hidden = true; }, 320);
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }
  window.gaiaOpenSheet = openSheet;
  document.querySelectorAll('[data-sheet]').forEach(function (b) {
    if (b.tagName === 'BUTTON') b.addEventListener('click', function () { openSheet(b.getAttribute('data-sheet')); });
  });
  scrim.addEventListener('click', closeSheet);
  sheet.querySelector('.sh-close').addEventListener('click', closeSheet);
  sheet.addEventListener('click', function (e) { if (e.target.closest('a')) closeSheet(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheet(); });
  // Swipe down to close
  var y0 = null, dy = 0;
  sheet.addEventListener('touchstart', function (e) { if (sheet.scrollTop > 0) return; y0 = e.touches[0].clientY; dy = 0; sheet.classList.add('dragging'); }, { passive: true });
  sheet.addEventListener('touchmove', function (e) { if (y0 === null) return; dy = Math.max(0, e.touches[0].clientY - y0); sheet.style.transform = 'translateY(' + dy + 'px)'; }, { passive: true });
  sheet.addEventListener('touchend', function () { if (y0 === null) return; sheet.classList.remove('dragging'); y0 = null; if (dy > 90) closeSheet(); else sheet.style.transform = ''; });
})();

// Menu button: a bottom sheet on phones, the existing menu elsewhere
function toggleMenu() {
  if (window.matchMedia('(max-width: 860px)').matches && window.gaiaOpenSheet) { window.gaiaOpenSheet('menu'); return; }
  document.body.classList.toggle('nav-mobile-open');
}

// Swipe rows on phones: card stacks scroll sideways, with dots
(function () {
  var sel = '.xcards, .press, .press-more, .kit, .d-grid.c4, .proj-grid, .p-cards.n3, .photo-steps, .phase-grid, .steps, .timeline, .ba';
  document.querySelectorAll(sel).forEach(function (row) {
    var items = Array.prototype.filter.call(row.children, function (c) { return c.nodeType === 1; });
    if (items.length < 2) return;
    row.classList.add('swipe');
    var dots = document.createElement('div');
    dots.className = 'swipe-dots';
    dots.setAttribute('aria-hidden', 'true');
    items.forEach(function (it, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.tabIndex = -1;
      b.addEventListener('click', function () { row.scrollTo({ left: it.offsetLeft - row.offsetLeft - 20, behavior: 'smooth' }); });
      dots.appendChild(b);
    });
    row.insertAdjacentElement('afterend', dots);
    function update() {
      var w = items[0].offsetWidth + 12, i = Math.round(row.scrollLeft / (w || 1));
      Array.prototype.forEach.call(dots.children, function (d, j) { d.classList.toggle('on', j === Math.min(i, items.length - 1)); });
    }
    row.addEventListener('scroll', function () { requestAnimationFrame(update); }, { passive: true });
    update();
  });
})();

// ── Phone pass helpers (styles only apply at 600px and below) ──
(function () {
  function btn(label, cls) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'btn-ghost ' + cls; b.textContent = label;
    return b;
  }
  // FAQs: show three, then a button for the rest
  document.querySelectorAll('.faq').forEach(function (faq) {
    var n = faq.querySelectorAll(':scope > details').length;
    if (n <= 4) return;
    faq.classList.add('faq-trim');
    var b = btn('See all ' + n + ' questions', 'faq-more');
    b.addEventListener('click', function () { faq.classList.remove('faq-trim'); b.remove(); });
    faq.insertAdjacentElement('afterend', b);
  });
  // Spec tables: fold behind "Show full specs"
  function fold(el) {
    el.classList.add('fold');
    var b = btn('Show full specs', 'fold-btn');
    b.setAttribute('aria-expanded', 'false');
    b.addEventListener('click', function () {
      var open = el.classList.toggle('open');
      b.textContent = open ? 'Show less' : 'Show full specs';
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (!open) el.scrollIntoView({ block: 'start', behavior: 'smooth' });
    });
    el.insertAdjacentElement('afterend', b);
  }
  document.querySelectorAll('.spec-wrap').forEach(fold);
  var groups = [];
  document.querySelectorAll('.specs-section').forEach(function (s) {
    if (s.closest('.fold')) return;
    var g = groups[groups.length - 1];
    if (g && g[g.length - 1].nextElementSibling === s) g.push(s); else groups.push([s]);
  });
  groups.forEach(function (g) {
    var box = document.createElement('div');
    g[0].parentNode.insertBefore(box, g[0]);
    g.forEach(function (s) { box.appendChild(s); });
    fold(box);
  });
  // Footer link groups tap open on phones
  if (window.matchMedia('(max-width: 600px)').matches) document.querySelectorAll('.ft-col .ft-h').forEach(function (h) {
    h.setAttribute('role', 'button'); h.setAttribute('tabindex', '0'); h.setAttribute('aria-expanded', 'false');
    function t() { var o = h.parentNode.classList.toggle('open'); h.setAttribute('aria-expanded', o ? 'true' : 'false'); }
    h.addEventListener('click', t);
    h.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); t(); } });
  });
})();

// Blueprint video: plays muted while on screen (captions are burned in); tap to unmute
(function () {
  var vids = document.querySelectorAll('video.auto-vid');
  if (!vids.length || !('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting && e.intersectionRatio >= 0.5) {
        if (v.dataset.userPaused !== '1') { v.dataset.auto = '1'; v.play().catch(function () {}); }
      } else if (!v.paused) { v.dataset.auto = '1'; v.pause(); }
    });
  }, { threshold: [0, 0.5] });
  vids.forEach(function (v) {
    v.addEventListener('pause', function () { if (v.dataset.auto !== '1') v.dataset.userPaused = '1'; v.dataset.auto = ''; });
    v.addEventListener('play', function () { if (v.dataset.auto !== '1') v.dataset.userPaused = ''; v.dataset.auto = ''; });
    io.observe(v);
  });
})();


// Forms: saved in Netlify Forms (contact, site-survey, footer-signup), with a copy to Formspree for email alerts.
// Checkbox groups are joined into one comma-separated value so Netlify keeps every choice.
function sendForm(form) {
  var fd = new FormData(form);
  var joined = {};
  fd.forEach(function (v, k) { joined[k] = (k in joined && joined[k] !== '') ? joined[k] + ', ' + v : v; });
  if (joined['bot-field']) return Promise.resolve();
  var body = new URLSearchParams();
  Object.keys(joined).forEach(function (k) { body.append(k, joined[k]); });
  var toNetlify = fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body.toString() })
    .then(function (r) { if (!r.ok) throw new Error('netlify ' + r.status); return true; });
  var copy = new FormData();
  Object.keys(joined).forEach(function (k) { if (k !== 'form-name' && k !== 'bot-field') copy.append(k, joined[k]); });
  var toFormspree = fetch('https://formspree.io/f/xaqkzvkp', { method: 'POST', body: copy, headers: { 'Accept': 'application/json' } })
    .then(function (r) { if (!r.ok) throw new Error('formspree ' + r.status); return true; });
  // Success if either one saved it
  return new Promise(function (resolve, reject) {
    var failed = 0;
    [toNetlify, toFormspree].forEach(function (p) {
      p.then(resolve, function () { failed += 1; if (failed === 2) reject(new Error('Form error')); });
    });
  });
}
