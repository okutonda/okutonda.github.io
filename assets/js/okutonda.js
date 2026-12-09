/* ==========================================================================
   OKUTONDA Technologies — Comportamento partilhado
   Depende de: Bootstrap 5.3 (bundle) e anime.js v4 (UMD, global `anime`).
   Ambos carregados com `defer` antes deste ficheiro.

   Princípios
   - Melhoria progressiva: sem JS ou sem anime.js, todo o conteúdo é visível.
   - prefers-reduced-motion: nenhuma animação decorativa é executada.
   - Cursor, botões magnéticos e tilt 3D só em dispositivos com rato preciso.
   - Todas as animações usam apenas transform e opacity.
   - Durações e curvas lidas dos tokens CSS (--dur-*, --ease-out).
   ========================================================================== */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var A = window.anime || null;
  var hasAnime = !!(A && A.animate && A.createTimeline);

  var media = function (q) { return window.matchMedia(q).matches; };
  var reduced = media('(prefers-reduced-motion: reduce)');
  var finePointer = media('(hover: hover) and (pointer: fine)');
  var motionOn = function () { return root.classList.contains('has-motion') && !reduced; };

  /* ---- Tokens de movimento (fonte: tokens.css) -------------------------- */
  var styles = getComputedStyle(root);
  var token = function (name, fallback) {
    var v = parseFloat(styles.getPropertyValue(name));
    return isNaN(v) ? fallback : v;
  };
  var MOTION = {
    fast: token('--dur-fast', 150),
    base: token('--dur-base', 250),
    slow: token('--dur-slow', 400),
    reveal: token('--dur-reveal', 700),
    distance: token('--reveal-distance', 24),
    stagger: 80,
    ease: hasAnime && A.cubicBezier ? A.cubicBezier(0.16, 1, 0.3, 1) : 'outExpo'
  };

  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); };
  var clamp = function (v, min, max) { return Math.min(max, Math.max(min, v)); };
  var clearInline = function (els) {
    (Array.isArray(els) ? els : [els]).forEach(function (el) {
      el.style.removeProperty('opacity');
      el.style.removeProperty('transform');
    });
  };


  /* ======================================================================
     TEMA (escuro por defeito, claro opcional)
     ====================================================================== */
  function initTheme() {
    var meta = doc.querySelector('meta[name="theme-color"]');
    var stored = null;
    try { stored = localStorage.getItem('okt-theme'); } catch (e) { /* armazenamento indisponível */ }

    function apply(theme, persist) {
      root.setAttribute('data-bs-theme', theme);
      if (meta) meta.setAttribute('content', getComputedStyle(root).getPropertyValue('--color-bg').trim());
      $$('[data-theme-toggle]').forEach(function (btn) {
        btn.setAttribute('aria-label', theme === 'light' ? 'Mudar para o modo escuro' : 'Mudar para o modo claro');
        btn.setAttribute('title', btn.getAttribute('aria-label'));
      });
      if (persist) {
        try { localStorage.setItem('okt-theme', theme); } catch (e) { /* ignora */ }
      }
    }

    apply(root.getAttribute('data-bs-theme') || 'dark', false);

    doc.addEventListener('click', function (e) {
      if (!e.target.closest('[data-theme-toggle]')) return;
      apply(root.getAttribute('data-bs-theme') === 'light' ? 'dark' : 'light', true);
      stored = true;
    });

    // Sem escolha explícita, acompanha o sistema operativo
    var sys = window.matchMedia('(prefers-color-scheme: light)');
    var onSys = function (ev) { if (!stored) apply(ev.matches ? 'light' : 'dark', false); };
    if (sys.addEventListener) sys.addEventListener('change', onSys);
  }


  /* ======================================================================
     NAVEGAÇÃO: estado no scroll, voltar ao topo, scrollspy, menu móvel
     ====================================================================== */
  function initNav() {
    var nav = doc.querySelector('.site-nav');
    var toTop = doc.querySelector('[data-back-to-top]');
    var ticking = false;

    function update() {
      var y = window.scrollY;
      if (nav) nav.classList.toggle('is-scrolled', y > 24);
      if (toTop) toTop.classList.toggle('is-visible', y > 600);
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { window.requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
    update();

    if (toTop) {
      toTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
        var brand = doc.querySelector('.site-nav .brand');
        if (brand) brand.focus({ preventScroll: true });
      });
    }
  }

  function initScrollSpy() {
    var links = $$('[data-spy] a[href^="#"]');
    if (!links.length || !('IntersectionObserver' in window)) return;

    var targets = [];
    links.forEach(function (a) {
      var el = doc.getElementById(a.getAttribute('href').slice(1));
      if (el && targets.indexOf(el) === -1) targets.push(el);
    });

    function setActive(id) {
      links.forEach(function (a) {
        var on = a.getAttribute('href') === '#' + id;
        a.classList.toggle('active', on);
        if (on) a.setAttribute('aria-current', 'location');
        else a.removeAttribute('aria-current');
      });
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) setActive(en.target.id); });
    }, { rootMargin: '-40% 0px -55% 0px' });
    targets.forEach(function (t) { io.observe(t); });
  }

  // Fecha o menu móvel antes de saltar para a âncora (o Bootstrap bloqueia o scroll enquanto está aberto)
  function initOffcanvas() {
    var panel = doc.getElementById('menu');
    if (!panel || !window.bootstrap) return;

    panel.addEventListener('click', function (e) {
      var a = e.target.closest('a[href*="#"]');
      if (!a) return;
      var hash = a.hash;
      var samePage = a.pathname === window.location.pathname;
      var target = samePage && hash ? doc.querySelector(hash) : null;
      if (!target) return;

      e.preventDefault();
      panel.addEventListener('hidden.bs.offcanvas', function () {
        target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
        if (window.history.replaceState) window.history.replaceState(null, '', hash);
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      }, { once: true });
      window.bootstrap.Offcanvas.getOrCreateInstance(panel).hide();
    });
  }


  /* ======================================================================
     PRÉ-CARREGAMENTO (só na 1.ª visita da sessão; ver <head>)
     ====================================================================== */
  function hidePreloader(done) {
    var pl = doc.querySelector('.preloader');
    if (!pl || !root.classList.contains('show-preloader')) { done(); return; }
    try { sessionStorage.setItem('okt-intro', '1'); } catch (e) { /* ignora */ }
    window.setTimeout(function () {
      pl.classList.add('is-done');
      window.setTimeout(function () { root.classList.remove('show-preloader'); }, MOTION.slow);
      done();
    }, 350);
  }


  /* ======================================================================
     HERO — timeline de entrada
     ====================================================================== */
  function initHero() {
    var items = $$('[data-hero-item]');
    if (!items.length) return;

    if (!motionOn() || !hasAnime) {
      items.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }

    var tl = A.createTimeline({
      defaults: { duration: MOTION.reveal + 200, ease: MOTION.ease },
      onComplete: function () {
        items.forEach(function (el) { el.classList.add('is-in'); });
        clearInline(items);
      }
    });

    tl.add(items, {
      opacity: [0, 1],
      translateY: [MOTION.distance, 0],
      delay: A.stagger(MOTION.stagger + 20)
    }, 100);

    var nodes = $$('.hub__node');
    if (nodes.length) {
      tl.add(nodes, {
        opacity: [0, 1],
        scale: [0.85, 1],
        duration: MOTION.reveal,
        delay: A.stagger(MOTION.stagger)
      }, '-=600');
    }

    var bars = $$('.mock-dash__chart span');
    if (bars.length) {
      tl.add(bars, {
        scaleY: [0, 1],
        duration: MOTION.reveal,
        delay: A.stagger(60)
      }, '-=700');
    }
  }


  /* ======================================================================
     REVELAÇÃO NO SCROLL
     [data-reveal]        → o próprio elemento
     [data-reveal-group]  → os filhos directos, em cascata
     ====================================================================== */
  function initReveals() {
    var items = $$('[data-reveal], [data-reveal-group]');
    if (!items.length) return;

    if (!motionOn() || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }
    if (!hasAnime) root.classList.add('reveal-fallback');

    function reveal(el) {
      if (!hasAnime) { el.classList.add('is-in'); return; }
      var group = el.hasAttribute('data-reveal-group');
      var targets = group ? Array.prototype.slice.call(el.children) : [el];
      var start = parseInt(el.getAttribute('data-reveal-delay') || '0', 10);

      A.animate(targets, {
        opacity: [0, 1],
        translateY: [MOTION.distance, 0],
        duration: MOTION.reveal,
        ease: MOTION.ease,
        delay: group ? A.stagger(MOTION.stagger, { start: start }) : start,
        onComplete: function () {
          el.classList.add('is-in');
          clearInline(targets);
        }
      });
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        reveal(en.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

    items.forEach(function (el) { io.observe(el); });
  }


  /* ======================================================================
     CONTADORES  <span data-count-to="80"><span data-count-value>80</span>%</span>
     O HTML já contém o valor final (correcto sem JS).
     ====================================================================== */
  function initCounters() {
    var els = $$('[data-count-to]');
    if (!els.length || !motionOn() || !hasAnime || !('IntersectionObserver' in window)) return;

    var fmt = new Intl.NumberFormat('pt-AO');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        var out = en.target.querySelector('[data-count-value]') || en.target;
        var to = parseFloat(en.target.getAttribute('data-count-to'));
        var state = { v: 0 };
        A.animate(state, {
          v: to,
          duration: 1600,
          ease: 'outExpo',
          onUpdate: function () { out.textContent = fmt.format(Math.round(state.v)); }
        });
      });
    }, { threshold: 0.6 });

    els.forEach(function (el) {
      var out = el.querySelector('[data-count-value]') || el;
      out.textContent = '0';
      io.observe(el);
    });
  }


  /* ======================================================================
     BOTÕES MAGNÉTICOS  [data-magnetic]
     ====================================================================== */
  function initMagnetic() {
    if (!motionOn() || !finePointer || !hasAnime || !A.createAnimatable) return;

    $$('[data-magnetic]').forEach(function (el) {
      var anim = A.createAnimatable(el, { translateX: MOTION.slow, translateY: MOTION.slow, ease: 'out(3)' });
      var rect = null;
      var MAX = 6;

      el.addEventListener('pointerenter', function () { rect = el.getBoundingClientRect(); });
      el.addEventListener('pointermove', function (e) {
        if (!rect) return;
        anim.translateX(clamp((e.clientX - rect.left - rect.width / 2) * 0.25, -MAX, MAX));
        anim.translateY(clamp((e.clientY - rect.top - rect.height / 2) * 0.35, -MAX, MAX));
      });
      el.addEventListener('pointerleave', function () {
        rect = null;
        anim.translateX(0);
        anim.translateY(0);
      });
    });
  }


  /* ======================================================================
     TILT 3D  [data-tilt="4"] (graus máximos; contentor com .tilt-scope)
     ====================================================================== */
  function initTilt() {
    if (!motionOn() || !finePointer || !hasAnime || !A.createAnimatable) return;

    $$('[data-tilt]').forEach(function (el) {
      var max = parseFloat(el.getAttribute('data-tilt')) || 4;
      var anim = A.createAnimatable(el, { rotateX: MOTION.slow + 100, rotateY: MOTION.slow + 100, ease: 'out(3)' });
      var rect = null;

      el.addEventListener('pointerenter', function () { rect = el.getBoundingClientRect(); });
      el.addEventListener('pointermove', function (e) {
        if (!rect) return;
        var px = (e.clientX - rect.left) / rect.width - 0.5;
        var py = (e.clientY - rect.top) / rect.height - 0.5;
        anim.rotateY(px * max * 2);
        anim.rotateX(-py * max * 2);
      });
      el.addEventListener('pointerleave', function () {
        rect = null;
        anim.rotateX(0);
        anim.rotateY(0);
      });
    });
  }


  /* ======================================================================
     CURSOR PERSONALIZADO — anel que segue o rato (cursor nativo mantém-se)
     ====================================================================== */
  function initCursor() {
    if (!motionOn() || !finePointer || !hasAnime || !A.createAnimatable) return;

    var ring = doc.createElement('div');
    ring.className = 'cursor-ring';
    ring.setAttribute('aria-hidden', 'true');
    ring.innerHTML = '<span class="cursor-ring__inner"></span>';
    doc.body.appendChild(ring);

    var anim = A.createAnimatable(ring, { translateX: MOTION.base + 100, translateY: MOTION.base + 100, ease: 'out(3)' });
    var interactive = 'a, button, input, select, textarea, label, summary, [role="tab"]';

    window.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      if (!root.classList.contains('has-cursor')) root.classList.add('has-cursor');
      anim.translateX(e.clientX);
      anim.translateY(e.clientY);
    }, { passive: true });

    doc.addEventListener('pointerover', function (e) {
      ring.classList.toggle('is-active', !!e.target.closest(interactive));
    });
    root.addEventListener('pointerleave', function () { ring.classList.add('is-hidden'); });
    root.addEventListener('pointerenter', function () { ring.classList.remove('is-hidden'); });
  }


  /* ======================================================================
     ANIMAÇÕES SVG (SMIL) — param com prefers-reduced-motion
     ====================================================================== */
  function initSvgMotion() {
    if (!reduced) return;
    $$('svg[data-smil]').forEach(function (svg) {
      if (svg.pauseAnimations) svg.pauseAnimations();
    });
  }


  /* ======================================================================
     FORMULÁRIOS DE PEDIDO  <form data-lead-form action="salvar-pedido.php">
     ====================================================================== */
  function initForms() {
    $$('form[data-lead-form]').forEach(function (form) {
      var status = form.querySelector('.form-status');
      var submit = form.querySelector('[type="submit"]');
      var fields = form.querySelector('[data-form-fields]');
      var success = form.querySelector('[data-form-success]');
      var label = submit ? submit.innerHTML : '';

      function setStatus(msg, kind) {
        if (!status) return;
        status.textContent = msg;
        status.classList.toggle('is-success', kind === 'success');
        status.classList.toggle('is-error', kind === 'error');
      }
      function busy(on) {
        if (!submit) return;
        submit.disabled = on;
        submit.setAttribute('aria-busy', on ? 'true' : 'false');
        submit.innerHTML = on ? 'A enviar…' : label;
      }

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!form.checkValidity()) {
          form.classList.add('was-validated');
          setStatus('Verifique os campos assinalados.', 'error');
          var first = form.querySelector(':invalid');
          if (first) first.focus();
          return;
        }

        busy(true);
        setStatus('', null);

        fetch(form.getAttribute('action'), {
          method: 'POST',
          body: new FormData(form),
          headers: { Accept: 'application/json' }
        })
          .then(function (res) {
            return res.json().catch(function () { throw new Error('Resposta inválida'); });
          })
          .then(function (data) {
            if (data && data.sucesso) {
              form.reset();
              form.classList.remove('was-validated');
              if (fields && success) {
                fields.hidden = true;
                success.hidden = false;
                success.focus();
              } else {
                setStatus('Recebemos o seu pedido. Entraremos em contacto brevemente.', 'success');
              }
            } else {
              setStatus((data && data.erro) || 'Não foi possível enviar o pedido. Tente novamente.', 'error');
            }
          })
          .catch(function () {
            setStatus('Não foi possível ligar ao servidor. Tente novamente ou fale connosco pelo WhatsApp.', 'error');
          })
          .then(function () { busy(false); });
      });

      var again = form.querySelector('[data-form-reset]');
      if (again && fields && success) {
        again.addEventListener('click', function () {
          success.hidden = true;
          fields.hidden = false;
          var firstField = fields.querySelector('input, select, textarea');
          if (firstField) firstField.focus();
        });
      }
    });
  }


  /* ======================================================================
     AMPLIAR IMAGEM (modal Bootstrap #lightbox)
     Botões: data-bs-toggle="modal" data-bs-target="#lightbox"
             data-lightbox-src="…" data-lightbox-title="…"
     ====================================================================== */
  function initLightbox() {
    var modal = doc.getElementById('lightbox');
    if (!modal) return;
    var img = modal.querySelector('img');
    var title = modal.querySelector('.modal-title');

    modal.addEventListener('show.bs.modal', function (e) {
      var trigger = e.relatedTarget;
      if (!trigger) return;
      img.src = trigger.getAttribute('data-lightbox-src');
      img.alt = trigger.getAttribute('data-lightbox-title') || '';
      title.textContent = trigger.getAttribute('data-lightbox-title') || '';
    });
  }


  /* ---- Ano corrente no rodapé ------------------------------------------ */
  function initYear() {
    var y = String(new Date().getFullYear());
    $$('[data-year]').forEach(function (el) { el.textContent = y; });
  }


  /* ======================================================================
     ARRANQUE
     ====================================================================== */
  window.OKT_READY = true;

  initTheme();
  initYear();
  initNav();
  initScrollSpy();
  initOffcanvas();
  initForms();
  initLightbox();
  initSvgMotion();

  if (motionOn() && !hasAnime) root.classList.add('reveal-fallback');

  hidePreloader(function () {
    initHero();
    initReveals();
    initCounters();
  });
  /* Botões magnéticos, tilt 3D e cursor personalizado: removidos na direcção editorial
     (movimento só onde explica algo). As funções ficam definidas mas não arrancam. */
})();
