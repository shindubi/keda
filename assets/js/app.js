/* ==========================================================================
   KEDA — Korean-Egyptian Development Association
   Site behaviour: language toggle, navigation, modals, gallery lightbox, filters
   ========================================================================== */
(function () {
  'use strict';

  var html = document.documentElement;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var currentLang = function () { return html.lang === 'en' ? 'en' : (html.lang === 'ar' ? 'ar' : 'ko'); };

  /* ---------------------------------------------------------------- Meta */
  var META = {
    ko: {
      title: '한국-이집트발전협회(KEDA) | Korean-Egyptian Development Association',
      desc: '(사) 한국-이집트발전협회(KEDA) 공식 홈페이지. 2015년 창립 이래 한국과 이집트 간 민간 경제협력과 우호 증진, 중소·중견기업의 이집트·중동·아프리카 진출을 지원합니다.'
    },
    en: {
      title: 'Korean-Egyptian Development Association (KEDA) | 한국-이집트발전협회',
      desc: 'Official website of the Korean-Egyptian Development Association (KEDA). Since 2015 KEDA has advanced private-sector economic cooperation between Korea and Egypt and supported Korean companies entering Egypt, the Middle East and Africa.'
    },
    ar: {
      title: 'الجمعية الكورية المصرية للتنمية (KEDA) | Korean-Egyptian Development Association',
      desc: 'الموقع الرسمي للجمعية الكورية المصرية للتنمية (KEDA). منذ تأسيسها عام 2015 تعزز الجمعية التعاون الاقتصادي بين كوريا ومصر وتدعم الشركات الكورية في دخول مصر والشرق الأوسط وأفريقيا.'
    }
  };
  var metaDesc = $('#metaDesc');

  /* ---------------------------------------------------------------- i18n */
  function applyImageAlts() {
    var lang = currentLang();
    var tr = (lang === 'ar' && window.KEDA_AR) ? function (s) { return window.KEDA_AR.translate(s); } : function (s) { return s; };
    $$('img[data-alt-ko]').forEach(function (img) {
      var v = img.getAttribute(lang === 'en' ? 'data-alt-en' : 'data-alt-ko');
      if (v) img.alt = lang === 'ar' ? tr(v) : v;
    });
    // aria labels / captions that live in buttons
    $$('.g-item').forEach(function (btn) {
      btn.setAttribute('aria-label', lang === 'ko' ? '사진 확대 보기' : (lang === 'ar' ? (window.KEDA_AR ? window.KEDA_AR.translate('사진 확대 보기') : 'تكبير الصورة') : 'Enlarge photo'));
    });
    var menuBtn = $('#menuBtn');
    if (menuBtn) menuBtn.setAttribute('aria-label', lang === 'ko' ? '메뉴 열기' : (lang === 'ar' ? 'فتح القائمة' : 'Open menu'));
    var modalClose = $('.modal-close');
    if (modalClose) modalClose.setAttribute('aria-label', lang === 'ko' ? '닫기' : (lang === 'ar' ? 'إغلاق' : 'Close'));
    var lbClose = $('#lbClose'); if (lbClose) lbClose.setAttribute('aria-label', lang === 'ko' ? '닫기' : (lang === 'ar' ? 'إغلاق' : 'Close'));
    var lbPrev = $('#lbPrev'); if (lbPrev) lbPrev.setAttribute('aria-label', lang === 'ko' ? '이전 사진' : (lang === 'ar' ? 'الصورة السابقة' : 'Previous photo'));
    var lbNext = $('#lbNext'); if (lbNext) lbNext.setAttribute('aria-label', lang === 'ko' ? '다음 사진' : (lang === 'ar' ? 'الصورة التالية' : 'Next photo'));
  }

  function setLang(lang) {
    lang = (lang === 'en' || lang === 'ar') ? lang : 'ko';
    html.lang = lang;
    html.dir = (lang === 'ar') ? 'rtl' : 'ltr';
    try { localStorage.setItem('keda-lang', lang); } catch (e) {}
    var koBtn = $('#langKo'), enBtn = $('#langEn'), arBtn = $('#langAr');
    if (koBtn && enBtn) {
      koBtn.classList.toggle('active', lang === 'ko');
      enBtn.classList.toggle('active', lang === 'en');
      koBtn.setAttribute('aria-pressed', lang === 'ko' ? 'true' : 'false');
      enBtn.setAttribute('aria-pressed', lang === 'en' ? 'true' : 'false');
    }
    if (arBtn) {
      arBtn.classList.toggle('active', lang === 'ar');
      arBtn.setAttribute('aria-pressed', lang === 'ar' ? 'true' : 'false');
    }
    if (window.KEDA_AR) window.KEDA_AR.apply(lang);
    /* keep the KEDA e-book (flipbook) in step with the site language */
    if (window.KEDA_BOOK && typeof window.KEDA_BOOK.setLang === 'function') window.KEDA_BOOK.setLang(lang);
    document.title = META[lang].title;
    if (metaDesc) metaDesc.setAttribute('content', META[lang].desc);
    applyImageAlts();
    if (modalKey) renderModal(modalKey);
    if (lightboxIndex >= 0) renderLightbox();
    try { document.dispatchEvent(new CustomEvent('keda-langchange', { detail: { lang: lang } })); } catch (e) {}
  }

  var koBtn = $('#langKo'), enBtn = $('#langEn'), arBtn = $('#langAr');
  if (koBtn) koBtn.addEventListener('click', function () { setLang('ko'); });
  if (enBtn) enBtn.addEventListener('click', function () { setLang('en'); });
  if (arBtn) arBtn.addEventListener('click', function () { setLang('ar'); });

  /* ---------------------------------------------------------------- Header */
  var header = $('#siteHeader');
  function onScroll() {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var menuBtn = $('#menuBtn'), mainNav = $('#mainNav');
  function closeMenu() {
    if (!mainNav || !menuBtn) return;
    mainNav.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
  }
  if (menuBtn && mainNav) {
    menuBtn.addEventListener('click', function () {
      var isOpen = mainNav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
    $$('a', mainNav).forEach(function (a) { a.addEventListener('click', closeMenu); });
    document.addEventListener('click', function (e) {
      if (!mainNav.classList.contains('open')) return;
      if (mainNav.contains(e.target) || menuBtn.contains(e.target)) return;
      closeMenu();
    });
  }

  /* Active nav highlight */
  var navLinks = $$('#mainNav a');
  var sections = ['about', 'notices', 'activities', 'media', 'members', 'contact'].map(function (id) { return document.getElementById(id); }).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    var navObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var id = en.target.id;
        navLinks.forEach(function (l) { l.classList.toggle('active', l.getAttribute('href') === '#' + id); });
      });
    }, { rootMargin: '-40% 0px -55% 0px', threshold: 0 });
    sections.forEach(function (s) { navObs.observe(s); });
  }

  /* Reveal on scroll */
  var revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    var revObs = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in-view'); obs.unobserve(en.target); }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el) { revObs.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in-view'); });
  }

  /* ---------------------------------------------------------------- Filters */
  var filterBtns = $$('.filter-btn');
  var actCards = $$('.act-card');
  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.getAttribute('data-filter');
      filterBtns.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
      actCards.forEach(function (card) {
        var show = f === 'all' || card.getAttribute('data-cat') === f;
        card.hidden = !show;
        if (show) {
          card.classList.remove('is-new');
          void card.offsetWidth;
          card.classList.add('is-new');
        }
      });
    });
  });

  /* ================================================================ Modals */
  var MODALS = Object.assign(window.KEDA_EXTRA_MODALS || {}, {

    /* -------- President's message (2024 New Year) -------- */
    'greeting': {
      kicker: { ko: '협회장 인사말', en: "President's Message" },
      title: { ko: '2024년 신년사 — 강웅식 회장', en: 'New Year Message 2024 — President Kang Woong-sik' },
      body: {
        ko: `
          <p class="m-lead">2024년도 새해가 밝았습니다. 올해도 여러분 모두에게 건강과 행운이 가득하시기를 기원합니다. (사) 한국-이집트발전협회장 강웅식입니다.</p>
          <p>갑진년 올해는 청룡의 해로, 전통적으로 용은 권력, 힘, 번영과 운, 지혜와 용기의 해라고 합니다. 이 자리를 빌려 한국과 이집트, 그리고 중동·아프리카에서 새 역사를 써나가고 계신 임원 및 회원 여러분 모두의 가정에 새해 만복이 깃드시길 기원합니다.</p>
          <p>지난 2023년의 한반도는 세계사에 길이 남을 전대미문의 극적 드라마를 기대했던 만큼 아쉬움도 남았으며, 대내외 불확실성의 증대로 적지 않은 어려움도 겪었습니다. 그러나 단언컨대, 우리 협회에 있어서만은 2023년이 새로운 도약과 발전의 한 해였다고 자신 있게 말씀드릴 수 있습니다. 한국-이집트발전협회(KEDA)라는 이름으로 산업부 정식 등록을 통해 첫 항해를 시작한 지 오늘로써 만 7년 6개월이 되었습니다.</p>
          <p>그동안 우리는 ‘봉사’, ‘교류’, ‘협력’이라는 공동의 이익을 바탕으로 끊임없이 도전해 왔습니다. 옛말에 이르기를 온 마음을 다해 정성을 다하면 하늘을 감동시킨다(一念通天)고 하였습니다. 이는 2023년의 한국-이집트발전협회를 이르는 말과 같습니다.</p>
          <p>2018년에는 이집트에서 추진 중인 여러 프로젝트 중 첫 계약(1호)을 체결하였습니다. 이 프로젝트는 2017년 하비브 베니수에프 주지사가 직접 우리 협회에 한국 기업의 참여를 요청하여 시작된 것으로, 그동안 KEDA를 아끼고 성원해 주신 회원 여러분의 염원과 정성이 빚어낸 결실입니다. 이를 통해 KEDA는 이집트 최고의 정부 기관이자 중동 및 아프리카 네트워크와 무관세 혜택을 보유한 AOI의 공식 파트너가 되었고, 회원사들이 이집트는 물론 중동·아프리카 시장에 진입할 수 있는 권한을 부여받았습니다.</p>
          <p>1,000년 역사를 가진 알 아자르(Al Azhar) 대학 특수병원에서는 서울대 정필훈 교수님을 비롯한 8명의 의사 및 간호사의 도움을 받아 안면기형 어린이 환자 21명을 대상으로 무료 시술을 진행했습니다. 이어 12월 1일에는 이집트 국영방송 Nile TV 생방송 프로그램 「Money means Business」에 이집트 측 KEDA 사무총장 오사마 장군과 출연해 그동안의 KEDA 성장과 이집트에 기여한 활동을 소개했습니다.</p>
          <p>또한 협회는 현지 영세 주민들의 자립정신 고취를 위해 친환경 양계 프로그램을 진행하고 있습니다. 가난한 이집트 농가 두 곳을 선정해 자금과 기술을 기부하고, 창출된 이윤을 모아 인접한 가난한 농가를 지원하는 시스템 구축 사업입니다.</p>
          <p>이처럼 KEDA를 통한 인술 봉사와 자립형 농가 지원을 통해 이집트 사회를 더 건강하게 만들고, 결과적으로 우리나라와 함께 성장하는 기회가 될 것입니다. 우리 협회가 만들어 가는 모든 것은 한국과 이집트의 새로운 역사가 될 것입니다.</p>
          <p>지난해에는 현지 El Sewedy 그룹과 상호 비즈니스 협약을 체결했을 뿐만 아니라, 국내에서는 인천경총을 비롯한 울산산업공단, 장보고글로벌재단, 비즈니스협회와의 MOU 체결을 통해 양국 간 활발한 상호 교류와 발전에 큰 성과를 기대하고 있습니다.</p>
          <p>존경하는 기업 회원사 및 회원 여러분, 새해를 맞이하여 협회가 명실상부한 한국과 이집트 발전을 위한 전문가 그룹으로서 현재의 결과에 안주하지 않고 새로운 도약의 원년이 될 수 있도록 회원 모두가 이 여정에 함께 동참해 주시기를 다시 한번 부탁드립니다. 부디 가내 행복과 복된 나날이 이어지시길 기원합니다.</p>
          <p>감사합니다.</p>
          <p class="m-sign">2024년 1월 1일<small>한국-이집트발전협회(KEDA) 회장 강웅식</small></p>
        `,
        en: `
          <p class="m-lead">A new year, 2024, has dawned. I wish you all health and good fortune in the year ahead. I am Kang Woong-sik, President of the Korean-Egyptian Development Association (KEDA).</p>
          <p>This year is the Year of the Blue Dragon — a year traditionally associated with power, strength, prosperity, fortune, wisdom and courage. I wish every blessing on the homes of our officers and members, who are writing a new history for Korea, Egypt and the wider Middle East and Africa.</p>
          <p>The past year left many of us with a sense of regret and with no small difficulties amid rising uncertainty at home and abroad. Yet I can say with confidence that for our association, 2023 was a year of renewal and growth. As of today, seven years and six months have passed since KEDA set out on its first voyage with official registration at the Ministry of Trade, Industry and Energy.</p>
          <p>We have kept taking on challenges on the common ground of service, exchange and cooperation. As the old saying goes, wholehearted devotion moves heaven — and that is what the Korean-Egyptian Development Association of 2023 has been about.</p>
          <p>In 2018 we signed our first contract in Egypt among the many projects we had pursued — a project that began in 2017 when Governor Habib of Beni Suef asked our association to bring Korean companies in. It was the fruit of the dedication of members who have supported KEDA. Through it, KEDA became an official partner of the AOI, one of Egypt's leading government bodies, with its network and tariff-free access across the Middle East and Africa, and our members gained a gateway to those markets.</p>
          <p>At Al-Azhar University Specialized Hospital, a millennium-old institution, Professor Chung Phil-hoon of Seoul National University and eight doctors and nurses performed free surgery on 21 children with facial deformities. On 1 December, KEDA Egypt's Secretary General, General Osama, appeared with me on the live Nile TV programme Money means Business to present KEDA's growth and its contribution to Egypt.</p>
          <p>The association also runs an eco-friendly poultry programme to encourage self-reliance among low-income Egyptians: two poor farming households receive seed money and technology, and the profits are pooled to support neighbouring households.</p>
          <p>Medical service and self-reliant farming are making Egyptian society healthier — and giving us the chance to grow together with Korea. Everything KEDA builds is a new chapter in the history of Korea and Egypt.</p>
          <p>Last year we signed a business agreement with Egypt's El Sewedy Group, and in Korea concluded MOUs with Incheon Employers Federation, the Ulsan industrial community, the Global Jang Bogo Foundation and business associations, from which we expect much closer exchange between the two countries.</p>
          <p>Honourable corporate and individual members: in this new year, let us not rest on our achievements but make this the starting year of a new leap, so that KEDA stands as a true expert group for Korea–Egypt development. I ask once again that you join us on this journey, and wish you and your families happiness and many blessed days.</p>
          <p>Thank you.</p>
          <p class="m-sign">1 January 2024<small>Kang Woong-sik, President, Korean-Egyptian Development Association (KEDA)</small></p>
        `
      }
    },

    /* -------- Founding story -------- */
    'founding': {
      kicker: { ko: '설립 배경', en: 'Our Founding Story' },
      title: { ko: '설립 배경 — KEDA는 이렇게 시작되었습니다', en: 'How KEDA began' },
      body: {
        ko: `
          <h4>설립 목적</h4>
          <p>한국-이집트발전협회(KEDA)의 설립목적은 대한민국과 이집트 국가 간 비영리 목적의 민간 차원 경제교류 역할을 충실히 이행하며 유기적 협조관계를 유지하고, 양국 간 인적 교류를 통해 문화·경제 분야 등 민간 차원의 우호 증진과 공동번영을 추진하기 위하여 이집트를 중심으로 한 중동·아프리카 지역에 네트워크가 필요한 중소기업의 진출을 적극 지원하는 데 있습니다.</p>
          <p>KEDA는 양국 간 중소(견)기업 차원의 비즈니스를 위해 강웅식 협회장을 비롯한 120명의 발기인으로 2015년 4월 30일 창립되었습니다. 이후 30여 개 기업이 단체로 등록되었고, 2016년 8월 산업통상자원부로부터 사단법인 설립 허가를 받았습니다. 현재는 200여 명이 개인 회원으로 등록되어, 이집트 측 발전협회와 정부의 공식 초청으로 수십 차례 현지 방문 및 시장조사, 현지 업체와의 MOU 체결을 통해 수출입 관련 계약을 이어 가고 있습니다.</p>
          <p>이집트 현지 중앙언론과 방송에도 수차례 소개되었으며, 향후 중동·아프리카 진출을 위한 개인 및 기업 차원의 컨설팅과 경제·문화 교류, 관련 정보 공유 활동을 주 목적사업으로 하고 있습니다.</p>

          <h4>영국 유학 시절, 엘시시 대통령과의 우정</h4>
          <p>27년 전 육군 소령으로 영국 지휘참모대에 유학하던 시절 그를 만났습니다. 1991년 Royal British Army Staff College(영국 왕립육군대학)에서 120명의 영국 Elite 장교들과 함께 50여 개국에서 온 외국 장교들이 1년간 함께 공부를 하게 되었습니다. 외국 유학 장교 중 한국과 일본 등 16개 국가는 영어를 모국어로 쓰지 않았기에, 학교는 본 교육 전 2개월간 별도의 영어교육을 받도록 배려했습니다. 그중에는 한국의 강웅식 소령과 이집트의 엘시시(El Sisi) 소령, 모로코의 라미리 대위, 요르단의 호라니 중령, 오만의 과하스 소령이 있었습니다.</p>
          <p>영어교육 기관은 가족들과 함께 사는 관사로부터 100km 이상 떨어진 비콘스 필드에 있었습니다. 강웅식 소령은 자동차가 없던 이집트·오만·요르단·모로코 장교들을 위해 전임자에게서 물려받은 폴란드제 중고차에 정성껏 태워 주었습니다. 추운 겨울 시동이 꺼지면 함께 차를 밀며, 서로를 더 이해하게 되었고 각별한 우정이 싹텄습니다.</p>
          <p>본 교육이 시작된 뒤에도 두 사람의 가족은 서로 집에 초대해 식사를 나누며 가까워졌습니다. 엘시시 소령의 큰아들 마흐무드와 강웅식 소령의 큰아들 석원은 영국 로레인초등학교 3학년 같은 반이 되어 각별히 친했습니다. 어느 날 제일 친한 친구의 초상화를 그리는 수업에서 석원이는 마흐무드의 초상화를 그렸습니다.</p>
          <p>1년의 유학 생활이 끝나고 각자의 나라로 돌아간 뒤, 부대를 옮겨 다니며 살다 보니 연락할 겨를도 없이 23년이 흘렀습니다. 강 소령은 2013년 3월 군에서 전역했습니다. 그해 7월 초 거제도 출장길에 아침 TV를 보다가 엘시시 소령이 이집트 국방장관으로 취임한 것을 알게 되었고, 베이징 주재 이집트 대사관에 근무하는 동기생을 통해 연락을 취해 23년 전 사진들과 가족사진을 전했습니다.</p>
          <p>사진을 본 엘시시 국방장관은 무척 기뻐하며 “I remembered everything in the photos, I miss them very much”라며 온 가족을 초청하고 싶다고 전해 왔습니다. 엘시시 장관은 2014년 5월 97.5%의 압도적 지지로 대통령에 당선되어 6월 8일 취임했고, 약속대로 2주 만에 강 회장 온 가족을 1주일간 이집트로 초청했습니다. 대통령궁 만찬 자리에서 강 회장의 아들 석원이는 23년 전에 그린 마흐무드의 초상화와 입학사진을 코팅해 선물로 내놓았고, 대통령 가족은 크게 감동했습니다.</p>
          <p>그 자리에서 엘시시 대통령은 “한국식 산업화 경험을 이집트에 도입하고 싶다. 한국 기업이 이집트 기업과 합작투자 형태로 진출할 수 있도록 앞장서 달라”고 요청했습니다. 강 회장은 귀국 후 이 부탁을 실현하기 위해 2015년 4월 30일 한국-이집트발전협회(KEDA)를 창립했습니다.</p>
          <p>이후 KEDA는 수교 20주년 기념 이집트 방문을 비롯해, 2년 반 만에 16차례의 현지 방문을 이끌었고, 이집트는 물론 중동에서 인기 있는 국영 TV 토크쇼에 두 차례 출연해 양국의 우의와 상호협력을 알렸습니다. 2016년 3월 2일 엘시시 대통령의 한국 국빈 방문은 양국 관계를 새로운 단계로 이끌었습니다.</p>
          <blockquote>“27년 전 만났던 그 친구가 한 나라의 대통령으로 취임된 후 온 가족이 초청받은 동화 같은 이야기가, 이제는 한국-이집트발전협회를 통해 두 나라 사이의 아름다운 동화로 더 오래, 더 깊게, 더 크게 발전하였으면 좋겠습니다.”</blockquote>
          <p class="m-note">※ 위 창립 이야기는 2017년 5월 7일 협회장 인사말을 바탕으로 정리했습니다. 전체 원문은 홈페이지 문의를 통해 열람하실 수 있습니다.</p>
          <p class="m-sign">2017년 5월 7일<small>(사) 한국-이집트발전협회 회장 강웅식</small></p>
        `,
        en: `
          <h4>Purpose</h4>
          <p>The Korean-Egyptian Development Association (KEDA) is a nonprofit organisation serving private-sector economic exchange between the Republic of Korea and Egypt. It maintains close cooperation between the two countries and promotes friendship and shared prosperity in culture and the economy through people-to-people exchange. Its central purpose is to support small and mid-sized Korean companies that need a network in Egypt and across the Middle East and Africa.</p>
          <p>KEDA was founded on 30 April 2015 by 120 founding members led by President Kang Woong-sik. Some 30 companies registered as corporate members, and in August 2016 the association was approved as a nonprofit corporation by Korea's Ministry of Trade, Industry and Energy. Today more than 200 individuals are registered as members. At the official invitation of Egyptian counterparts and government bodies, KEDA has carried out dozens of visits, market studies, MOUs and import–export contracts, and its work has been covered repeatedly in Egyptian media and on television.</p>

          <h4>A friendship formed at the Royal British Army Staff College</h4>
          <p>In 1991, Major Kang Woong-sik was sent to Britain's Royal Army Staff College. Among the officers from some 50 countries was Major Abdel Fattah el-Sisi of Egypt. Officers from 16 non-English-speaking countries, Korea and Egypt among them, first attended a two-month English course at Beaconsfield, more than 100 km from the family quarters. Major Kang, who alone had a car inherited from his predecessor — a second-hand Polish car — drove the Egyptian, Omani, Jordanian and Moroccan officers to class. When the engine stalled in the cold winter, they pushed the car together, and a close friendship took root.</p>
          <p>Their families also grew close. Major el-Sisi's eldest son Mahmoud and Major Kang's eldest son Seok-won were classmates in Year 3 at a British primary school, and Seok-won once drew Mahmoud's portrait in an art lesson. After the year in England the two returned to their countries and, with postings moving them from base to base, lost touch for 23 years.</p>
          <p>Major Kang retired in March 2013. That July, on a business trip, he saw on morning television that Major el-Sisi had become Egypt's Defence Minister. Through a classmate serving at the Egyptian embassy in Beijing he sent word, with photographs from 23 years earlier. Defence Minister el-Sisi was overjoyed: “I remembered everything in the photos, I miss them very much,” he replied, and invited the whole family. He was elected President in May 2014 with 97.5 per cent of the vote and inaugurated on 8 June. Two weeks later he kept his promise and hosted the Kang family for a week in Egypt.</p>
          <p>At a dinner at the Presidential Palace, Seok-won presented a laminated copy of the portrait of Mahmoud he had drawn at school, and a school admission photograph the family had never kept. The President's family was deeply moved. There President el-Sisi asked Kang to bring Korea's experience of industrialisation to Egypt and to lead Korean companies into joint ventures with Egyptian partners. After returning home, Kang founded the Korean-Egyptian Development Association on 30 April 2015 to carry out that request.</p>
          <p>Since then KEDA has led a delegation to Egypt for the 20th anniversary of diplomatic ties and made 16 visits in two and a half years, appeared twice on popular Egyptian state television talk shows to promote cooperation, and welcomed President el-Sisi's state visit to Korea on 2 March 2016.</p>
          <blockquote>“I hope the fairy-tale story of a friend from 27 years ago, who became a president and invited my whole family, will grow through KEDA into a beautiful story between our two countries — longer, deeper and larger.”</blockquote>
          <p class="m-note">This account is based on the President's message of 7 May 2017.</p>
          <p class="m-sign">7 May 2017<small>Kang Woong-sik, President, Korean-Egyptian Development Association (KEDA)</small></p>
        `
      }
    },

    /* -------- Press: el-Sisi friendship -------- */
    'press-sisi': {
      kicker: { ko: '언론 보도', en: 'Press' },
      title: { ko: '영국 유학 시절 엘시시 대통령과의 우정이 만든 힘', en: 'A friendship formed at a British staff college' },
      body: {
        ko: `
          <p class="m-lead">2017년 10월 19일 모하메드 사이드 엘아싸르 이집트 방산물자부(MOMP) 장관이 서울 르메르디앙 호텔에 모습을 보였다. 경기도 성남 서울공항에서 열린 ‘방위산업 전시회’에 참가 차 방한 중인 그는 이집트에 진출 예정인 국내 중소기업 대표들과 만나기 위해 이 자리에 왔다.</p>
          <p>디스플레이 솔루션 기업인 ‘KREMS’, 산업용 배터리를 만드는 IBT배터리, 의료기기 제조사인 메디컬젠바디, 전기 절연체를 생산하는 고려애자 등이 그들이다. KREMS는 이미 방산물자부와 계약을 체결해 이집트에 공장을 세우고 있으며 내년부터 태블릿PC와 LED 패널 생산에 들어간다. 나머지 3개 기업은 엘아싸르 장관에게 궁금한 사항을 묻고 애로사항을 건의했다.</p>
          <p>국내 중소기업의 이집트 진출을 주선한 사람은 강웅식 한국이집트발전협회(KEDA) 회장이다. 육사 출신인 강 회장의 이집트와 인연은 압델 파타 엘시시 현 대통령을 만난 1991년으로 거슬러 올라간다. 강 회장은 최근 기자와 만나 “당시 육군 소령이었고, 국방부 파견으로 영국 왕립육군대학에서 1년 동안 유학하면서 엘시시 소령을 만나게 됐다”고 말했다.</p>
          <h4>엘시시 소령과 함께 통학하면서 우정이 싹트고, 가족 간에도 깊은 교분</h4>
          <p>강 회장은 “당시 50여 개국에서 외국군 장교들이 왔는데 이 중 영어를 모국어로 사용하지 않는 16개국은 본 교육 시작 전 2개월간 별도의 영어교육을 받았다”면서 “교육장소가 학생장교들이 머무는 관사 지역에서 100km 떨어져 있어, 유일하게 차를 갖고 있던 내가 이집트의 엘시시 소령을 비롯해 오만, 요르단, 모로코 장교들을 태워 먼 거리를 통학했다”고 설명했다.</p>
          <p>비록 중고차지만 강 소령은 이들을 정성껏 태우고 다녔다. 강 회장은 “날씨가 추운 날 가끔 시동이 꺼졌는데, 함께 차를 밀면서 더욱 각별한 우정이 싹텄다”고 회고했다. 이런 우정은 본 교육이 시작되면서 강 소령이 엘시시 소령의 가족을 초청해 한국 음식을 대접하고 아이들까지 같은 학교에 다니며 가장 친한 친구가 되는 등 가족 간 교류로 확대되어 더욱 깊어졌다.</p>
          <p>어느덧 시간이 흘러 1년의 영국 유학기간이 끝나고 강 소령과 엘시시 소령은 각자의 나라로 돌아갔다. 그리고 군 생활의 특성상 수시로 부대를 옮기다 보니 서로에게 연락할 여유도 없이 23년의 세월이 흘렀다. 강 소령은 2013년 3월 기갑여단장직을 마치고 대령으로 전역했다. 강 회장은 “그 해 7월쯤 우연히 뉴스를 보다가 이집트에 군사혁명이 발생했고 엘시시 소령이 국방장관인 것을 알게 됐다”고 말했다.</p>
          <h4>“강 소령 가족을 대통령 취임 후 이집트로 초청하고 싶다”</h4>
          <p>강 회장은 엘시시 장관과 연락하기 위해 여러 경로로 노력하던 중 베이징 주재 이집트 대사관의 국방무관이 장관과 친구라서 그를 통하면 연락이 가능하다는 사실을 알게 됐다. 2014년 2월 엘시시 장관을 만나러 가는 이집트 국방무관 편으로 편지와 함께 23년 전 엘시시 소령 가족과 찍은 사진 10여 장을 동봉했다. 이 사진을 본 엘시시 장관은 너무 기뻐하며 “강 소령 가족을 대통령 취임 후 이집트로 초청해 만나고 싶다”는 뜻을 전해왔다.</p>
          <p>2014년 5월 97.5%의 압도적 지지로 당선된 엘시시 대통령은 취임 직후 외국인으로는 최초로 강 회장 가족을 초청했다. 취임 직전 했던 약속을 대통령이 되어 지킨 것이다. 강 회장 가족이 이집트에 도착하자 공항에는 벤츠 차량과 경호원이 나왔고, 숙소는 대통령 궁에서 10분 거리에 있는 최고급 호텔 스위트룸에 마련돼 있었다.</p>
          <p>대통령 궁에 초청된 강 회장 가족은 엘시시 대통령 가족과 만찬을 하면서 옛날 얘기로 꽃을 피웠다. 이때 강 회장 아들이 23년 전 학교에서 그린 엘시시 대통령 아들의 그림을 꺼냈다. 당시 선생님이 가장 친한 친구를 그려보라고 해서 그렸던 것을 지금까지 간직해왔다가 이번에 가져온 것이다. 엘시시 대통령과 가족들은 그 그림을 보면서 매우 감동을 받았다고 한다.</p>
          <p>그 자리에서 엘시시 대통령은 “한국식 산업화 경험을 이집트에 도입하고 싶다. 한국 기업이 이집트 기업과 합작투자 형태로 진출할 수 있도록 앞장서 달라”고 요청했다. 강 회장도 엘시시 대통령을 만나러 이집트에 가면서 “기회가 주어지면 양국 발전에 기여할 수 있는 역할을 하겠다”며 준비한 내용이 있었기에 흔쾌히 수락했다.</p>
          <h4>한국 산업화 경험 이집트에 도입 위해 KEDA 설립</h4>
          <p>강 회장은 이집트에서 귀국 후 엘시시 대통령의 부탁을 실현하기 위해 2015년 4월 30일 ‘한국이집트발전협회(KEDA)’를 창립했고, 이듬해 8월 산업통상자원부의 사단법인 설립 허가를 받았다. 전 산업자원부 장관 출신인 이희범 2018 평창동계올림픽 조직위원장, 대표적 중동 진출 기업인 봉경건설의 주봉노 회장, 총리 출신의 이브라힘 마흐렙 이집트 대통령 경제고문을 명예회장으로 위촉해 중량감을 더했다.</p>
          <p>또 협회 업무를 보다 원활하게 추진하기 위해 현지에 이집트한국발전협회(회장 하산 엘 칼라)도 2017년 9월 설립했다. 강 회장은 지금까지 35차례 이집트를 방문했고, 양국의 산업 발전을 위한 가교 역할에 집중하면서 자선봉사 활동과 학술문화 교류 등 상호 우호관계를 증진하기 위해 노력했다. 그 결실이 2018년에 이르러 하나씩 나타나기 시작했다.</p>
          <p class="m-source">출처: 뉴스투데이 「전역군인 인생 2막」 (1) 강웅식 한국이집트발전협회(KEDA) 회장(상), 2019. 3. 26. <a class="inline-link" href="https://www.news2day.co.kr/article/20190326123384" target="_blank" rel="noopener">원문 보기</a></p>
        `,
        en: `
          <p class="m-lead">On 19 October 2017, Mohamed Saeed el-Assar, Egypt's Minister of Military Production (MOMP), was in Seoul at the Lermeridien Hotel to meet Korean SMEs preparing to enter Egypt during his visit for the defence exhibition at Seoul Air Base.</p>
          <p>They included KREMS (display solutions), IBT Battery (industrial batteries), Medical Genbody (medical devices) and Koryo Insulators (electrical insulation). KREMS had already signed a contract with MOMP and was building a factory in Egypt; the other three raised questions and difficulties with the minister.</p>
          <p>The man who brought the Korean SMEs together was Kang Woong-sik, President of the Korean-Egyptian Development Association (KEDA). His ties with Egypt go back to 1991, when he met Major Abdel Fattah el-Sisi at the Royal British Army Staff College, where Kang — an officer from the Korean Military Academy — was spending a year on secondment.</p>
          <h4>A friendship that began on the road to class — and grew between two families</h4>
          <p>Officers from some 50 countries attended the college; those from 16 non-English-speaking countries, Korea and Egypt included, first took a two-month English course. The course was held 100 km from the family quarters. “I was the only one with a car, so I drove Major el-Sisi, along with officers from Oman, Jordan and Morocco, to class every day,” Kang recalled. The car was second-hand, and when it stalled on cold days they pushed it together — “that is where the friendship grew,” he said.</p>
          <p>When the main course began, the two families visited each other and shared Korean meals, and their children attended the same primary school and became best friends. After the year ended they returned home; with the moves of military life they lost touch for 23 years. Kang retired as a colonel in March 2013, after commanding an armoured brigade. “That July I saw on the news that a military revolution had taken place in Egypt, and that el-Sisi had become Minister of Defence.”</p>
          <h4>“I want to invite Major Kang's family to Egypt after I take office”</h4>
          <p>Through a classmate at Egypt's embassy in Beijing, Kang sent a letter with some ten photographs of the el-Sisi family from 23 years earlier. When el-Sisi saw them he was delighted and sent word that he wished to invite the Kang family to Egypt after his inauguration.</p>
          <p>Elected in May 2014 with 97.5 per cent of the vote, President el-Sisi kept the promise within weeks and invited the Kang family that June — the first foreigners he received. A Mercedes and security officers met them at the airport, and they stayed at a deluxe hotel suite ten minutes from the Presidential Palace. At dinner, the families talked of old days. Kang's son brought out the portrait of el-Sisi's son that he had drawn at school 23 years before. The President and his family were deeply moved.</p>
          <p>There President el-Sisi asked Kang to bring Korea's industrialisation experience to Egypt and to lead Korean companies into joint ventures with Egyptian firms. Kang accepted, having prepared for such a request.</p>
          <h4>KEDA, founded to bring Korea's industrial experience to Egypt</h4>
          <p>After returning home, Kang founded the Korean-Egyptian Development Association on 30 April 2015 and received its nonprofit-corporation approval from the Ministry of Trade, Industry and Energy in August the following year. Lee Hee-beom, former Minister of Trade, Industry and Energy and chair of the PyeongChang 2018 Organising Committee; Joo Bong-ro, chairman of BongKyung Construction; and Ibrahim Mahlab, former Prime Minister and economic adviser to the Egyptian President, were named honorary presidents.</p>
          <p>In September 2017 KEDA Egypt was established in Cairo under Hassan El Kalla. President Kang has since visited Egypt 35 times, focusing on building a bridge for the two countries' industries, charitable work and academic and cultural exchange. From 2018 the results began to appear one by one.</p>
          <p class="m-source">Source: News2day, “A second career after the military” (1), 26 March 2019. <a class="inline-link" href="https://www.news2day.co.kr/article/20190326123384" target="_blank" rel="noopener">Read the original (Korean)</a></p>
        `
      }
    },

    /* -------- Press: Pope Francis -------- */
    'press-pope': {
      kicker: { ko: '언론 보도', en: 'Press' },
      title: { ko: '이집트 찾은 프란치스코 교황 “앗살라무 알라이쿰!”', en: 'Pope Francis in Egypt: “Assalamu Alaikum!”' },
      body: {
        ko: `
          <p class="m-lead">1박 2일 일정으로 이집트를 방문한 프란치스코 교황이 29일(현지시간) 카이로 경기장에서 약 2만 5,000여 명이 운집한 가운데 미사를 집전했다. 교황은 “평화만이 거룩한 것이다. 신의 이름으로 행할 수 있는 폭력 행위는 없다”고 말했다. 이어 “선동적인 포퓰리즘이 부상하고 있다”며 이는 평화에 도움이 되지 않는다고 비판했다.</p>
          <p>AFP통신에 따르면 이날 이른 아침부터 카이로 경기장엔 가톨릭 교도들이 탄 버스가 쏟아져 들어왔다. 새벽에 도착한 시암 갈리는 “교황을 보게 돼 너무 기쁘다. 나뿐만 아니라 모든 이집트인들에게 큰 영광”이라며 기대감을 표했다. 교황의 미사 집전을 맞아 경기장 주변 경비도 강화됐다. 수많은 경호 인력이 배치됐으며, 경기장 밖을 지나는 차량과 버스에 대한 검문이 진행됐다. 헬리콥터도 하늘에서 감시망을 강화했다. 가톨릭 교도들은 바티칸 깃발을 흔들며 교황을 환영했다. 교황은 경기장에서 골프 카트를 타고 입장하며 수천 명의 환영 인파에 인사했다.</p>
          <p>전날 교황은 이집트 아자르대 국제학술대회에 연사로 참석했다. 교황은 ‘당신에게 평화가 깃들길 바란다’는 의미의 아랍어 인사인 “앗살라무 알라이쿰!”이라며 첫 인사를 보내 박수 갈채를 받았다. 이어 교황은 “종교의 이름으로 또는 하나님의 이름으로 자행된 모든 형태의 폭력, 복수, 증오에 단호하게 ‘아니오’를 외치자”라고 말했다.</p>
          <p>교황의 이번 이집트 방문은 이달 초 이집트 자생 기독교인 콥트교회 폭탄테러 이후 이들에 대한 단결과 연대를 보여주기 위함이다. 교황은 폭탄 테러로 45명이 숨진 카이로 북부 콥트교회도 방문했다. 콥트교를 비롯해 이집트 기독교계 신자는 약 27만 2,000명으로 추산된다. 그중 콥트교는 이집트 전체 인구의 약 10%로 이슬람 지역에선 최대 그리스도 교회로 꼽힌다.</p>
          <p>28일(현지시간) 교황이 압델 파타 엘시시 이집트 대통령을 만난 자리에서 연설하고 있다.</p>
          <p class="m-source">출처: 뉴스1, 2017. 4. 29., 김윤정 기자</p>
        `,
        en: `
          <p class="m-lead">Pope Francis visited Egypt for two days. On 29 April 2017 he celebrated Mass at a Cairo stadium before a crowd of some 25,000 people, declaring that “only peace is holy; there is no violence that can be committed in God's name,” and warning against “populist demagoguery”.</p>
          <p>From early morning buses of Catholic faithful poured into the stadium, many waving Vatican flags. Security was tightened around the venue, with checks on passing vehicles and helicopters overhead. The Pope entered on a golf cart to greet the crowds.</p>
          <p>The previous day he addressed an international peace conference at Al-Azhar University, opening with the Arabic greeting “Assalamu Alaikum” — “peace be upon you” — to applause, and urging a firm “no” to every form of violence, revenge and hatred committed in the name of religion.</p>
          <p>The visit, two weeks after bomb attacks on Coptic churches in which 45 people died, was a gesture of solidarity with Egypt's Coptic Christians. The Pope also visited the Coptic cathedral in northern Cairo. Coptic Christians make up about 10 per cent of Egypt's population, the largest Christian community in the region.</p>
          <p>On 28 April the Pope met President Abdel Fattah el-Sisi in Cairo.</p>
          <p class="m-source">Source: News1, 29 April 2017, reporter Kim Yun-jeong (Korean).</p>
        `
      }
    },

    /* -------- Activities -------- */
    'act-16': {
      kicker: { ko: '이집트 방문 · 제16차', en: 'Egypt visit · 16th delegation' },
      title: { ko: '제16차 이집트 방문 (2017. 2 ~ 5)', en: '16th Delegation to Egypt (Feb–May 2017)' },
      body: {
        ko: `
          <p class="m-lead">2017년 봄, KEDA는 산업통상자원부 국제기술교류지원재단의 후원으로 27명 규모의 방문단을 이집트에 파견하고, 이어 강웅식 협회장이 현지를 방문해 협력 사업을 구체화했습니다.</p>
          <h4>27명 방문단 파견 (2017. 2. 4 ~ 11)</h4>
          <ul>
            <li>국제기술교류지원재단의 후원으로 27명 방문단이 이집트를 방문했습니다.</li>
            <li>MOMP(국방물자생산부)를 비롯한 현지 정부기관·기업단체와 6건의 MOU를 체결하고, 한국 관련 제품 설명회와 현지 합작생산·수출 관련 토의를 진행했습니다.</li>
            <li>같은 달 MOMP와 KEDA 간 MOU가 체결되어, 이후 합작투자(JV) 추진의 법적 기반이 마련되었습니다.</li>
          </ul>
          <h4>협회장 현지 방문 (2017. 4. 19 ~ 5. 6)</h4>
          <ul>
            <li>MOMP MOU에 따른 3개 업체 초청으로 2단계 프로젝트를 구체화했습니다.</li>
            <li>이집트 측 명예회장인 마흐렙 전 총리(당시 대통령 경제고문)가 이희범 명예회장과 강 회장의 초청으로 방한하기로 합의했습니다.</li>
            <li>KEDA 이집트의 법인 등록과 사무실 개소를 합의했습니다(이집트 측 회장 하산 엘 칼라).</li>
            <li>강웅식 회장이 BUC 대학 재단 이사 및 초빙교수로 위촉되었고, 대학에 한국어과와 한국문화센터를 개설하는 방안을 이집트 주재 한국대사와 논의했습니다.</li>
            <li>주이집트 한국대사관 초청 오찬·만찬을 통해 협회 활동을 소개하고 협력 지원을 약속받았습니다.</li>
          </ul>
        `,
        en: `
          <p class="m-lead">In the spring of 2017 KEDA sent a 27-member delegation to Egypt, sponsored by the Ministry of Trade, Industry and Energy's International Technology Cooperation Foundation, and President Kang followed with a visit to move cooperation forward.</p>
          <h4>27-member delegation (4–11 February 2017)</h4>
          <ul>
            <li>The delegation visited Egypt with support from the International Technology Cooperation Foundation.</li>
            <li>It signed six MOUs with Egyptian government bodies and business organisations including MOMP, and held a briefing on Korean products and talks on local joint production and export.</li>
            <li>That month KEDA and MOMP signed their own MOU, providing the legal basis for later joint ventures.</li>
          </ul>
          <h4>President's visit (19 April–6 May 2017)</h4>
          <ul>
            <li>The second-stage projects were specified with three companies invited under the MOMP MOU.</li>
            <li>Egypt's honorary president Ibrahim Mahlab, former Prime Minister and then economic adviser to the President, agreed to visit Korea at the invitation of honorary president Lee Hee-beom and President Kang.</li>
            <li>KEDA Egypt's legal registration and the opening of its office were agreed (Egypt side president Hassan El Kalla).</li>
            <li>President Kang was appointed a board member and visiting professor of BUC, and discussed opening a Korean language department and Korea Culture Centre with Korea's ambassador to Egypt.</li>
            <li>The association presented its work at a luncheon and dinner hosted by the Korean Embassy in Egypt and received a promise of support.</li>
          </ul>
        `
      }
    },

    'act-17': {
      kicker: { ko: '이집트 방문 · 제17차', en: 'Egypt visit · 17th delegation' },
      title: { ko: '제17차 이집트 방문 (2017. 6. 18 ~ 6. 25)', en: '17th Delegation to Egypt (18–25 June 2017)' },
      body: {
        ko: `
          <p class="m-lead">2017년 6월 18일부터 25일까지 이어진 제17차 방문은 아랍권 행사 참석과 스마트시티 협력이라는 두 가지 성과를 남겼습니다.</p>
          <ul>
            <li>6월 18일: 엘시시 대통령 후원으로 열린 아랍여성투자연합(AWIU)·여성기업인발전협회(BWD) 행사에 Honorary Guest(주빈)로 초청받아 참석했습니다. 행사는 육군이 관리하는 엘 마사(El MASAH) 호텔 회의장에서 열렸고, 외교부·국방부 대표와 종교 지도자들이 함께했습니다.</li>
            <li>6월 21일: MOMP 예하 144공장을 방문해 매그디 회장의 브리핑을 듣고, 한국 건아정보기술–MOMP–KEDA 간 스마트시티 IT 솔루션 합작투자 MOU를 체결하기로 합의했습니다.</li>
            <li>신행정수도 스마트시티 프로젝트를 총괄하는 관계자로부터 한국 기업의 참여 기회를 약속받고 RFP 초안을 요청했습니다.</li>
            <li>같은 달 강웅식 회장이 BUC 대학(Badr University in Cairo)의 재단 이사 및 초빙교수로 위촉되었습니다.</li>
          </ul>
        `,
        en: `
          <p class="m-lead">The 17th visit, from 18 to 25 June 2017, produced two results: a seat at an Arab business gathering and a smart-city cooperation agreement.</p>
          <ul>
            <li>18 June: KEDA attended as honorary guest the event of the Arab Women Investors Union (AWIU) and the Business Women Development Association (BWD), held under the auspices of President el-Sisi at the El MASAH Hotel with representatives of the foreign and defence ministries and religious leaders.</li>
            <li>21 June: The delegation visited MOMP's Factory 144, received a briefing from General Magdy, and agreed to sign a smart-city IT solutions joint-venture MOU between Korea's Geon-A Information Technology, MOMP and KEDA.</li>
            <li>Officials in charge of the New Administrative Capital's smart-city project promised Korean companies a role and requested the RFP draft.</li>
            <li>That month President Kang was appointed a board member and visiting professor of Badr University in Cairo (BUC).</li>
          </ul>
        `
      }
    },

    'act-18': {
      kicker: { ko: '이집트 방문 · 제18차', en: 'Egypt visit · 18th delegation' },
      title: { ko: '제18차 이집트 방문 (2017. 7. 21 ~ 8. 9)', en: '18th Delegation to Egypt (21 July–9 August 2017)' },
      body: {
        ko: `
          <p class="m-lead">2017년 7월 21일부터 8월 9일까지 20일에 걸친 방문에서는 첫 합작투자 기본계약과 이집트 방송 출연, 주지사 면담이 이어졌습니다.</p>
          <ul>
            <li>이집트 MOMP 산하 KAHA 공장의 히샴 회장과 한국 IBT 배터리 대표가 니켈-알칼리 배터리 합작투자(JV) 기본계약을 체결했습니다(하산 MOMP 차관 배석). 카이로 대학의 타당성 조사(FS)가 완료되는 대로 합작공장 설립을 추진했습니다.</li>
            <li>7월 29일: 이집트 국영방송 Nile TV 생방송 「Money means Business」에 출연해 한국과 이집트의 친선 및 경제·문화·교육 분야 교류를 소개했습니다.</li>
            <li>베니수에프 주지사 면담: 마을 오수처리(MBR 공법, 1차 500개소), 아로마틱 플랜트, 토마토·마늘·오렌지·양파·우유 가공공장 등 3개 프로젝트에 한국 기업의 참여를 요청받았습니다.</li>
            <li>KEDA 이집트 본부가 있는 BUC 대학에 협회기를 전달하고, 엘 칼라 회장과 협회 운영·스마트시티 지원·한국 대학과의 자매결연을 논의했습니다.</li>
          </ul>
        `,
        en: `
          <p class="m-lead">The 20-day visit from 21 July to 9 August 2017 brought the first joint-venture agreement, an appearance on Egyptian television and a meeting with a provincial governor.</p>
          <ul>
            <li>Chairman Hisham of KAHA Factory, under MOMP, and the CEO of Korea's IBT Battery signed a basic joint-venture agreement for nickel-alkaline batteries, with Deputy Minister Hassan of MOMP in attendance. The joint plant was to proceed once Cairo University completed the feasibility study.</li>
            <li>29 July: KEDA appeared live on the Egyptian state broadcaster Nile TV's Money means Business, presenting Korea–Egypt friendship and cooperation in the economy, culture and education.</li>
            <li>Meeting with the Governor of Beni Suef: Korean companies were invited to three projects — village wastewater treatment (MBR, 500 units in the first phase), an aromatic plant, and processing plants for tomatoes, garlic, oranges, onions and milk.</li>
            <li>The association presented its flag to BUC, home of KEDA Egypt, and discussed association management, smart-city support and sisterhood with Korean universities with President El Kalla.</li>
          </ul>
        `
      }
    },

    'act-19': {
      kicker: { ko: '이집트 방문 · 제19차', en: 'Egypt visit · 19th delegation' },
      title: { ko: '제19차 이집트 방문 (2017. 8. 23 ~ 9. 1)', en: '19th Delegation to Egypt (23 August–1 September 2017)' },
      body: {
        ko: `
          <p class="m-lead">2017년 8월 23일부터 9월 1일까지 KEDA 이집트 엘 칼라 회장의 초청으로 진행된 방문으로, 현지 협회 조직이 본격적으로 가동되기 시작했습니다.</p>
          <ul>
            <li>8월 28일: 엘 칼라 회장 초청 면담·만찬에 이어, 마흐렙 대통령 경제고문(전 총리) 주최로 나일강 유람선의 아랍 컨트랙터 클럽(Arab Contractors Club) VIP 라운지에서 면담을 가졌습니다.</li>
            <li>KEDA 이집트 첫 임원 회의를 열고 배터리, CCTV, LED, 의료기기, 스마트시티 프로젝트 진행 상황을 점검했습니다.</li>
            <li>베니수에프주를 방문해 막(MBR) 기술 기반 하수처리시설 현장을 살피고 주지사와 추가 면담을 진행했습니다.</li>
            <li>이집트 현지 법인 등록 절차와 한국어·아랍어·영어 홈페이지 구축을 논의했습니다.</li>
          </ul>
        `,
        en: `
          <p class="m-lead">Invited by KEDA Egypt President Hassan El Kalla, the delegation visited from 23 August to 1 September 2017 and saw the local organisation begin operating in earnest.</p>
          <ul>
            <li>28 August: Following a meeting and dinner hosted by President El Kalla, the delegation met Ibrahim Mahlab, economic adviser to the President and former Prime Minister, in the VIP lounge of the Arab Contractors Club on the Nile.</li>
            <li>The first board meeting of KEDA Egypt reviewed progress on batteries, CCTV, LED, medical devices and smart-city projects.</li>
            <li>The delegation visited a wastewater treatment site in Beni Suef using membrane technology and held a further meeting with the Governor.</li>
            <li>The registration of the Egyptian entity and a Korean–Arabic–English website were discussed.</li>
          </ul>
        `
      }
    },

    'act-20': {
      kicker: { ko: '이집트 방문 · 제20차', en: 'Egypt visit · 20th delegation' },
      title: { ko: '제20차 이집트 방문 (2017. 9. 24 ~ 10. 13)', en: '20th Delegation to Egypt (24 September–13 October 2017)' },
      body: {
        ko: `
          <p class="m-lead">2017년 9월 24일부터 10월 13일까지 이어진 제20차 방문에서는 MOMP 장관과의 면담과 LED 합작투자 기본계약 체결이 성사되었습니다.</p>
          <ul>
            <li>아싸르 MOMP 장관 면담: KEDA·MOMP·이집트 측 공장·한국 기업이 각각 1명씩 파견하는 특별위원회를 구성해 합작투자를 신속히 추진하기로 합의했습니다.</li>
            <li>10월 1일: KEDA 후원 아래 MOMP 예하 벤하 공장의 호삼 회장과 KR EMS 이영태 회장이 LED 합작투자 기본계약(Principal Agreement)을 체결했습니다.</li>
            <li>홍해 후르가다에서 열린 아랍·아프리카 투자 비즈니스 포럼에 참석했습니다.</li>
            <li>아싸르 장관이 국방부 초청으로 방한한 10월 19일, 서울 르메르디앙 호텔에서 회원사 및 합작투자 참여 기업 대표들과 간담회를 열었습니다.</li>
            <li>아싸르 장관은 면담 후 MOMP 기념패를 증정했습니다.</li>
          </ul>
        `,
        en: `
          <p class="m-lead">The 20th visit, from 24 September to 13 October 2017, produced a meeting with the MOMP Minister and the basic LED joint-venture agreement.</p>
          <ul>
            <li>Meeting with Minister el-Assar of MOMP: the two sides agreed to form a special committee with one representative each from KEDA, MOMP, the Egyptian factory and the Korean company to move joint ventures forward quickly.</li>
            <li>1 October: Under KEDA's auspices, Chairman Hosam of MOMP's Benha factory and President Lee Young-tae of KR EMS signed the LED joint-venture principal agreement.</li>
            <li>The delegation attended the Arab–African investment business forum at Hurghada on the Red Sea.</li>
            <li>On 19 October, when Minister el-Assar visited Korea at the invitation of the Ministry of National Defense, a meeting with member companies was held at the Lermeridien Hotel in Seoul.</li>
            <li>The Minister presented MOMP's commemorative plaque.</li>
          </ul>
        `
      }
    },

    'act-21': {
      kicker: { ko: '이집트 방문 · 제21차', en: 'Egypt visit · 21st delegation' },
      title: { ko: '제21차 이집트 방문 (2017. 10. 25 ~ 11. 6)', en: '21st Delegation to Egypt (25 October–6 November 2017)' },
      body: {
        ko: `
          <p class="m-lead">2017년 10월 25일부터 11월 6일까지 진행된 방문은 미디어·콘텐츠 협력과 이집트 중소기업 연합과의 MOU로 이어졌습니다.</p>
          <ul>
            <li>이집트 미디어프로덕션시티(EMPC)를 방문해 오사마 헤이칼 회장(전 정보장관)과 IPTV 및 콘텐츠 협력을 논의했고, 알 아흐람과 Youm7에 관련 소식이 보도되었습니다.</li>
            <li>카이로 근교의 10th of Ramadan 산업단지(약 4,000개 공장 입주)를 견학했습니다.</li>
            <li>이집트 중소기업중앙회격인 FEDA(경제개발협회연합)와 MOU 조인식을 가졌습니다(엘 칼라 KEDA 이집트 회장 함께).</li>
            <li>쿠웨이트를 방문해 Nawaf Universal Group 회장과 인프라·주택·주유소 100개 건설 프로젝트 등을 논의했습니다.</li>
          </ul>
        `,
        en: `
          <p class="m-lead">The visit from 25 October to 6 November 2017 led to media cooperation and an MOU with Egypt's federation of small-business associations.</p>
          <ul>
            <li>The delegation visited Egypt's Media Production City (EMPC) and discussed IPTV and content cooperation with its head, Osama Heikal, a former information minister; Al-Ahram and Youm7 reported the visit.</li>
            <li>The delegation toured the 10th of Ramadan industrial zone near Cairo, home to some 4,000 factories.</li>
            <li>KEDA signed an MOU with FEDA, the Federation of Economic Development Associations, together with KEDA Egypt President El Kalla.</li>
            <li>In Kuwait the delegation met the chairman of Nawaf Universal Group to discuss infrastructure, housing and 100 petrol stations.</li>
          </ul>
        `
      }
    },

    'act-22': {
      kicker: { ko: '이집트 방문 · 제22차', en: 'Egypt visit · 22nd delegation' },
      title: { ko: '제22차 이집트 방문 (2018. 5)', en: '22nd Delegation to Egypt (May 2018)' },
      body: {
        ko: `
          <p class="m-lead">2018년 5월, KEDA 대표단은 BUC 대학 엘 칼라 이사장의 초청으로 카이로를 방문해 대학 교류와 협회 소개를 진행했습니다.</p>
          <ul>
            <li>BUC 대학에서 윤여철 주이집트 한국대사와 함께 협회를 소개하는 시간을 가졌습니다.</li>
            <li>인천대학교 조동성 총장과 BUC 엘 칼라 이사장 간 국제 학생 교류 MOU가 체결되었습니다.</li>
          </ul>
        `,
        en: `
          <p class="m-lead">In May 2018 the KEDA delegation visited Cairo at the invitation of BUC Chairman Hassan El Kalla for university exchange and a presentation of the association.</p>
          <ul>
            <li>At BUC, KEDA introduced the association together with Ambassador Yoon Yeo-cheol of Korea to Egypt.</li>
            <li>President Cho Dong-sung of Incheon National University and BUC Chairman El Kalla signed an international student-exchange MOU.</li>
          </ul>
        `
      }
    },

    'act-momp': {
      kicker: { ko: 'MOU·협약', en: 'MOU' },
      title: { ko: 'MOMP(이집트 국방물자생산부) MOU 체결 (2017. 2)', en: 'MOU with MOMP — Ministry of Military Production in Egypt (Feb 2017)' },
      body: {
        ko: `
          <p class="m-lead">2017년 2월 KEDA는 이집트 국방물자생산부(MOMP)와 MOU를 체결하고, 한국 중소·중견기업과 MOMP 산하 공장 간 합작투자를 지원하는 공식 통로를 확보했습니다. 초기 자료에는 MOMP가 MOPP로 표기되기도 합니다.</p>
          <ul>
            <li>2017년 2월: KEDA와 MOMP 간 MOU 체결. 이 MOU는 이후 배터리·LED·의료기기·태블릿 등 여러 합작투자 협의의 법적 근거가 되었습니다.</li>
            <li>2017년 2월 27일: 27명 방문단이 MOMP를 방문해 한국 관련 제품 설명회와 현지 합작생산·수출 관련 토의를 진행했습니다.</li>
            <li>2017년 3월 17일 ~ 4월 2일: MOMP 합작투자(JV) 추진단이 한국을 방문해 기업체 실사를 진행했습니다.</li>
            <li>2017년 7월: IBT 배터리–KAHA 공장 JV 기본계약, 10월: KR EMS–벤하 공장 LED JV 기본계약으로 이어졌습니다.</li>
            <li>MOMP 아싸르 장관은 2017년 10월 서울 르메르디앙 호텔에서 회원사 대표들과 별도 간담회를 가졌습니다.</li>
          </ul>
        `,
        en: `
          <p class="m-lead">In February 2017 KEDA signed an MOU with Egypt's Ministry of Military Production (MOMP), securing an official channel for joint ventures between Korean small and mid-sized companies and MOMP's factories. Early materials also render the ministry's acronym as MOPP.</p>
          <ul>
            <li>February 2017: KEDA–MOMP MOU signed, becoming the legal basis for later talks on batteries, LED, medical devices and tablets.</li>
            <li>27 February 2017: The 27-member delegation visited MOMP for a briefing on Korean products and talks on local joint production and export.</li>
            <li>17 March–2 April 2017: MOMP's joint-venture mission visited Korea for factory inspections.</li>
            <li>July 2017: IBT Battery–KAHA factory basic JV agreement; October 2017: KR EMS–Benha factory LED JV agreement.</li>
            <li>In October 2017 Minister el-Assar of MOMP held a separate meeting with member companies at the Lermeridien Hotel in Seoul.</li>
          </ul>
        `
      }
    },

    'act-network': {
      kicker: { ko: 'MOU·협약', en: 'MOU' },
      title: { ko: '국내외 협력 네트워크 확대 (2023 ~ 2024)', en: 'Widening the cooperation network (2023–2024)' },
      body: {
        ko: `
          <p class="m-lead">2023년 이후 KEDA는 국내 기관 및 이집트 기업과의 협약을 확대하며 회원사를 위한 협력 창구를 넓혀 왔습니다.</p>
          <ul>
            <li>2023년 10월: 인천경영자총연합회와 MOU 체결 — 인천 중소기업의 수에즈 자유무역지대 진출과 공동개발, 한-이 문화경제교류 사절단 운영을 위한 협력.</li>
            <li>2023년 정기총회: 울산 경제인 모임 6223미래포럼과 상호협력 MOU 체결.</li>
            <li>글로벌장보고재단(이사장 김덕룡)과 해양문화·해양산업 교류를 위한 MOU 체결.</li>
            <li>현지 El Sewedy 그룹과 상호 비즈니스 협약 체결.</li>
            <li>2024년: 경북도지사 방문 및 이집트 수에즈 산업단지 소개회 개최.</li>
          </ul>
        `,
        en: `
          <p class="m-lead">Since 2023 KEDA has broadened its agreements with Korean institutions and Egyptian companies, widening the channels available to members.</p>
          <ul>
            <li>October 2023: MOU with the Incheon Employers Federation to help Incheon SMEs enter the Suez free trade zone and to run a Korea–Egypt cultural and economic exchange delegation.</li>
            <li>2023 Annual General Meeting: cooperation MOU with Ulsan's 6223 Future Forum.</li>
            <li>MOU with the Global Jang Bogo Foundation (Chairman Kim Deok-ryong) for maritime culture and industry exchange.</li>
            <li>Business agreement with Egypt's El Sewedy Group.</li>
            <li>2024: Visit of the Governor of Gyeongbuk and a briefing on Egypt's Suez industrial zone.</li>
          </ul>
        `
      }
    },

    'act-agm': {
      kicker: { ko: '총회·연찬', en: 'General meeting' },
      title: { ko: '2023년 KEDA 정기총회 및 연찬회 (2023. 10. 26)', en: '2023 KEDA Annual General Meeting (26 October 2023)' },
      body: {
        ko: `
          <p class="m-lead">2023년 10월 26일 서울 영등포구 공군호텔에서 2023년 KEDA 정기총회·연찬회가 열렸습니다.</p>
          <ul>
            <li>이희범 명예회장(전 산업자원부 장관), 김덕룡 전 의원 등 140여 명이 참석했습니다.</li>
            <li>이희범 명예회장과 김덕룡 전 의원의 축사, 이집트측 협회 사무총장 사미르의 영상 축사가 이어졌습니다.</li>
            <li>글로벌장보고재단, 6223미래포럼과 상호 협력 MOU를 체결했습니다.</li>
            <li>강웅식 회장의 연임을 참석자 만장일치로 의결했습니다. 부회장에 장석모 TIN뉴스 회장, 김칠주 국제행정사, 감사에 배봉원 장로, 정경모 변호사를 선임했습니다.</li>
            <li>아흐메드 아마위 이집트대사관 경제 담당 상무관, 이양구 전 우크라이나 대사, 이석구 UAE 대사, 박웅철 전 예멘 대사, 최종문 전 외교부 차관 등이 참석했습니다.</li>
          </ul>
        `,
        en: `
          <p class="m-lead">The 2023 KEDA Annual General Meeting and workshop was held at the Air Force Hotel in Yeongdeungpo-gu, Seoul on 26 October 2023.</p>
          <ul>
            <li>Some 140 people attended, including honorary president Lee Hee-beom (former Minister of Trade, Industry and Energy) and former lawmaker Kim Deok-ryong.</li>
            <li>Remarks were given by honorary president Lee and former lawmaker Kim, followed by a video message from Samir, Secretary General on the Egyptian side.</li>
            <li>Cooperation MOUs were signed with the Global Jang Bogo Foundation and the 6223 Future Forum.</li>
            <li>President Kang Woong-sik was re-elected unanimously. TIN News chairman Jang Seok-mo and international administrator Kim Chil-joo were named vice presidents; elder Bae Bong-won and lawyer Chung Kyung-mo auditors.</li>
            <li>Among the guests were Ahmed Amawi, commercial counsellor at the Egyptian Embassy, former ambassadors Lee Yang-gu (Ukraine), Lee Seok-gu (UAE) and Park Woong-chul (Yemen), and former Vice Minister of Foreign Affairs Choi Jong-moon.</li>
          </ul>
        `
      }
    },

    'act-social': {
      kicker: { ko: '사회공헌', en: 'Social contribution' },
      title: { ko: '이집트 의료봉사와 자립 지원 (2015 ~ 2023)', en: 'Medical service and self-reliance support in Egypt (2015–2023)' },
      body: {
        ko: `
          <p class="m-lead">KEDA는 이집트 현지 사회를 위한 의료·복지 지원 활동을 꾸준히 이어 왔습니다.</p>
          <ul>
            <li>의료 봉사: 서울대 정필훈 교수 charity팀이 알 아자르(Al-Azhar) 대학 특수병원에서 언청이·안면기형 어린이 환자 30명을 대상으로 무료 수술을 진행했습니다(2018. 11). 2023년에는 정필훈 교수 등 8명의 의사·간호사가 어린이 환자 21명을 무료 시술했습니다.</li>
            <li>친환경 양계 프로그램: 가난한 이집트 농가 두 곳에 자금과 기술을 지원하고, 창출된 이윤으로 인접 농가를 돕는 자립형 사업을 운영했습니다.</li>
            <li>2015년 문경 세계군인체육대회에 참가한 이집트 선수단(146명)을 대상으로 의료 지원과 격려 방문을 진행했습니다.</li>
          </ul>
        `,
        en: `
          <p class="m-lead">KEDA has maintained medical and welfare support for communities in Egypt.</p>
          <ul>
            <li>Medical service: Professor Chung Phil-hoon's charity team from Seoul National University performed free surgery on 30 children with cleft lip and facial deformities at Al-Azhar University Specialized Hospital (November 2018). In 2023 Professor Chung and eight doctors and nurses treated 21 children free of charge.</li>
            <li>Eco-friendly poultry programme: seed money and technology for two poor Egyptian farming households, with profits used to support neighbouring households.</li>
            <li>Medical support and a visit to the 146-member Egyptian team at the 2015 World Military Games in Mungyeong, Korea.</li>
          </ul>
        `
      }
    }
  });

  /* --------- Modal engine --------- */
  var modal = $('#modal'), modalKicker = $('#modalKicker'), modalTitle = $('#modalTitle'), modalBody = $('#modalBody');
  var modalKey = null, lastFocus = null;

  function renderModal(key) {
    var data = MODALS[key];
    if (!data) return;
    var lang = currentLang();
    var pick = function (obj) {
      if (!obj) return '';
      if (obj[lang]) return obj[lang];
      if (lang === 'ar' && obj.en) return obj.en;
      return obj.ko || obj.en || '';
    };
    modalKicker.textContent = pick(data.kicker);
    modalTitle.textContent = pick(data.title);
    var body = pick(data.body);
    if (lang === 'ar' && data.body && !data.body.ar) {
      body = '<p class="m-note" dir="rtl" style="text-align:right">التفاصيل الكاملة أدناه باللغة الإنجليزية.</p>' + body;
    }
    modalBody.innerHTML = body;
    modalBody.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    modalBody.scrollTop = 0;
  }

  function openModal(key) {
    if (!MODALS[key] || !modal) return;
    modalKey = key;
    lastFocus = document.activeElement;
    renderModal(key);
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    var closeBtn = $('.modal-close', modal);
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    if (!modal || !modal.classList.contains('open')) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    modalKey = null;
    document.body.style.overflow = '';
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  }

  $$('[data-modal]').forEach(function (el) {
    el.addEventListener('click', function () { openModal(el.getAttribute('data-modal')); });
  });
  if (modal) {
    $$('[data-close="modal"]', modal).forEach(function (el) { el.addEventListener('click', closeModal); });
    modal.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      var focusable = $$('button, a[href], [tabindex]:not([tabindex="-1"])', modal).filter(function (el) { return el.offsetParent !== null; });
      if (!focusable.length) return;
      var first = focusable[0], last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  /* --------- Lightbox --------- */
  var gItems = $$('.g-item');
  var lb = $('#lightbox'), lbImg = $('#lbImg'), lbCap = $('#lbCap'), lbCount = $('#lbCount');
  var lightboxIndex = -1;

  function renderLightbox() {
    if (lightboxIndex < 0 || lightboxIndex >= gItems.length) return;
    var item = gItems[lightboxIndex];
    var img = $('img', item);
    var lang = currentLang();
    var capEl = $('.g-cap.' + (lang === 'en' ? 'only-en' : 'only-ko'), item) || $('.g-cap', item);
    lbImg.src = img.getAttribute('src');
    lbImg.alt = img.alt;
    lbCap.textContent = capEl ? capEl.textContent.trim() : '';
    lbCount.textContent = (lightboxIndex + 1) + ' / ' + gItems.length;
  }
  function openLightbox(i) {
    lightboxIndex = i;
    lastFocus = document.activeElement;
    renderLightbox();
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    $('#lbClose').focus();
  }
  function closeLightbox() {
    if (!lb.classList.contains('open')) return;
    lb.classList.remove('open');
    lb.setAttribute('aria-hidden', 'true');
    lightboxIndex = -1;
    document.body.style.overflow = '';
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  }
  function stepLightbox(d) {
    if (lightboxIndex < 0) return;
    lightboxIndex = (lightboxIndex + d + gItems.length) % gItems.length;
    renderLightbox();
  }
  gItems.forEach(function (item, i) {
    item.addEventListener('click', function () { openLightbox(i); });
  });
  $('#lbClose').addEventListener('click', closeLightbox);
  $('#lbPrev').addEventListener('click', function () { stepLightbox(-1); });
  $('#lbNext').addEventListener('click', function () { stepLightbox(1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLightbox(); });

  /* --------- Global keys --------- */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (lb.classList.contains('open')) closeLightbox();
      else if (modal.classList.contains('open')) closeModal();
      else closeMenu();
    } else if (lb.classList.contains('open')) {
      if (e.key === 'ArrowLeft') stepLightbox(-1);
      else if (e.key === 'ArrowRight') stepLightbox(1);
    }
  });

  /* --------- Footer year --------- */
  var yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* --------- Initial sync --------- */
  setLang(currentLang());
})();
