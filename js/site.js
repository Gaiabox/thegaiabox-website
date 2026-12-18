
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

  // Map: places pop in one after another (west to east) and blink once, as the map scrolls into view
  (function () {
    if (!('IntersectionObserver' in window)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.querySelectorAll('[data-map]').forEach(function (wrap) {
      wrap.querySelectorAll('.usmap .site').forEach(function (g, i) { g.style.setProperty('--i', i); });
      wrap.querySelectorAll('.map-list li').forEach(function (li, i) { li.style.setProperty('--i', i); });
      var box = wrap.getBoundingClientRect();
      if (box.top < window.innerHeight * 0.8) return;   // already on screen at load: leave it as is
      wrap.classList.add('map-anim');
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          wrap.classList.add('map-go');
          io.disconnect();
        });
      }, { rootMargin: '0px 0px -20% 0px', threshold: 0 });
      io.observe(wrap);
    });
  })();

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


// Repo window (Monitoring): browse the roadmap and FAQ like files in a code repo
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-repo]').forEach(function (repo) {
    var files = repo.querySelectorAll('.rp-file'), docs = repo.querySelectorAll('.rp-doc');
    var tabs = repo.querySelectorAll('.rp-tab'), fname = repo.querySelector('.rp-fname');
    var cmd = repo.querySelector('.rp-cmd'), mini = repo.querySelector('.rp-mini');
    var scroller = repo.querySelector('.rp-docs');
    var faqStart = tabs[1] ? tabs[1].getAttribute('data-jump') : null, typer;
    repo.classList.add('ready');
    function open(id, focusTree) {
      var doc = repo.querySelector('#' + id); if (!doc) return;
      docs.forEach(function (d) { d.classList.toggle('on', d === doc); });
      var path = '';
      files.forEach(function (f) {
        var on = f.getAttribute('data-file') === id;
        f.classList.toggle('on', on);
        f.setAttribute('aria-current', on ? 'true' : 'false');
        if (on) { path = f.getAttribute('data-path'); var tr = f.closest('.rp-tree'); if (tr.scrollWidth > tr.clientWidth + 4) tr.scrollTo({ left: tr.scrollLeft + f.getBoundingClientRect().left - tr.getBoundingClientRect().left - 40, behavior: reduce ? 'auto' : 'smooth' }); else if (focusTree) { var fr = f.getBoundingClientRect(), trr = tr.getBoundingClientRect(); if (fr.top < trr.top || fr.bottom > trr.bottom) tr.scrollTop += fr.top - trr.top - 40; } }
      });
      var idx = Array.prototype.indexOf.call(docs, doc);
      var faqIdx = faqStart ? Array.prototype.indexOf.call(docs, repo.querySelector('#' + faqStart)) : 99;
      tabs.forEach(function (t, i) { t.classList.toggle('on', (i === 1) === (idx >= faqIdx)); });
      fname.textContent = doc.getAttribute('data-name');
      scroller.scrollTop = 0;
      doc.querySelectorAll('.ln').forEach(function (l, k) { l.style.setProperty('--k', k); });
      // minimap
      mini.innerHTML = '';
      doc.querySelectorAll('.ln').forEach(function (l) {
        var i = document.createElement('i'), n = l.textContent.trim().length;
        if (!n) i.className = 'b';
        else { i.style.width = Math.min(100, 12 + n * 0.9) + '%'; if (/md-h/.test(l.className)) i.className = 'h'; }
        mini.appendChild(i);
      });
      // terminal
      var text = 'cat ' + path;
      clearInterval(typer);
      if (reduce) { cmd.textContent = text; return; }
      var c = 0; cmd.textContent = '';
      typer = setInterval(function () { c += 1; cmd.textContent = text.slice(0, c); if (c >= text.length) clearInterval(typer); }, 18);
    }
    files.forEach(function (f) { f.addEventListener('click', function () { open(f.getAttribute('data-file')); }); });
    tabs.forEach(function (t) { t.addEventListener('click', function () { open(t.getAttribute('data-jump'), true); }); });
    // arrow keys move through files
    repo.querySelector('.rp-tree').addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      var list = Array.prototype.slice.call(files), i = list.indexOf(document.activeElement);
      if (i < 0) return;
      e.preventDefault();
      var n = list[(i + (e.key === 'ArrowDown' ? 1 : list.length - 1)) % list.length];
      n.focus(); open(n.getAttribute('data-file'));
    });
    var first = files[0] && files[0].getAttribute('data-file');
    if (location.hash === '#faq' && faqStart) first = faqStart;
    if (first) { var keep = reduce; reduce = true; open(first); reduce = keep; }
  });
})();

