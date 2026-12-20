# 한국-이집트발전협회(KEDA) 공식 홈페이지

사단법인 한국-이집트발전협회(Korean-Egyptian Development Association)의 공식 홈페이지 소스입니다.
GitHub Pages(`main` 브랜치 루트)로 배포되며, 추후 `www.ekeda.org` 도메인 연결을 전제로 상대 경로만 사용합니다.

## 구성

| 경로 | 내용 |
|---|---|
| `index.html` | 단일 페이지 홈페이지 (국문 / 영문 전환, 섹션 앵커, 모달, 라이트박스) |
| `assets/css/style.css` | 전체 스타일 (Noto Sans KR · Noto Serif KR, 반응형 390px~1440px) |
| `assets/js/app.js` | 언어 전환, 모바일 메뉴, 활동 필터, 상세 모달, 사진 라이트박스 |
| `assets/img/` | KEDA 로고·파비콘·조직도·대표 이미지 및 웹 최적화 활동 사진 |
| `.nojekyll` | GitHub Pages Jekyll 처리 생략 |

## 페이지 구성

1. **Hero** — KEDA 원형 로고, 슬로건, 핵심 지표, 주요 섹션 바로가기
2. **협회 소개** — 설립 목적·개요, KEDA 한눈에, 3대 활동 축
   - 협회장 인사말(2024년 신년사 요약 + 전문 모달)
   - 설립 배경·창립 이야기(요약 + 전문 모달)
   - 연혁(2015~2024), 조직도 및 협회장 약력
3. **주요 활동** — 제16~22차 이집트 방문, MOMP MOU, 국내외 협력 네트워크, 2023 정기총회, 사회공헌 (분류 필터·상세 모달), 활동 사진 15컷 갤러리
4. **홍보 영상·언론 보도** — KEDA 60초 홍보 영상(YouTube `GPo9mtTg3Qo`), 2023 정기총회·2016 총회 영상 링크, 주요 기사(기사 전문 모달)
5. **회원사·가입 안내** — 주요 회원사, 가입 혜택 8가지, 가입 절차
6. **Contact** — 공식 페이스북(`facebook.com/eKEDA.org`), 사무국 이메일, 공식 도메인 안내

## 국문 / 영문 전환

우측 상단 `KO / EN` 버튼으로 전환합니다. 별도 페이지 없이 모든 본문·모달·캡션이 언어에 맞게 바뀌며, 선택 언어는 브라우저에 저장됩니다.

## 배포

- 저장소: `shindubi/keda` (public)
- 배포: GitHub Pages, `main` 브랜치 루트, 커스텀 도메인 https://www.ekeda.org/ (루트 `CNAME`)
- 도메인 연결 시: 저장소 루트에 `CNAME`(`www.ekeda.org`) 추가 후 DNS 설정

## 자료 출처

- 콘텐츠·사진: 한국-이집트발전협회 워드프레스 백업 자료(`ekedaorg.wordpress.com`, 2026-12-20 백업)
- 영상: KEDA 유튜브 채널 (https://youtu.be/GPo9mtTg3Qo, https://youtu.be/bpsDYxbmv9U, https://youtu.be/1Ms4HTNavI4)
- 주요 보도: 뉴스투데이(2019-03-26), 뉴스1(2017-04-29), 월간조선(2025-09)
- 로고와 사진의 저작권은 한국-이집트발전협회에 있습니다.

© 사단법인 한국-이집트발전협회(KEDA)
