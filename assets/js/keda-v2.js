/* KEDA site v2 — hash router (6 views), dropdown menus, archive tabs & carousels,
   BGM bottom-left player with ducking, inquiry mailto form */
(function () {
  'use strict';
  var html = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var VIEWS = ['home', 'about', 'leadership', 'business', 'archive', 'press'];
  var views = Array.prototype.slice.call(document.querySelectorAll('.view'));
  var navItems = Array.prototype.slice.call(document.querySelectorAll('.nav-item'));

  function currentLang() { return html.lang === 'en' ? 'en' : (html.lang === 'ar' ? 'ar' : 'ko'); }

  /* ---------------- Dropdown menus mobile toggle ---------------- */
  Array.prototype.forEach.call(document.querySelectorAll('.nav-caret'), function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      var item = btn.closest('.nav-item');
      var open = item.classList.contains('open');
      navItems.forEach(function (n) { n.classList.remove('open'); n.querySelector('.nav-caret').setAttribute('aria-expanded', 'false'); });
      if (!open) { item.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); }
    });
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.nav-item')) {
      navItems.forEach(function (n) { n.classList.remove('open'); n.querySelector('.nav-caret').setAttribute('aria-expanded', 'false'); });
    }
  });

  /* ---------------- Archive tabs ---------------- */
  function setArcTab(name) {
    if (VIEWS.indexOf('archive') < 0) return;
    if (['egypt', 'domestic', 'videos'].indexOf(name) < 0) name = 'egypt';
    Array.prototype.forEach.call(document.querySelectorAll('.arc-tab'), function (t) {
      var on = t.getAttribute('data-arc-tab') === name;
      t.classList.toggle('active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    Array.prototype.forEach.call(document.querySelectorAll('.arc-panel'), function (p) {
      p.hidden = p.getAttribute('data-arc-panel') !== name;
    });
  }
  Array.prototype.forEach.call(document.querySelectorAll('.arc-tab'), function (t) {
    t.addEventListener('click', function () {
      var name = t.getAttribute('data-arc-tab');
      var want = '#/archive/' + name;
      if (location.hash === want) { setArcTab(name); } else { location.hash = want; }
    });
  });

  /* ---------------- Router ---------------- */
  function parseHash() {
    var h = (location.hash || '').replace(/^#\/?/, '');
    if (!h) return { view: 'home', sub: '' };
    var parts = h.split('/').filter(Boolean);
    var v = parts[0];
    if (VIEWS.indexOf(v) < 0) {
      if (v === 'top' || v === 'main') return { view: 'home', sub: '' };
      return { view: 'home', sub: '' };
    }
    return { view: v, sub: parts[1] || '' };
  }
  function closeMobileMenu() {
    var nav = document.getElementById('mainNav'), btn = document.getElementById('menuBtn');
    if (nav) nav.classList.remove('open');
    if (btn) btn.setAttribute('aria-expanded', 'false');
    navItems.forEach(function (n) { n.classList.remove('open'); var c = n.querySelector('.nav-caret'); if (c) c.setAttribute('aria-expanded', 'false'); });
  }
  function route() {
    var r = parseHash();
    views.forEach(function (v) { v.hidden = v.getAttribute('data-view') !== r.view; });
    navItems.forEach(function (it) {
      var on = it.getAttribute('data-nav') === r.view;
      it.classList.toggle('active', on);
      var top = it.querySelector('.nav-top');
      if (top) top.classList.toggle('active', on);
    });
    document.body.setAttribute('data-view', r.view);
    closeMobileMenu();
    if (r.view === 'archive') setArcTab(r.sub || 'egypt');

    var target = null;
    if (r.sub) target = document.getElementById(r.view + '-' + r.sub) || document.getElementById(r.sub);
    if (r.view === 'archive' && r.sub) target = null;
    if (target) {
      setTimeout(function () { target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }, 40);
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }
  window.addEventListener('hashchange', route);
  // clicking a link to the current hash re-runs the route
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#/"]');
    if (a && a.getAttribute('href') === location.hash) { e.preventDefault(); route(); }
  });
  route();

  /* ---------------- Carousels ---------------- */
  Array.prototype.forEach.call(document.querySelectorAll('.arc-year'), function (year) {
    var track = year.querySelector('.arc-track');
    var prev = year.querySelector('.arc-prev'), next = year.querySelector('.arc-next');
    if (!track) return;
    function step(dir) {
      var card = track.querySelector('.arc-card');
      var amt = card ? (card.getBoundingClientRect().width + 18) * 2 : 300;
      var rtl = html.dir === 'rtl';
      var d = rtl ? -dir : dir;
      try { track.scrollBy({ left: d * amt, behavior: reduce ? 'auto' : 'smooth' }); }
      catch (err) { track.scrollLeft += d * amt; }
    }
    if (prev) prev.addEventListener('click', function () { step(-1); });
    if (next) next.addEventListener('click', function () { step(1); });
  });

  /* ---------------- BGM player (bottom-left) + ducking with briefing ---------------- */
  var bgm = document.getElementById('bgmPlayer');
  var bgmAudio = document.getElementById('bgmAudio');
  var bgmToggle = document.getElementById('bgmToggle');
  var bgmMute = document.getElementById('bgmMute');
  var bgmVol = document.getElementById('bgmVolume');
  var bgmClose = document.getElementById('bgmClose');
  var rpAudio = document.getElementById('rpAudio');
  var masterVol = 0.55, ducked = false;
  function applyVol() {
    if (!bgmAudio) return;
    var v = masterVol * (ducked ? 0.12 : 1);
    bgmAudio.volume = Math.max(0, Math.min(1, v));
  }
  function setMuteIcon() {
    if (!bgmMute) return;
    var muted = bgmAudio.muted || masterVol === 0;
    bgmMute.innerHTML = '<span aria-hidden="true">' + (muted ? '🔇' : '🔊') + '</span>';
    bgmMute.setAttribute('aria-pressed', muted ? 'true' : 'false');
  }
  if (bgm && bgmAudio) {
    bgmAudio.volume = masterVol;
    bgmToggle.addEventListener('click', function () {
      if (bgmAudio.paused) {
        if (rpAudio && !rpAudio.paused) { try { rpAudio.pause(); } catch (e) {} }
        var p = bgmAudio.play();
        if (p && p.catch) p.catch(function () {});
      } else {
        bgmAudio.pause();
      }
    });
    bgmAudio.addEventListener('play', function () { bgm.classList.add('playing'); bgmToggle.setAttribute('aria-pressed', 'true'); });
    bgmAudio.addEventListener('pause', function () { bgm.classList.remove('playing'); bgmToggle.setAttribute('aria-pressed', 'false'); });
    if (bgmVol) bgmVol.addEventListener('input', function () { masterVol = Number(bgmVol.value) / 100; if (masterVol > 0 && bgmAudio.muted) bgmAudio.muted = false; applyVol(); setMuteIcon(); });
    if (bgmMute) bgmMute.addEventListener('click', function () { bgmAudio.muted = !bgmAudio.muted; setMuteIcon(); });
    if (bgmClose) bgmClose.addEventListener('click', function () { bgmAudio.pause(); bgm.classList.add('is-hidden'); });
    // briefing play → duck BGM; briefing stop → restore
    if (rpAudio) {
      rpAudio.addEventListener('play', function () {
        if (!bgmAudio.paused) { ducked = true; applyVol(); }
      });
      var unduck = function () { if (ducked) { ducked = false; applyVol(); } };
      rpAudio.addEventListener('pause', unduck);
      rpAudio.addEventListener('ended', unduck);
    }
  }

  /* ---------------- Inquiry form → mailto ---------------- */
  var EMAILS = {
    pres: ['wskang6437@gmail.com', 'wskang@seoulgt.com'],
    vp: ['lionfeet@naver.com', 'lionsfrog@gmail.com'],
    sg: ['cnnkbs910@naver.com']
  };
  var form = document.getElementById('inqForm');
  if (form) {
    var fName = document.getElementById('inqName');
    var fOrg = document.getElementById('inqOrg');
    var fContact = document.getElementById('inqContact');
    var fTarget = document.getElementById('inqTarget');
    var fSubj = document.getElementById('inqSubject');
    var fMsg = document.getElementById('inqMessage');
    var mailBtn = document.getElementById('inqMail');
    var copyAllBtn = document.getElementById('inqCopyAll');
    var copyTextBtn = document.getElementById('inqCopyText');
    var status = document.getElementById('inqStatus');

    function recipients(target) {
      if (target === 'pres') return EMAILS.pres;
      if (target === 'vp') return EMAILS.vp;
      if (target === 'sg') return EMAILS.sg;
      return EMAILS.pres.concat(EMAILS.vp, EMAILS.sg);
    }
    function ensureSubject() {
      var s = (fSubj.value || '').trim();
      var prefix = '[KEDA 문의] ';
      if (s && s.indexOf('[KEDA') !== 0) s = prefix + s;
      if (!s) s = prefix + (fName.value ? fName.value + ' — 문의' : '협회 문의');
      return s;
    }
    function buildBody() {
      var L = [];
      L.push('성함 / Name: ' + (fName.value || '-'));
      L.push('소속 / 기업명 · Organisation: ' + (fOrg.value || '-'));
      L.push('회신 이메일·연락처 · Contact: ' + (fContact.value || '-'));
      L.push('수신 대상 · Recipient: ' + (fTarget.options[fTarget.selectedIndex] ? fTarget.options[fTarget.selectedIndex].text : ''));
      L.push('');
      L.push('문의 내용 · Message:');
      L.push((fMsg.value || ''));
      L.push('');
      L.push('— KEDA 공식 홈페이지(www.ekeda.org) 이메일 문의');
      return L.join('\n');
    }
    function refreshMailto() {
      var to = recipients(fTarget.value).join(',');
      var url = 'mailto:' + to + '?subject=' + encodeURIComponent(ensureSubject()) + '&body=' + encodeURIComponent(buildBody());
      mailBtn.setAttribute('href', url);
    }
    function setStatus(ko, en) {
      if (!status) return;
      status.textContent = (currentLang() === 'ko') ? ko : en;
    }
    ['input', 'change'].forEach(function (ev) {
      [fName, fOrg, fContact, fTarget, fSubj, fMsg].forEach(function (el) { if (el) el.addEventListener(ev, refreshMailto); });
    });
    refreshMailto();

    function copy(text, ko, en) {
      var done = function () { setStatus(ko, en); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(function () { fallback(text, done); });
      } else { fallback(text, done); }
    }
    function fallback(text, done) {
      var ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) {}
      document.body.removeChild(ta);
    }
    if (copyAllBtn) copyAllBtn.addEventListener('click', function () {
      copy(recipients(fTarget.value).join(', '), '이메일 주소가 복사되었습니다.', 'Email addresses copied.');
    });
    if (copyTextBtn) copyTextBtn.addEventListener('click', function () {
      copy('제목: ' + ensureSubject() + '\n\n' + buildBody(), '문의 내용이 복사되었습니다.', 'Message copied.');
    });
    mailBtn.addEventListener('click', function () {
      refreshMailto();
      if (!fName.value.trim() || !fMsg.value.trim()) {
        setStatus('성함과 문의 내용을 입력해 주세요.', 'Please enter your name and message.');
      }
    });
  }

  /* ---------------- Lang change hook ---------------- */
  document.addEventListener('keda-langchange', function () {
    // reveal elements inside the active view
    var active = document.querySelector('.view:not([hidden])');
    if (active) {
      Array.prototype.forEach.call(active.querySelectorAll('.reveal'), function (el) { el.classList.add('in-view'); });
    }
  });

  /* ---------------- Mobile dock for BGM (avoid overlap with briefing pill) ---------------- */
  function dockBgm() {
    if (!bgm) return;
    var small = window.innerWidth <= 620;
    bgm.classList.toggle('docked', small);
  }
  window.addEventListener('resize', dockBgm);
  dockBgm();
})();