// Code zone: a dark field of monospace text whose top and bottom edges dissolve into the neighboring sections
(function () {
  var zones = document.querySelectorAll('[data-code-zone]');
  if (!zones.length) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var WORDS = 'BATTERY · SOLAR · WATER · LOAD · SERVICE · LOCAL MONITORING ON EVERY SYSTEM · GAIA CARE IN DEVELOPMENT · CLOSED-LOOP WATER · PUMP SCHEDULE · LIGHTS ON AT DUSK · STATE OF CHARGE · SOLAR INPUT · RESERVOIR LEVEL · SOIL MOISTURE · ALERTS BEFORE ANYONE NOTICES · FEWER SITE VISITS · ONE VIEW ACROSS EVERY SYSTEM · NO TRENCH · 12.8V LIFEPO4 · SERVICE REPORTING · ';
  var SCR = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·:-/';
  var DARK = '#0E1310';
  function hash(a, b, c) { var h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }
  function bgOf(el, fallback) {
    while (el) { var c = getComputedStyle(el).backgroundColor; if (c && c !== 'transparent' && c !== 'rgba(0, 0, 0, 0)') return c; el = el.parentElement; }
    return fallback;
  }
  zones.forEach(function (zone) {
    var cv = zone.querySelector('.cz-canvas'); if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d');
    var topC = bgOf(zone.previousElementSibling, '#F4F4EF'), botC = bgOf(zone.nextElementSibling, '#FFFFFF');
    zone.style.setProperty('--cz-top', topC); zone.style.setProperty('--cz-bot', botC);
    var W, H, dpr, cw, rh = 20, cols, rows, seamRows, stat, running = false, raf, last = 0, t0 = performance.now(), hot = [];
    var FONT = '500 12px ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas, monospace';
    function ch(r, c) { var s = (r * 53 + c) % WORDS.length; return WORDS.charAt(s); }
    function build() {
      var r = zone.getBoundingClientRect();
      W = Math.ceil(r.width); H = Math.ceil(r.height); if (!W || !H) return false;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.font = FONT; ctx.textBaseline = 'middle';
      cw = Math.ceil(ctx.measureText('M').width + 2);
      cols = Math.ceil(W / cw); rows = Math.ceil(H / rh);
      var seamPx = parseFloat(getComputedStyle(zone).getPropertyValue('--seam')) || 200;
      seamRows = Math.max(4, Math.round(seamPx / rh));
      // static layer: dark field with faint text
      stat = document.createElement('canvas'); stat.width = cv.width; stat.height = cv.height;
      var s = stat.getContext('2d'); s.setTransform(dpr, 0, 0, dpr, 0, 0);
      s.fillStyle = DARK; s.fillRect(0, 0, W, H);
      s.font = FONT; s.textBaseline = 'middle'; s.fillStyle = 'rgba(232,237,230,0.055)';
      for (var y = 0; y < rows; y++) {
        var line = ''; for (var x = 0; x < cols; x++) line += ch(y, x);
        for (var x2 = 0; x2 < cols; x2++) s.fillText(line.charAt(x2), x2 * cw, y * rh + rh / 2);
      }
      ctx.drawImage(stat, 0, 0, W, H);
      return true;
    }
    function boundary(c, t, side) {
      var k = side ? 11.3 : 0;
      var v = 0.5 + 0.26 * Math.sin(c * 0.045 + t * 0.35 + k) + 0.14 * Math.sin(c * 0.17 - t * 0.6 + k) + 0.08 * Math.sin(c * 0.53 + t * 1.1);
      v += (hash(c, side, 7) - 0.5) * 0.25;
      return Math.max(1, Math.min(seamRows - 1, Math.round(v * seamRows)));
    }
    function cell(x, y, bg, fg, txt) {
      ctx.fillStyle = bg; ctx.fillRect(x * cw, y * rh, cw, rh);
      if (txt) { ctx.fillStyle = fg; ctx.fillText(txt, x * cw, y * rh + rh / 2); }
    }
    function seam(t, side) {
      var slot = Math.floor(t * 6), y0 = side ? rows - seamRows - 2 : 0, y1 = side ? rows : seamRows + 2;
      ctx.drawImage(stat, 0, y0 * rh * dpr, W * dpr, (y1 - y0) * rh * dpr, 0, y0 * rh, W, (y1 - y0) * rh);
      var light = side ? botC : topC;
      for (var c = 0; c < cols; c++) {
        var b = boundary(c, t, side);           // rows of light from the outer edge
        var yL0 = side ? rows - b : 0;
        ctx.fillStyle = light; ctx.fillRect(c * cw, yL0 * rh, cw, b * rh);
        for (var d = 0; d < b; d++) {           // sparse dark letters left behind in the light
          var yy = side ? rows - 1 - d : d, p = (d / b);
          if (hash(c, yy, slot) < 0.05 + 0.25 * p * p) { ctx.fillStyle = 'rgba(14,19,16,' + (0.25 + 0.5 * p) + ')'; ctx.fillText(hash(c, yy, slot + 3) < 0.5 ? ch(yy, c) : SCR.charAt(Math.floor(hash(c, yy, slot + 9) * SCR.length)), c * cw, yy * rh + rh / 2); }
        }
        for (var e = 0; e < 3; e++) {          // the edge: inverted blocks and bright letters
          var ye = side ? rows - b - 1 - e : b + e, r = hash(c, ye, slot + e);
          var tx = r < 0.5 ? ch(ye, c) : SCR.charAt(Math.floor(hash(c, ye, slot + 5) * SCR.length));
          if (e === 0 && r < 0.18) cell(c, ye, '#E8EDE6', DARK, tx);
          else if (r < 0.5 - e * 0.14) cell(c, ye, DARK, 'rgba(232,237,230,' + (0.85 - e * 0.25) + ')', tx);
        }
      }
    }
    function sparkle(t) {
      // a few letters in the middle flicker brighter, then settle back
      for (var i = hot.length - 1; i >= 0; i--) {
        var h = hot[i];
        if (t > h.end) { ctx.drawImage(stat, h.x * cw * dpr, h.y * rh * dpr, cw * dpr, rh * dpr, h.x * cw, h.y * rh, cw, rh); hot.splice(i, 1); }
      }
      for (var n = 0; n < 6; n++) {
        var x = Math.floor(Math.random() * cols), y = seamRows + 3 + Math.floor(Math.random() * Math.max(1, rows - 2 * seamRows - 6));
        var green = Math.random() < 0.2;
        cell(x, y, DARK, green ? 'rgba(74,180,74,0.8)' : 'rgba(232,237,230,0.45)', SCR.charAt(Math.floor(Math.random() * SCR.length)));
        hot.push({ x: x, y: y, end: t + 0.4 + Math.random() * 0.9 });
      }
    }
    function frame(now) {
      if (!running) return;
      raf = requestAnimationFrame(frame);
      if (now - last < 70) return;          // about 14 frames a second is plenty for this
      last = now;
      var t = (now - t0) / 1000;
      seam(t, 0); seam(t, 1); sparkle(t);
    }
    function start() { if (running || reduce) return; running = true; raf = requestAnimationFrame(frame); }
    function stop() { running = false; cancelAnimationFrame(raf); }
    if (!build()) return;
    seam(0, 0); seam(0, 1);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) start(); else stop(); }); }, { rootMargin: '100px 0px' }).observe(zone);
    } else start();
    var rt;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () { var was = running; stop(); hot = []; if (build()) { seam((performance.now() - t0) / 1000, 0); seam((performance.now() - t0) / 1000, 1); } if (was) start(); }, 200);
    });
  });
})();

