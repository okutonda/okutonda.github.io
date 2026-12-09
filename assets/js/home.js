/* OKUTONDA — página inicial. Sem dependências.
   Movimento só onde explica algo: entrada do hero, revelação ao scroll,
   progresso da metodologia, foco no índice de produtos. */
(function () {
  'use strict';
  var d = document, w = window;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var reduce = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Ano no rodapé ---- */
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---- Título do hero: palavra a palavra ---- */
  $$('[data-split]').forEach(function (el) {
    if (reduce) return;
    var words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = words.map(function (word, i) {
      return '<span class="w" aria-hidden="true"><span style="--i:' + i + '">' + word + '</span></span>';
    }).join(' ');
  });

  /* ---- Revelações ---- */
  var targets = $$('[data-reveal], [data-rise], [data-stagger], [data-split]');
  function show(el) { el.classList.add('in'); }
  if (reduce || !('IntersectionObserver' in w)) {
    targets.forEach(show);
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { show(e.target); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    targets.forEach(function (el) { io.observe(el); });
    // Rede de segurança: nada fica escondido se o observador falhar.
    setTimeout(function () { targets.forEach(show); }, 4000);
  }

  /* ---- Navegação: sólida após o hero, esconde a descer, mostra a subir ---- */
  var nav = $('[data-nav]');
  var lastY = w.scrollY, ticking = false;
  function onScroll() {
    var y = w.scrollY;
    nav.classList.toggle('is-solid', y > 24);
    var menuOpen = !$('[data-menu]').hidden;
    nav.classList.toggle('is-hidden', !menuOpen && y > 240 && y > lastY + 4);
    if (y < lastY - 4 || y < 240) nav.classList.remove('is-hidden');
    lastY = y;
    timelineProgress();
    ticking = false;
  }
  w.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; w.requestAnimationFrame(onScroll); }
  }, { passive: true });

  /* ---- Ligação activa por secção ---- */
  var spyLinks = $$('[data-spy] a');
  var sections = spyLinks.map(function (a) { return $(a.getAttribute('href')); });
  if ('IntersectionObserver' in w) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        spyLinks.forEach(function (a) {
          a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { if (s) spy.observe(s); });
  }

  /* ---- Menu móvel ---- */
  var toggle = $('[data-menu-toggle]'), menu = $('[data-menu]');
  function setMenu(open) {
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    d.body.style.overflow = open ? 'hidden' : '';
    if (open) nav.classList.remove('is-hidden');
  }
  toggle.addEventListener('click', function () { setMenu(menu.hidden); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  d.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !menu.hidden) { setMenu(false); toggle.focus(); }
  });
  w.matchMedia('(min-width: 1024px)').addEventListener('change', function (e) { if (e.matches) setMenu(false); });

  /* ---- Metodologia: a linha avança com a leitura ---- */
  var timeline = $('[data-timeline]');
  var steps = timeline ? $$('li', timeline) : [];
  function timelineProgress() {
    if (!timeline) return;
    var r = timeline.getBoundingClientRect();
    var mark = w.innerHeight * 0.55;
    var p = Math.min(1, Math.max(0, (mark - r.top) / r.height));
    timeline.style.setProperty('--progress', p.toFixed(3));
    steps.forEach(function (li) {
      li.classList.toggle('is-reached', li.getBoundingClientRect().top < mark);
    });
  }

  /* ---- Índice de produtos: o resto recua quando se aponta a uma linha ---- */
  var index = $('[data-index]');
  if (index) {
    index.addEventListener('pointerover', function (e) {
      if (e.pointerType === 'touch') return;
      index.classList.toggle('is-hovering', !!e.target.closest('.index__row'));
    });
    index.addEventListener('pointerleave', function () { index.classList.remove('is-hovering'); });
    index.addEventListener('focusin', function () { index.classList.add('is-hovering'); });
    index.addEventListener('focusout', function () { index.classList.remove('is-hovering'); });
  }

  /* ---- Formulário de pedido ---- */
  $$('form[data-lead-form]').forEach(function (form) {
    var status = $('.form__status', form);
    var submit = $('button[type="submit"]', form);
    function say(msg, kind) {
      status.textContent = msg;
      status.classList.toggle('is-success', kind === 'success');
      status.classList.toggle('is-error', kind === 'error');
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true, first = null;
      $$('input[required]', form).forEach(function (input) {
        var valid = input.checkValidity() && input.value.trim() !== '';
        input.closest('.field').classList.toggle('is-invalid', !valid);
        input.setAttribute('aria-invalid', String(!valid));
        if (!valid) { ok = false; first = first || input; }
      });
      if (!ok) { say('Verifique os campos assinalados.', 'error'); first.focus(); return; }

      submit.disabled = true;
      say('A enviar…');
      fetch(form.getAttribute('action'), { method: 'POST', body: new FormData(form), headers: { 'Accept': 'application/json' } })
        .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (res) {
          if (res.ok && res.j && res.j.sucesso) {
            form.reset();
            say('Recebemos o seu pedido. Entraremos em contacto brevemente.', 'success');
          } else {
            say((res.j && res.j.erro) || 'Não foi possível enviar. Tente novamente ou fale connosco pelo WhatsApp.', 'error');
          }
        })
        .catch(function () { say('Não foi possível enviar. Tente novamente ou fale connosco pelo WhatsApp.', 'error'); })
        .then(function () { submit.disabled = false; });
    });
    $$('input[required]', form).forEach(function (input) {
      input.addEventListener('input', function () {
        if (input.checkValidity()) { input.closest('.field').classList.remove('is-invalid'); input.setAttribute('aria-invalid', 'false'); }
      });
    });
  });

  onScroll();
})();
