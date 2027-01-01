/* ==========================================================================
   KEDA E-Book / Flipbook widget — vanilla JS (no dependencies)
   Usage:
     <div class="keda-book" data-lang="ko" data-page="1" data-img-base="../"
          data-pdf-base="../pdf/"></div>
     <script src="keda-ebook.js"></script>
   API: window.KEDA_BOOK.{next, prev, go(n), setLang(lang), state()}
   ========================================================================== */
(function () {
  'use strict';

  var LANGS = ['ko', 'en', 'ar'];
  var PDF_CODE = { ko: 'KO', en: 'EN', ar: 'AR' };
  var STR = {
    ko: { hint: '클릭해서 넘겨 보기', pdf: 'PDF 다운로드', full: '전체화면', exit: '화면 복귀', first: '처음으로', firstAria: '첫 페이지로 돌아가기', label: 'KEDA 소개 전자북', next: '다음 쪽', prev: '이전 쪽', sndOff: '페이지 넘김 소리 끄기', sndOn: '페이지 넘김 소리 켜기' },
    en: { hint: 'Click to turn the page', pdf: 'Download PDF', full: 'Fullscreen', exit: 'Exit fullscreen', first: 'First page', firstAria: 'Back to the first page', label: 'KEDA Introduction e-book', next: 'Next page', prev: 'Previous page', sndOff: 'Turn page-turn sound off', sndOn: 'Turn page-turn sound on' },
    ar: { hint: 'انقر لقلب الصفحة', pdf: 'تحميل PDF', full: 'ملء الشاشة', exit: 'إنهاء ملء الشاشة', first: 'الأولى', firstAria: 'العودة إلى الصفحة الأولى', label: 'الكتاب الإلكتروني لتعريف KEDA', next: 'الصفحة التالية', prev: 'الصفحة السابقة', sndOff: 'إيقاف صوت قلب الصفحات', sndOn: 'تشغيل صوت قلب الصفحات' }
  };
  var TABS = [['ko', '한국어'], ['en', 'English'], ['ar', 'العربية']];

  var CHEV_L = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
  var CHEV_R = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>';
  var ICO_FULL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
  var ICO_PDF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m0 0l-4-4m4 4l4-4M4 19h16"/></svg>';
  var ICO_SND_ON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a4.5 4.5 0 0 1 0 7"/><path d="M18.6 5.4a8.5 8.5 0 0 1 0 13.2"/></svg>';
  var ICO_SND_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H3v6h3l5 4V5z"/><path d="M16 9l5 6M21 9l-5 6"/></svg>';
  /* ↺ — return to the first page */
  var ICO_FIRST = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 12a8.5 8.5 0 1 0 2.5-6"/><path d="M3.5 3.5V8H8"/></svg>';

  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function Kid(el) {
    this.el = el;
    this.total = parseInt(el.dataset.pages || '32', 10);
    this.lang = LANGS.indexOf(el.dataset.lang) >= 0 ? el.dataset.lang : 'ko';
    this.page = Math.min(this.total, Math.max(1, parseInt(el.dataset.page || '1', 10)));
    this.imgBase = el.dataset.imgBase || '../';
    this.pdfBase = el.dataset.pdfBase || '../pdf/';
    this.pdfPrefix = el.dataset.pdfPrefix || 'KEDA_Introduction_';
    this.pdfSuffix = el.dataset.pdfSuffix || '_20260519.pdf';
    this.imgVer = el.dataset.imgVer || '';      /* optional cache-buster for page images */
    this.soundOn = true;
    try { if (window.localStorage && localStorage.getItem('keda-book-snd') === '0') this.soundOn = false; } catch (e) {}
    this.actx = null;
    this.flipping = false;
    this.reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this._build();
    this._bind();
    this._applyLang(true);
    this._showPage();
    this._preload();
  }

  Kid.prototype.dir = function () { return this.lang === 'ar' ? 'rtl' : 'ltr'; };
  Kid.prototype.url = function (lang, n) { return this.imgBase + lang + '/' + pad2(n) + '.webp' + (this.imgVer ? ('?v=' + this.imgVer) : ''); };
  Kid.prototype.pdfUrl = function () { return this.pdfBase + this.pdfPrefix + PDF_CODE[this.lang] + this.pdfSuffix; };

  /* ------------------------------------------------------------------ DOM */
  Kid.prototype._build = function () {
    var el = this.el, total = this.total;
    el.innerHTML =
      '<div class="kb-toolbar">' +
        '<div class="kb-tabs" role="tablist" aria-label="Language"></div>' +
        '<div class="kb-actions">' +
          '<button type="button" class="kb-btn kb-first" disabled><span class="kb-ico">' + ICO_FIRST + '</span><span class="kb-txt"></span></button>' +
          '<a class="kb-btn kb-pdf" download><span class="kb-ico">' + ICO_PDF + '</span><span class="kb-txt"></span></a>' +
          '<button type="button" class="kb-btn kb-snd" aria-pressed="true"><span class="kb-ico kb-ico-on">' + ICO_SND_ON + '</span><span class="kb-ico kb-ico-off">' + ICO_SND_OFF + '</span></button>' +
          '<button type="button" class="kb-btn kb-fs"><span class="kb-ico">' + ICO_FULL + '</span><span class="kb-txt"></span></button>' +
        '</div>' +
      '</div>' +
      '<div class="kb-stage" tabindex="0" role="region" aria-label="KEDA e-book">' +
        '<div class="kb-viewport">' +
          '<div class="kb-static kb-under"><img alt="" draggable="false"></div>' +
          '<div class="kb-cast left"></div><div class="kb-cast right"></div>' +
          '<div class="kb-static kb-base"><img alt="" draggable="false"></div>' +
          '<div class="kb-spine left"></div><div class="kb-spine right"></div>' +
          '<div class="kb-leaf">' +
            '<div class="kb-face kb-front"><img alt="" draggable="false"></div>' +
            '<div class="kb-face kb-back"></div>' +
          '</div>' +
          '<div class="kb-sheen"></div>' +
          '<button type="button" class="kb-arrow kb-prev" aria-label="Previous page">' + CHEV_L + '</button>' +
          '<button type="button" class="kb-arrow kb-next" aria-label="Next page">' + CHEV_R + '</button>' +
          '<button type="button" class="kb-curl" aria-label="Next page"><span class="kb-curl-under" aria-hidden="true"></span><span class="kb-curl-flap" aria-hidden="true"></span></button>' +
          '<button type="button" class="kb-restart"><span class="kb-ico">' + ICO_FIRST + '</span><span class="kb-txt"></span></button>' +
          '<div class="kb-hint"><span class="kb-hint-txt"></span><span class="kb-hint-ico">&#10148;</span></div>' +
        '</div>' +
      '</div>' +
      '<div class="kb-footer">' +
        '<span class="kb-count" aria-live="polite">1 / ' + total + '</span>' +
        '<input class="kb-slider" type="range" min="1" max="' + total + '" step="1" value="1" aria-label="Page">' +
      '</div>';

    var q = function (s) { return el.querySelector(s); };
    this.$tabs = q('.kb-tabs');
    this.$pdf = q('.kb-pdf'); this.$fs = q('.kb-fs'); this.$snd = q('.kb-snd');
    this.$curl = q('.kb-curl');
    this.$first = q('.kb-first'); this.$restart = q('.kb-restart');
    this.$stage = q('.kb-stage'); this.$vp = q('.kb-viewport');
    this.$base = q('.kb-base'); this.$baseImg = q('.kb-base img');
    this.$under = q('.kb-under'); this.$underImg = q('.kb-under img');
    this.$leaf = q('.kb-leaf'); this.$frontImg = q('.kb-front img');
    this.$sheen = q('.kb-sheen');
    this.$castL = q('.kb-cast.left'); this.$castR = q('.kb-cast.right');
    this.$spineL = q('.kb-spine.left'); this.$spineR = q('.kb-spine.right');
    this.$prev = q('.kb-prev'); this.$next = q('.kb-next');
    this.$hint = q('.kb-hint'); this.$hintTxt = q('.kb-hint-txt');
    this.$count = q('.kb-count'); this.$slider = q('.kb-slider');

    /* language tabs */
    var html = '';
    for (var i = 0; i < TABS.length; i++) {
      html += '<button type="button" class="kb-tab" role="tab" data-lang="' + TABS[i][0] + '" aria-selected="false">' + TABS[i][1] + '</button>';
    }
    this.$tabs.innerHTML = html;
  };

  /* ---------------------------------------------------------------- events */
  Kid.prototype._bind = function () {
    var self = this;

    this.$tabs.addEventListener('click', function (e) {
      var b = e.target.closest('.kb-tab');
      if (b) self.setLang(b.dataset.lang);
    });

    this.$prev.addEventListener('click', function (e) { e.stopPropagation(); self.prev(); });
    this.$next.addEventListener('click', function (e) { e.stopPropagation(); self.next(); });

    /* back to page 1: toolbar button + last-page badge */
    this.$first.addEventListener('click', function (e) { e.stopPropagation(); self.first(); });
    this.$restart.addEventListener('click', function (e) { e.stopPropagation(); self.first(); });

    /* page-curl corner: click = turn to the next page (RTL mirrors to bottom-left) */
    this.$curl.addEventListener('click', function (e) { e.stopPropagation(); self.next(); });

    /* sound on/off toggle */
    this.$snd.addEventListener('click', function (e) { e.stopPropagation(); self.toggleSound(); });

    /* click zones: left / right thirds (direction aware) */
    this.$vp.addEventListener('click', function (e) {
      if (e.target.closest('.kb-arrow') || e.target.closest('.kb-curl') || e.target.closest('.kb-restart')) return;
      var r = self.$vp.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width;
      var d = self.dir();
      if (d === 'ltr') { if (x < 0.36) self.prev(); else self.next(); }
      else { if (x > 0.64) self.prev(); else self.next(); }
    });

    /* keyboard */
    this.$stage.addEventListener('keydown', function (e) { self._key(e); });
    document.addEventListener('keydown', function (e) {
      if (document.fullscreenElement === self.el) self._key(e);
    });

    /* swipe / drag */
    var px = null, py = null;
    this.$vp.addEventListener('pointerdown', function (e) { px = e.clientX; py = e.clientY; });
    this.$vp.addEventListener('pointerup', function (e) {
      if (px === null) return;
      var dx = e.clientX - px, dy = e.clientY - py; px = null; py = null;
      if (Math.abs(dx) < 42 || Math.abs(dx) < Math.abs(dy)) return;
      var d = self.dir();
      var toNext = (d === 'ltr') ? (dx < 0) : (dx > 0);
      if (toNext) self.next(); else self.prev();
    });
    this.$vp.addEventListener('pointercancel', function () { px = null; });

    /* slider */
    this.$slider.addEventListener('input', function () { self.go(parseInt(self.$slider.value, 10), true); });

    /* fullscreen */
    this.$fs.addEventListener('click', function () { self.toggleFullscreen(); });
    document.addEventListener('fullscreenchange', function () { self._syncFsLabel(); });
  };

  Kid.prototype._key = function (e) {
    var k = e.key, d = this.dir();
    if (k === 'ArrowRight') { e.preventDefault(); if (d === 'ltr') this.next(); else this.prev(); }
    else if (k === 'ArrowLeft') { e.preventDefault(); if (d === 'ltr') this.prev(); else this.next(); }
    else if (k === ' ' || k === 'PageDown') { e.preventDefault(); this.next(); }
    else if (k === 'PageUp') { e.preventDefault(); this.prev(); }
    else if (k === 'Home') { e.preventDefault(); this.go(1); }
    else if (k === 'End') { e.preventDefault(); this.go(this.total); }
    else if (k === 'f' || k === 'F') { e.preventDefault(); this.toggleFullscreen(); }
    else if (k === 'Escape' && document.fullscreenElement) { document.exitFullscreen(); }
  };

  /* ------------------------------------------------------------- language */
  Kid.prototype._applyLang = function (initial) {
    var el = this.el, s = STR[this.lang];
    el.dataset.lang = this.lang;
    el.dataset.dir = this.dir();
    el.setAttribute('aria-label', s.label);
    var tabs = this.$tabs.querySelectorAll('.kb-tab');
    for (var i = 0; i < tabs.length; i++) tabs[i].setAttribute('aria-selected', tabs[i].dataset.lang === this.lang ? 'true' : 'false');
    this.$pdf.href = this.pdfUrl();
    this.$pdf.querySelector('.kb-txt').textContent = s.pdf;
    this.$hintTxt.textContent = s.hint;
    this.$hint.querySelector('.kb-hint-ico').textContent = this.dir() === 'rtl' ? '\u27F5' : '\u27F6';
    this.$prev.setAttribute('aria-label', s.prev);
    this.$next.setAttribute('aria-label', s.next);
    this.$curl.setAttribute('aria-label', s.next);
    this.$fs.setAttribute('aria-label', s.full);
    this.$first.querySelector('.kb-txt').textContent = s.first;
    this.$first.setAttribute('aria-label', s.firstAria);
    this.$first.title = s.firstAria;
    this.$restart.querySelector('.kb-txt').textContent = s.first;
    this.$restart.setAttribute('aria-label', s.firstAria);
    this._applySoundUI();
    this._syncFsLabel();
    if (!initial) { this._showPage(); this._preload(); }
  };

  /* ---------------------------------------------------------------- sound */
  /* A soft paper "whoosh" — synthesised with the Web Audio API (no audio files):
     band-passed white noise (1.2–2.8 kHz sweep), gentle attack/decay, ~0.19–0.25 s, low gain. */
  Kid.prototype._playFlip = function () {
    if (!this.soundOn) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!this.actx) this.actx = new AC();
      var ctx = this.actx;
      if (ctx.state === 'suspended' && ctx.resume) { try { ctx.resume(); } catch (e) {} }
      var now = ctx.currentTime;
      var dur = 0.19 + Math.random() * 0.06;
      var len = Math.max(1, Math.floor(ctx.sampleRate * dur));
      var buf = ctx.createBuffer(1, len, ctx.sampleRate);
      var d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (0.55 + 0.45 * Math.sin(Math.PI * i / len));
      var src = ctx.createBufferSource(); src.buffer = buf;
      var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 0.8;
      var f0 = 1250 + Math.random() * 450, f1 = 2150 + Math.random() * 650;
      bp.frequency.setValueAtTime(f0, now);
      bp.frequency.exponentialRampToValueAtTime(f1, now + dur * 0.55);
      bp.frequency.exponentialRampToValueAtTime(f0 * 0.82, now + dur);
      var hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 700;
      var g = ctx.createGain();
      var vol = 0.105 + Math.random() * 0.05;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(vol, now + 0.035);
      g.gain.exponentialRampToValueAtTime(vol * 0.55, now + dur * 0.5);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(bp); bp.connect(hp); hp.connect(g); g.connect(ctx.destination);
      src.start(now); src.stop(now + dur + 0.03);
    } catch (e) {}
  };

  Kid.prototype._applySoundUI = function () {
    var s = STR[this.lang];
    if (!this.$snd) return;
    this.$snd.classList.toggle('is-off', !this.soundOn);
    this.$snd.setAttribute('aria-pressed', this.soundOn ? 'true' : 'false');
    this.$snd.setAttribute('aria-label', this.soundOn ? s.sndOff : s.sndOn);
    this.$snd.title = this.soundOn ? s.sndOff : s.sndOn;
  };

  Kid.prototype.toggleSound = function () {
    this.soundOn = !this.soundOn;
    try { localStorage.setItem('keda-book-snd', this.soundOn ? '1' : '0'); } catch (e) {}
    this._applySoundUI();
    if (this.soundOn) this._playFlip();
  };

  Kid.prototype.setLang = function (lang) {
    if (LANGS.indexOf(lang) < 0 || lang === this.lang) return;
    if (this.flipping) return;
    this.lang = lang;
    this._applyLang(false);
  };

  Kid.prototype._syncFsLabel = function () {
    var s = STR[this.lang];
    var on = document.fullscreenElement === this.el;
    this.$fs.querySelector('.kb-txt').textContent = on ? s.exit : s.full;
  };

  /* ----------------------------------------------------------- page render */
  Kid.prototype._showPage = function () {
    this.$baseImg.src = this.url(this.lang, this.page);
    this.$baseImg.alt = STR[this.lang].label + ' — ' + this.page + ' / ' + this.total;
    this.$base.style.opacity = '';
    this.$underImg.src = this.url(this.lang, Math.min(this.total, this.page + 1));
    this.$count.textContent = this.page + ' / ' + this.total;
    this.$slider.value = this.page;
    this.$slider.style.setProperty('--kb-fill', ((this.page - 1) / (this.total - 1) * 100).toFixed(2) + '%');
    var d = this.dir();
    /* in RTL the "previous" arrow sits on the right */
    this.$prev.disabled = this.page <= 1;
    this.$next.disabled = this.page >= this.total;
    /* no page left to curl towards on the last page */
    this.$curl.disabled = this.page >= this.total;
    this.$curl.classList.toggle('off', this.page >= this.total);
    /* "back to first page": toolbar button (off on page 1) + badge on the last page */
    this.$first.disabled = this.page <= 1;
    this.$restart.classList.toggle('on', this.page >= this.total);
  };

  Kid.prototype._preload = function () {
    var self = this;
    [-2, -1, 1, 2].forEach(function (d) {
      var n = self.page + d;
      if (n >= 1 && n <= self.total) { var im = new Image(); im.src = self.url(self.lang, n); }
    });
  };

  Kid.prototype._hideHint = function () { this.$hint.classList.add('gone'); };

  /* ------------------------------------------------------------------ flip */
  /* prepare the turning sheet towards target page (delta = +1 next / -1 previous in reading order) */
  Kid.prototype._prepare = function (delta) {
    var d = this.dir();
    var originRight = (d === 'ltr') ? (delta > 0) : (delta < 0);   /* forward LTR: hinge on right ; forward RTL: hinge on left */
    this.$leaf.style.transformOrigin = originRight ? 'right center' : 'left center';
    this.$frontImg.src = this.url(this.lang, this.page);
    this.$underImg.src = this.url(this.lang, this.page + delta);
    this.$under.style.zIndex = 1;
    this.$base.style.opacity = '0';
    this.$leaf.classList.add('on');
    this.$leaf.style.transition = 'none';
    this.$leaf.style.transform = 'rotateY(0deg)';
    this._setShade(0, originRight, false);
    /* make sure initial state is committed before animating */
    void this.$leaf.offsetWidth;
    return { to: originRight ? -180 : 180, right: originRight };
  };

  Kid.prototype._setShade = function (p, originRight, active) {
    var s = Math.sin(Math.PI * Math.min(1, Math.max(0, p)));
    this.$leaf.style.setProperty('--shade', (active ? (0.25 + 0.75 * s) : 0).toFixed(3));
    var o = active ? Math.min(1, 0.35 + 0.65 * s) : 0;
    this.$castL.classList.toggle('on', active && originRight);   /* sheet hinged right -> shadow falls on the left (under) side */
    this.$castR.classList.toggle('on', active && !originRight);
    this.$castL.style.opacity = this.$castR.style.opacity = active ? o.toFixed(3) : '';
    this.$spineL.classList.toggle('on', active && !originRight);
    this.$spineR.classList.toggle('on', active && originRight);
  };

  Kid.prototype._finalize = function (target) {
    this.page = target;
    this.$leaf.classList.remove('on');
    this.$leaf.style.transition = 'none';
    this.$leaf.style.transform = '';
    this.$leaf.style.removeProperty('--shade');
    this.$castL.classList.remove('on'); this.$castR.classList.remove('on');
    this.$spineL.classList.remove('on'); this.$spineR.classList.remove('on');
    this.$castL.style.opacity = ''; this.$castR.style.opacity = '';
    this.$sheen.classList.remove('on');
    this.$base.style.opacity = '';
    this.flipping = false;
    this._showPage();
    this._preload();
  };

  Kid.prototype._turn = function (delta) {
    var target = this.page + delta;
    if (target < 1 || target > this.total) return;
    if (this.flipping) return;
    this._hideHint();
    this._playFlip();
    if (this.reduced) { this.page = target; this._showPage(); this._preload(); return; }
    this.flipping = true;
    var self = this;
    var g = this._prepare(delta);
    var leaf = this.$leaf;
    var dur = 780, t0 = null;

    leaf.style.transition = 'transform ' + dur + 'ms cubic-bezier(.32,.04,.22,1)';
    /* sheen sweep */
    this.$sheen.classList.remove('on'); void this.$sheen.offsetWidth; this.$sheen.classList.add('on');

    requestAnimationFrame(function (ts) {
      if (t0 === null) t0 = ts;
      leaf.style.transform = 'rotateY(' + g.to + 'deg)';
      function step(now) {
        if (!self.flipping) return;                 /* finished early (transitionend) -> stop shading */
        var p = Math.min(1, (now - t0) / dur);
        self._setShade(p, g.right, true);
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });

    var done = false;
    function finish() {
      if (done || !self.flipping) return; done = true;
      leaf.removeEventListener('transitionend', finish);
      clearTimeout(fallback);
      self._finalize(target);
    }
    leaf.addEventListener('transitionend', finish);
    var fallback = setTimeout(finish, dur + 260);
  };

  Kid.prototype.next = function () { this._turn(1); };
  Kid.prototype.prev = function () { this._turn(-1); };

  /* jump straight back to page 1 from anywhere, with the page-turn whoosh */
  Kid.prototype.first = function () {
    if (this.page <= 1) return;
    this._hideHint();
    this._playFlip();
    if (this.flipping) this._finalize(1);
    else this.go(1);
  };

  Kid.prototype.state = function () { return { lang: this.lang, page: this.page, sound: this.soundOn }; };

  Kid.prototype.go = function (n, fromSlider) {
    n = Math.min(this.total, Math.max(1, Math.round(n || 1)));
    if (n === this.page || this.flipping) return;
    this._hideHint();
    this.page = n;
    this.$leaf.classList.remove('on');
    this.$base.style.opacity = '';
    this._showPage();
    this._preload();
    if (!fromSlider) this.$stage.focus({ preventScroll: true });
  };

  Kid.prototype.toggleFullscreen = function () {
    var el = this.el;
    if (document.fullscreenElement === el) { document.exitFullscreen(); return; }
    if (el.requestFullscreen) el.requestFullscreen();
    else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
  };

  /* QA helper: freeze a forward flip at progress p (0..1) — used by automated screenshots */
  Kid.prototype._freeze = function (delta, p) {
    this._hideHint();
    var g = this._prepare(delta);
    this._leafBase = { target: this.page + delta };
    this.$leaf.style.transition = 'none';
    this.$leaf.style.transform = 'rotateY(' + (g.to * p) + 'deg)';
    this._setShade(p, g.right, true);
    this.flipping = true;
  };
  Kid.prototype._unfreeze = function () {
    if (!this.flipping || !this._leafBase) return;
    var t = this._leafBase.target; this._leafBase = null;
    this._finalize(t);
  };

  function boot() {
    var els = document.querySelectorAll('.keda-book');
    var first = null;
    for (var i = 0; i < els.length; i++) { var k = new Kid(els[i]); if (!first) first = k; }
    window.KEDA_BOOK = first || null;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