// ================= Motion system =================
// Everything below animates only transform, opacity or small canvases, runs only while on screen,
// and is skipped entirely for people who ask for reduced motion.
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canHover = window.matchMedia('(hover: hover)').matches;
  var hasIO = 'IntersectionObserver' in window;
  if (reduce || !hasIO) return;
  function inZone(el) { return el.closest('.code-zone, [data-map], .page-hero, .p-hero, .sheet, .tabbar, nav'); }

  // ---- 1. Story cards: a pixel field spreads from the pointer on hover ----
  var PAL_LIGHT = ['#E4EEE1', '#DAE8D6', '#D0E2CB', '#EAF2E8', '#C5DBBF', '#E0ECDC'];
  var PAL_GREEN = ['#2E7D32', '#2A7330', '#348539', '#27692B', '#3B8D40', '#24622A'];
  document.querySelectorAll('[data-px]').forEach(function (card) {
    if (!canHover) return;
    var cv, ctx, cols, rows, C = 12, cells, r = 0, target = 0, ox = 0, oy = 0, raf = null, last = 0, maxR = 1;
    var pal = card.classList.contains('on') ? PAL_GREEN : PAL_LIGHT;
    function setup() {
      var b = card.getBoundingClientRect();
      if (!cv) { cv = document.createElement('canvas'); cv.className = 'ps-px'; cv.setAttribute('aria-hidden', 'true'); card.insertBefore(cv, card.firstChild); ctx = cv.getContext('2d'); }
      cols = Math.ceil(b.width / C); rows = Math.ceil(b.height / C);
      cv.width = cols * C; cv.height = rows * C;
      cells = new Array(cols * rows);
      for (var i = 0; i < cells.length; i++) cells[i] = { c: pal[(Math.random() * pal.length) | 0], j: Math.random() * 2.2 };
      maxR = Math.hypot(cols, rows) + 4;
    }
    function draw(now) {
      raf = null;
      var dt = Math.min(64, now - (last || now)); last = now;
      var speed = target > r ? 0.006 : 0.009;           // grow in about half a second, shrink a bit faster
      r += (target - r) * Math.min(1, dt * speed);
      if (Math.abs(target - r) < 0.2) r = target;
      ctx.clearRect(0, 0, cv.width, cv.height);
      if (r > 0) {
        for (var y = 0; y < rows; y++) for (var x = 0; x < cols; x++) {
          var k = y * cols + x, cell = cells[k];
          var d = Math.hypot(x - ox, y - oy) + cell.j + (Math.atan2(y - oy, x - ox) + Math.PI) * 0.55; // a slight spiral to the edge
          if (d < r) {
            if (Math.random() < 0.012) cell.c = pal[(Math.random() * pal.length) | 0];
            ctx.fillStyle = cell.c; ctx.fillRect(x * C, y * C, C, C);
          }
        }
      }
      if (r !== target || target > 0) raf = requestAnimationFrame(target > 0 && r === target ? idle : draw);
    }
    function idle(now) { raf = null; if (now - last > 110) draw(now); else raf = requestAnimationFrame(idle); }
    function enter(e) {
      setup();
      var b = card.getBoundingClientRect();
      var px = e && e.clientX != null ? e.clientX - b.left : b.width / 2, py = e && e.clientY != null ? e.clientY - b.top : b.height / 2;
      ox = px / C; oy = py / C; target = maxR;
      if (!raf) { last = 0; raf = requestAnimationFrame(draw); }
    }
    function leave() { target = 0; if (!raf) { last = 0; raf = requestAnimationFrame(draw); } }
    card.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') enter(e); });
    card.addEventListener('pointerleave', leave);
    card.addEventListener('focus', function () { enter(null); });
    card.addEventListener('blur', leave);
  });

  // ---- 2. Energy fields: colored sections get a slow pixel wave, a pointer glow, and a pixel hand-off as they arrive ----
  var fields = [];
  var specs = [
    ['.band-green', { col: '199,236,196', a: 0.16, edge: '#1B4220' }],
    ['.band-night', { col: '243,213,138', a: 0.14, edge: '#0D110E' }],
    ['.band-blueprint', { col: '143,184,232', a: 0.16, edge: '#0A1930' }],
    ['.cta-band', { col: '255,255,255', a: 0.08, cover: '#0B100C' }],
    ['.ft', { col: '108,197,108', a: 0.10 }]
  ];
  specs.forEach(function (sp) {
    document.querySelectorAll(sp[0]).forEach(function (el) { if (!el.closest('.code-zone')) fields.push(makeField(el, sp[1])); });
  });
  function makeField(el, o) {
    var EDGE = o.edge ? 44 : 0;
    var cv = document.createElement('canvas'); cv.className = 'px-field'; cv.setAttribute('aria-hidden', 'true');
    cv.style.top = -EDGE + 'px'; cv.style.height = 'calc(100% + ' + EDGE + 'px)';
    el.insertBefore(cv, el.firstChild);
    var ctx = cv.getContext('2d');
    var C, cols, rows, W, H, edgeRows, tw = [], born = -1, raf = null, last = 0, on = false, mx = -99, my = -99, coverDone = !o.cover, seed = [];
    var period = 7.5;
    function size() {
      var b = el.getBoundingClientRect();
      C = b.width < 700 ? 16 : 14;
      W = Math.ceil(b.width); H = Math.ceil(b.height) + EDGE;
      cols = Math.ceil(W / C); rows = Math.ceil(H / C); edgeRows = Math.ceil(EDGE / C);
      cv.width = W; cv.height = H;
      seed = new Float32Array(cols * rows);
      for (var i = 0; i < seed.length; i++) seed[i] = Math.random();
    }
    function frame(now) {
      raf = null;
      if (!on) return;
      raf = requestAnimationFrame(frame);
      if (now - last < 66) return;            // about 15 frames a second
      last = now;
      if (born < 0) born = now;
      var t = (now - born) / 1000, age = t;
      ctx.clearRect(0, 0, cv.width, cv.height);
      var span = cols + rows * 1.2 + 24, f = ((t + 1.2) % period) / period * span - 12, w = Math.max(2.2, Math.min(4.5, cols * 0.045));
      for (var y = edgeRows; y < rows; y++) {
        for (var x = 0; x < cols; x++) {
          var k = y * cols + x, d = x + (y - edgeRows) * 1.2 - f, v = 0;
          if (d > -14 && d < 14) v = Math.exp(-(d * d) / (2 * w * w)) * (0.55 + seed[k] * 0.6);
          if (mx > -50) { var dm = Math.hypot(x - mx, y - my); if (dm < 7) v += (1 - dm / 7) * 0.7 * (0.5 + seed[k] * 0.5); }
          if (v > 0.12) {
            var q = Math.min(4, Math.ceil(v * 4)) / 4;  // a few fixed steps keep it pixel-like
            ctx.fillStyle = 'rgba(' + o.col + ',' + (q * o.a).toFixed(3) + ')';
            ctx.fillRect(x * C + 1, y * C + 1, C - 2, C - 2);
          }
        }
      }
      // twinkles
      if (Math.random() < 0.5) tw.push({ k: (Math.random() * cols * (rows - edgeRows)) | 0, e: t + 0.5 + Math.random() });
      for (var i = tw.length - 1; i >= 0; i--) {
        var p = tw[i]; if (t > p.e) { tw.splice(i, 1); continue; }
        var tx = p.k % cols, ty = edgeRows + ((p.k / cols) | 0);
        ctx.fillStyle = 'rgba(' + o.col + ',' + (o.a * 1.6).toFixed(3) + ')';
        ctx.fillRect(tx * C + 1, ty * C + 1, C - 2, C - 2);
      }
      // the arrival: a pixel staircase in the section's color rises past its top edge, then settles
      if (o.edge && age < 1.4) {
        ctx.fillStyle = o.edge;
        for (var ex = 0; ex < cols; ex++) {
          var delay = (ex / cols) * 0.45 + seed[ex] * 0.18, u = Math.max(0, Math.min(1, (age - delay) / 0.75));
          var hgt = Math.round(Math.sin(u * Math.PI) * (1 + seed[ex + cols] * (edgeRows - 1))) ;
          if (hgt > 0) ctx.fillRect(ex * C, (edgeRows - hgt) * C, C, hgt * C);
        }
      }
      // the photo panels open from a cover of pixels
      if (!coverDone) {
        var cu = age / 0.9, any = false;
        ctx.fillStyle = o.cover;
        for (var cy = 0; cy < rows; cy++) for (var cx = 0; cx < cols; cx++) {
          var order = (cx / cols) * 0.55 + seed[cy * cols + cx] * 0.45;
          if (order > cu) { ctx.fillRect(cx * C, cy * C, C, C); any = true; }
        }
        if (!any) coverDone = true;
      }
    }
    function start() { if (on) return; on = true; if (!cols) size(); raf = requestAnimationFrame(frame); }
    function stop() { on = false; if (raf) cancelAnimationFrame(raf); raf = null; }
    if (o.cover) {
      // draw the cover right away if the panel starts below the fold, so it can open when it arrives
      var b0 = el.getBoundingClientRect();
      if (b0.top > window.innerHeight) { size(); ctx.fillStyle = o.cover; ctx.fillRect(0, 0, cv.width, cv.height); } else coverDone = true;
    }
    if (o.edge && el.getBoundingClientRect().top < window.innerHeight) born = 0; // already on screen: skip the arrival
    if (canHover) {
      el.addEventListener('pointermove', function (e) { var b = cv.getBoundingClientRect(); mx = (e.clientX - b.left) / C; my = (e.clientY - b.top) / C; });
      el.addEventListener('pointerleave', function () { mx = my = -99; });
    }
    var io = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) start(); else stop(); }); }, { rootMargin: '0px 0px -10% 0px' });
    io.observe(el);
    return { resize: function () { if (cols) { size(); coverDone = true; } } };
  }
  var rt;
  window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { fields.forEach(function (f) { f.resize(); }); }, 250); });

  // ---- 3. Scroll reveals: headings rise line by line, labels decode, blocks and grids fade up, photos open ----
  var vh = window.innerHeight;
  function below(el) { return el.getBoundingClientRect().top > vh * 0.92; }
  var watch = [];
  // headings: split on <br> into lines that rise
  document.querySelectorAll('.section-h, .cta-band h2').forEach(function (h) {
    if (inZone(h) || !below(h)) return;
    var parts = h.innerHTML.split(/<br\s*\/?>/i), ok = parts.every(function (p) { var o = (p.match(/<[a-z]/gi) || []).length, c = (p.match(/<\//g) || []).length; return o === c; });
    if (!ok) return;
    h.innerHTML = parts.map(function (p, i) { return '<span class="hl"><span class="hl-i" style="--l:' + i + '">' + p + '</span></span>'; }).join('');
    h.classList.add('hl-wait');
    watch.push([h, function () { h.classList.add('hl-go'); h.classList.remove('hl-wait'); }]);
  });
  // labels: letters decode into place
  var GLY = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  document.querySelectorAll('.label').forEach(function (l) {
    if (inZone(l) || !below(l) || l.children.length) return;
    var final = l.textContent;
    watch.push([l, function () {
      var w = l.getBoundingClientRect().width, n = 0, total = 16;
      l.style.display = 'inline-block'; l.style.minWidth = w + 'px'; l.style.whiteSpace = 'nowrap';
      var iv = setInterval(function () {
        n += 1;
        var keep = Math.floor(final.length * n / total);
        l.textContent = final.slice(0, keep) + final.slice(keep).replace(/[^\s]/g, function () { return GLY.charAt((Math.random() * GLY.length) | 0); }).slice(0, Math.max(0, final.length - keep));
        if (n >= total) { clearInterval(iv); l.textContent = final; l.style.display = l.style.minWidth = l.style.whiteSpace = ''; }
      }, 32);
    }]);
  });
  // blocks
  function reveal(el, i) {
    el.classList.add('rv'); if (i) el.style.setProperty('--rv-i', i);
    watch.push([el, function () {
      el.classList.add('in');
      setTimeout(function () { el.classList.remove('rv', 'in'); el.style.removeProperty('--rv-i'); }, 900 + (i || 0) * 70);
    }]);
  }
  document.querySelectorAll('.section-head .section-p, .split-text > p, .split-text > a, .split-text > .ticks, .callout > p, .faq-side > p, .faq-side .faq-ask, .band-text > p, .band-text > .btn-light, .cta-band p, .cta-band .hero-ctas, .cta-band .btn-primary').forEach(function (el) {
    if (inZone(el) || !below(el)) return; reveal(el, 1);
  });
  var kids = ['d-card', 'kit-tile', 'step', 'press-card', 'p-card', 'tile', 'stat-box', 'g-cell', 'path-step', 'price-card', 'xcard', 'ba-card'];
  kids.forEach(function (cls) {
    var byParent = new Map();
    document.querySelectorAll('.' + cls).forEach(function (el) {
      if (inZone(el) || !below(el)) return;
      var p = el.parentElement, ox = getComputedStyle(p).overflowX;
      if (ox === 'auto' || ox === 'scroll') return;   // sideways-scrolling rows: show cards as they are
      var n = byParent.get(p) || 0; byParent.set(p, n + 1);
      reveal(el, Math.min(n, 6));
    });
  });
  document.querySelectorAll('.timeline > li, .band-stats > div').forEach(function (el, i) { var ox = getComputedStyle(el.parentElement).overflowX; if (ox === 'auto' || ox === 'scroll') return; if (!inZone(el) && below(el)) reveal(el, Array.prototype.indexOf.call(el.parentElement.children, el) % 6); });
  // photos open
  document.querySelectorAll('.feat-media .frame, .band-media .frame, .split .frame').forEach(function (f) {
    if (inZone(f) || !below(f)) return;
    f.classList.add('wipe');
    watch.push([f, function () { f.classList.add('in'); setTimeout(function () { f.classList.remove('wipe', 'in'); }, 1200); }]);
  });
  var map = new Map(watch.map(function (w) { return [w[0], w[1]]; }));
  var rio = new IntersectionObserver(function (en) {
    en.forEach(function (e) {
      if (!e.isIntersecting) return;
      var fn = map.get(e.target); rio.unobserve(e.target); if (fn) fn();
    });
  }, { rootMargin: '0px 0px -12% 0px' });
  watch.forEach(function (w) { rio.observe(w[0]); });
})();
