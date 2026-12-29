/* ==========================================================================
   KEDA — PWA(앱 설치) 동작
   · 서비스 워커 등록 (sw.js, 상대 경로 — GitHub Pages 서브패스에서도 동작)
   · Chrome·Edge·삼성인터넷: beforeinstallprompt 를 잡아 「앱으로 설치하기」 버튼으로 바로 설치
   · iPhone·iPad: 공유 버튼 → 홈 화면에 추가 안내 모달
   · 이미 앱(standalone)으로 실행 중이면 버튼을 띄우지 않는다
   ========================================================================== */
(function () {
  'use strict';

  var doc = document;
  var box = doc.getElementById('pwaInstall');
  var btn = doc.getElementById('pwaInstallBtn');
  var closeBtn = doc.getElementById('pwaInstallClose');
  var modal = doc.getElementById('pwaModal');
  if (!box || !btn) return;

  var DISMISS_KEY = 'keda-pwa-install-dismissed';
  var deferredPrompt = null;

  function isStandalone() {
    try {
      if (window.matchMedia) {
        if (window.matchMedia('(display-mode: standalone)').matches) return true;
        if (window.matchMedia('(display-mode: fullscreen)').matches) return true;
      }
    } catch (e) {}
    return window.navigator.standalone === true;
  }

  function isIOS() {
    var ua = navigator.userAgent || '';
    if (/iPad|iPhone|iPod/.test(ua)) return true;
    return navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  }

  function isInApp() {
    var ua = navigator.userAgent || '';
    if (window.ReactNativeWebView) return true;
    return /Pickle|KAKAOTALK|Instagram|FBAN|FBAV|Line\/|NAVER|DaumApps/i.test(ua);
  }

  function isDismissed() {
    try { return localStorage.getItem(DISMISS_KEY) === '1'; } catch (e) { return false; }
  }

  function show() {
    if (isStandalone() || isDismissed()) return;
    box.hidden = false;
  }
  function hide() { box.hidden = true; }

  /* ---------- 서비스 워커 ---------- */
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js', { scope: './' }).catch(function () {});
    });
  }

  /* ---------- 안드로이드·데스크톱 Chrome 계열 ---------- */
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredPrompt = e;
    show();
  });
  window.addEventListener('appinstalled', function () {
    deferredPrompt = null;
    hide();
  });

  /* ---------- iPhone·iPad Safari ---------- */
  if (isIOS() && !isInApp() && !isStandalone()) show();

  /* ---------- 안내 모달 ---------- */
  function openModal() {
    if (!modal) return;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    doc.body.classList.add('pwa-modal-open');
    var c = modal.querySelector('.modal-close');
    if (c) c.focus();
  }
  function closeModal() {
    if (!modal || !modal.classList.contains('open')) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    doc.body.classList.remove('pwa-modal-open');
    btn.focus();
  }
  if (modal) {
    modal.addEventListener('click', function (e) {
      var t = e.target;
      if (t && t.closest && t.closest('[data-pwa-close]')) closeModal();
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
    });
  }

  btn.addEventListener('click', function () {
    if (deferredPrompt) {
      var p = deferredPrompt;
      deferredPrompt = null;
      try { p.prompt(); } catch (e) {}
      hide();
      return;
    }
    if (isIOS()) openModal();
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', function () {
      hide();
      try { localStorage.setItem(DISMISS_KEY, '1'); } catch (e) {}
    });
  }
})();
