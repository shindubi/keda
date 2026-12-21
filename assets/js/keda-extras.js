/* KEDA site extras: theme switcher, count-up, highlights slider, gallery slideshow, reception player */
(function () {
  'use strict';
  var html = document.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- Theme switcher ---------------- */
  var themeBtns = Array.prototype.slice.call(document.querySelectorAll('[data-theme-btn]'));
  function applyTheme(name) {
    if (!name) name = 'ivory';
    html.setAttribute('data-theme', name);
    themeBtns.forEach(function (b) {
      var on = b.getAttribute('data-theme-btn') === name;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    try { localStorage.setItem('keda-theme', name); } catch (e) {}
  }
  themeBtns.forEach(function (b) {
    b.addEventListener('click', function () { applyTheme(b.getAttribute('data-theme-btn')); });
  });
  var savedTheme = 'ivory';
  try { savedTheme = localStorage.getItem('keda-theme') || 'ivory'; } catch (e) {}
  applyTheme(savedTheme);

  /* ---------------- Count-up stats ---------------- */
  var statEls = Array.prototype.slice.call(document.querySelectorAll('.hero-stats strong'));
  function runCount(el) {
    var raw = el.getAttribute('data-count-target') || el.textContent.trim();
    el.setAttribute('data-count-target', raw);
    var m = raw.match(/^(\d+)(.*)$/);
    if (!m) return;
    var target = parseInt(m[1], 10), suffix = m[2] || '';
    if (reduceMotion || target < 10) { el.textContent = raw; return; }
    var start = null, dur = 1300;
    function tick(t) {
      if (!start) start = t;
      var p = Math.min(1, (t - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(tick); else el.textContent = raw;
    }
    el.textContent = '0' + suffix;
    requestAnimationFrame(tick);
  }
  if ('IntersectionObserver' in window && statEls.length) {
    var statObs = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (en) { if (en.isIntersecting) { runCount(en.target); obs.unobserve(en.target); } });
    }, { threshold: 0.4 });
    statEls.forEach(function (el) { statObs.observe(el); });
  }

  /* ---------------- Highlights slider ---------------- */
  var hl = document.getElementById('highlights');
  if (hl) {
    var track = document.getElementById('hlTrack');
    var slides = Array.prototype.slice.call(track.querySelectorAll('.hl-slide'));
    var dots = document.getElementById('hlDots');
    var idx = 0, timer = null;
    slides.forEach(function (_, i) {
      var d = document.createElement('button');
      d.type = 'button'; d.className = 'hl-dot'; d.setAttribute('role', 'tab');
      d.setAttribute('aria-label', 'Highlight ' + (i + 1));
      d.addEventListener('click', function () { go(i); restart(); });
      dots.appendChild(d);
    });
    function go(i) {
      idx = (i + slides.length) % slides.length;
      var rtl = html.dir === 'rtl';
      track.style.transform = 'translateX(' + ((rtl ? 1 : -1) * idx * 100) + '%)';
      Array.prototype.slice.call(dots.children).forEach(function (d, k) {
        d.classList.toggle('active', k === idx);
        d.setAttribute('aria-selected', k === idx ? 'true' : 'false');
      });
      slides.forEach(function (s, k) { s.classList.toggle('is-active', k === idx); });
    }
    function restart() {
      if (timer) clearInterval(timer);
      if (reduceMotion) return;
      timer = setInterval(function () { if (!document.hidden) go(idx + 1); }, 5500);
    }
    document.getElementById('hlPrev').addEventListener('click', function () { go(idx - 1); restart(); });
    document.getElementById('hlNext').addEventListener('click', function () { go(idx + 1); restart(); });
    hl.addEventListener('mouseenter', function () { if (timer) clearInterval(timer); });
    hl.addEventListener('mouseleave', restart);
    hl.addEventListener('focusin', function () { if (timer) clearInterval(timer); });
    hl.addEventListener('focusout', restart);
    document.addEventListener('keda-langchange', function () { go(idx); });
    go(0); restart();
  }

  /* ---------------- Gallery slideshow (uses lightbox) ---------------- */
  var ssBtn = document.getElementById('gallerySlideshow');
  var ssTimer = null;
  function stopSlideshow() { if (ssTimer) { clearInterval(ssTimer); ssTimer = null; } }
  if (ssBtn) {
    ssBtn.addEventListener('click', function () {
      var first = document.querySelector('.g-item');
      if (!first) return;
      first.click();
      stopSlideshow();
      if (!reduceMotion) {
        ssTimer = setInterval(function () {
          var lb = document.getElementById('lightbox');
          if (!lb || !lb.classList.contains('open')) { stopSlideshow(); return; }
          if (!document.hidden) document.getElementById('lbNext').click();
        }, 3800);
      }
    });
    var lbCloseBtn = document.getElementById('lbClose');
    if (lbCloseBtn) lbCloseBtn.addEventListener('click', stopSlideshow);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') stopSlideshow(); });
  }

  /* ---------------- Reception floating player ---------------- */
  var RP = {
    ko: { src: 'assets/audio/keda_reception_ko.mp3?v=20261221d', title: 'KEDA 10년 브리핑 · 4분 55초', label: 'KEDA 10년 브리핑 음성 안내' },
    en: { src: 'assets/audio/keda_reception_en.mp3?v=20261221d', title: 'KEDA · 10 Years in Brief · 4:56', label: 'KEDA 10-year briefing audio guide' },
    ar: { src: 'assets/audio/keda_reception_ar.mp3?v=20261221d', title: 'KEDA — ملخص عشر سنوات · 4:55', label: 'الدليل الصوتي لعشر سنوات من KEDA' }
  };
  var rp = document.getElementById('receptionPlayer');
  if (rp) {
    var rpAudio = document.getElementById('rpAudio');
    var rpPlay = document.getElementById('rpPlay');
    var rpTitle = document.getElementById('rpTitle');
    var rpBar = document.getElementById('rpBar');
    var rpClose = document.getElementById('rpClose');
    var rpLang = 'ko';
    function rpApplyLang(lang) {
      rpLang = RP[lang] ? lang : 'ko';
      var cfg = RP[rpLang];
      var wasPlaying = !rpAudio.paused;
      rpAudio.pause();
      rpAudio.setAttribute('src', cfg.src);
      rpAudio.load();
      rpTitle.textContent = cfg.title;
      rp.setAttribute('aria-label', cfg.label);
      rpPlay.setAttribute('aria-label', cfg.label);
      rp.classList.remove('playing');
      if (wasPlaying && !reduceMotion) { /* keep stopped after language change */ }
      rpBar.style.width = '0%';
    }
    rpPlay.addEventListener('click', function () {
      if (rpAudio.paused) {
        var pr = rpAudio.play();
        if (pr && pr.catch) pr.catch(function () {});
      } else { rpAudio.pause(); }
    });
    rpAudio.addEventListener('play', function () { rp.classList.add('playing'); });
    rpAudio.addEventListener('pause', function () { rp.classList.remove('playing'); });
    rpAudio.addEventListener('ended', function () { rp.classList.remove('playing'); rpBar.style.width = '100%'; });
    rpAudio.addEventListener('timeupdate', function () {
      if (rpAudio.duration && isFinite(rpAudio.duration)) {
        rpBar.style.width = Math.min(100, (rpAudio.currentTime / rpAudio.duration) * 100) + '%';
      }
    });
    rpClose.addEventListener('click', function () { rpAudio.pause(); rp.classList.add('is-hidden'); });
    rpApplyLang(html.lang || 'ko');
    document.addEventListener('keda-langchange', function (e) { rpApplyLang(e.detail && e.detail.lang); });
  }
})();
