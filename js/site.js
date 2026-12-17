function toggleMenu() { document.body.classList.toggle('nav-mobile-open'); }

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
  fetch('https://formspree.io/f/xaqkzvkp', { method: 'POST', body: new FormData(form), headers: { 'Accept': 'application/json' } })
    .then(function (res) {
      if (!res.ok) throw new Error('Form error');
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
  fetch('https://formspree.io/f/xaqkzvkp', { method: 'POST', body: new FormData(form), headers: { 'Accept': 'application/json' } })
    .then(function (res) {
      if (!res.ok) throw new Error('Form error');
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
