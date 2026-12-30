# comnori.github.io

Astro와 MDX로 만든 Yongsik Yun의 프리랜서 개발자 홈페이지와 기술 블로그입니다.

## 로컬 개발

Node.js 24와 npm을 사용합니다.

```sh
npm ci
npm run dev
```

기본 포트는 8000입니다. `npm run build`로 정적 사이트를 생성하고 `npm run check:pages`로 배포 파일을 검사합니다. `npm run preview`로 빌드 결과를 확인할 수 있습니다.

## GitHub Pages 배포

`main`에 푸시하면 [Deploy Astro to Pages](https://github.com/comnori/comnori.github.io/actions/workflows/pages.yml)가 [홈페이지](https://comnori.github.io/)를 자동 배포합니다. [워크플로](.github/workflows/pages.yml)는 Node.js 24에서 `npm ci`, `npm test`, `npm run build`, `npm run check:pages`를 실행하고 모두 성공한 경우에만 `dist/`를 게시합니다.

- `main` 대상 PR은 테스트와 빌드, 파일 검증까지만 진행합니다.
- 같은 버전을 다시 배포하려면 **Run workflow**에서 `main`을 선택합니다. 이전 버전으로 복구하려면 문제를 일으킨 변경을 취소하는 커밋을 `main`에 푸시합니다.
- `github-pages` 환경에서 `main` 배포를 허용해야 합니다. GitHub가 발급하는 토큰을 사용하며 `pages: write`와 `id-token: write` 권한은 배포 작업에만 부여합니다.
- 기존 `gh-pages` 브랜치가 Pages 원본으로 남아 있는 경우 이 브랜치에 직접 푸시하면 최신 배포를 덮어쓸 수 있습니다. [Pages 설정](https://github.com/comnori/comnori.github.io/settings/pages)에서 원본을 **GitHub Actions**로 지정해도 같은 워크플로를 사용할 수 있습니다.

## 백곰의 하루

`src/schedule.js`가 방문자 기기의 시간대와 관계없이 서울 시각으로 행동을 정합니다. 페이지를 계속 열어 두어도 시간이 되면 장면이 바뀝니다.

| 평일 (공휴일 제외) | 활동 | 휴일 (토·일 및 대한민국 공휴일) | 활동 |
| --- | --- | --- | --- |
| 00:00–08:00 | 수면 | 00:00–09:00 | 수면 |
| 08:00–10:00 | 섬에서 이글루까지 헤엄쳐 출근 | 09:00–12:00 | 게임, 강아지와 달리기 |
| 10:00–12:00 | 이글루에서 업무 | 12:00–13:00 | 얼음낚시와 점심 식사 |
| 12:00–13:00 | 이글루에서 연어 샌드위치로 점심 식사 | 13:00–18:00 | 책상에서 게임, 코딩 |
| 13:00–18:00 | 이글루에서 업무 | 18:00–19:00 | 얼음낚시와 저녁 식사 |
| 18:00–20:00 | 이글루에서 섬으로 헤엄쳐 퇴근 | 19:00–24:00 | 영화 감상, 게임, 코딩, 강아지와 달리기 |
| 20:00–21:00 | 얼음낚시와 저녁 식사 | | |
| 21:00–24:00 | 책상에서 게임, 코딩 | | |

업무 중에는 안경을 쓰고 노트북 작업, 커피, 독서, 생각을 반복합니다. 여러 여가 활동이 있는 구간은 10초마다 다음 활동으로 넘어갑니다. 게임 중에는 헤드셋을 쓰고 모니터의 색이 얼굴에 비칩니다.

출퇴근 중에는 서울 시각에 따라 두 시간에 걸쳐 한 방향으로 이동합니다. 오전 9시와 오후 7시에는 바다 한가운데에 있고, 새로고침해도 같은 시각이면 같은 위치에서 이어집니다. 오전 10시부터는 이글루 안에서 일을 시작합니다. 동작 줄이기가 켜져 있으면 정지 상태로 시작합니다.

자동 조명은 서울 시각 08시부터 20시까지 해를, 20시부터 다음 날 08시까지 달을 표시합니다. 해와 달은 화면 오른쪽(동쪽)에서 떠서 왼쪽(서쪽)으로 집니다. 매일 같은 12시간 궤적을 따르며 시간대 미리보기와 출퇴근 재생에도 표시 시각이 반영됩니다. 상단에서 낮이나 밤을 직접 선택하면 같은 위치에서 해와 달이 바뀌고 백곰의 활동은 계속됩니다.

낮과 밤이 바뀌면 0.6초 동안 화면 색과 배경이 함께 전환됩니다. 기기에서 동작 줄이기를 켜면 조명이 즉시 바뀝니다.

홈의 24시간 진행바는 시간대별로 색상이 다르며 각 구간의 길이는 실제 시간에 비례합니다. 마우스를 올리면 시각과 행동이 표시됩니다. 클릭하거나 드래그하면 원하는 시각을 미리 볼 수 있고, 방향키로 1분씩 이동할 수 있습니다.

구간 이름을 누르면 해당 구간의 시작부터 재생합니다. **출근**과 **퇴근**은 두 시간의 이동을 20초로 압축해 한 번 보여주고 도착한 곳에 머뭅니다. **평일**과 **휴일**로 같은 시각의 두 일정을 비교할 수 있습니다. **지금으로**를 누르거나 Esc 키를 누르면 현재 서울 시간과 기존 재생 상태로 복귀합니다. 시간대와 미리보기 정보는 `src/day-plan.js`에서 함께 관리합니다.

블로그 글에서는 화면에 고정된 백곰이 발표합니다. `src/presenter.js`에서 스크롤 위치에 맞춰 본문의 소제목과 표 머리글을 발표 화면에 표시합니다. 동작 줄이기가 켜져 있으면 자동 재생하지 않습니다.

공휴일은 빌드에 포함된 [대한민국 공휴일 데이터](https://github.com/hyunbinseo/holidays-kr)를 사용합니다. 자료가 없는 미래 연도에는 양력·음력 정기 공휴일과 대체공휴일을 계산합니다. 선거일, 임시공휴일, 법령 변경을 반영할 때는 `npm update @hyunbinseo/holidays-kr`로 최신 자료를 받아 `npm test`로 확인하고 잠금 파일을 함께 커밋합니다.

## 콘텐츠와 동작

- 홈 소개와 연락처는 `src/pages/index.astro`에 있습니다.
- `src/posts/`에 MDX 파일을 추가합니다. 글마다 고유한 `title`, `description`, `date`(YYYY-MM-DD), `slug`(/로 시작하는 한 개의 경로 조각)를 지정합니다. `description`은 검색 설명과 본문 요약, 블로그 목록, RSS에 공통으로 사용합니다. `tags`가 겹치는 글을 최대 두 개까지 연결하며 목차는 2단계 제목으로 생성합니다.
- 게시글 하단의 글 목록 링크와 댓글 사이에 Google AdSense 배너 한 자리만 확보합니다. `src/pages/blog/[slug].astro`의 `.banner-slot`은 본문 너비에 맞춰 최대 320×50, 468×60, 728×90px 공간을 예약합니다. 현재 광고 스크립트는 불러오지 않습니다. 연동할 때는 이 영역 안에 크기가 맞는 광고 단위를 넣으면 됩니다.
- `src/scene.js`는 시간과 재생 제어를, `src/scene-renderer.js`는 화면 구성을, `src/igloo.js`는 출퇴근과 실내 활동을, `src/gaming.js`는 게임·코딩·영화 감상을, `src/sheltie.js`는 강아지와 달리기를 담당합니다. 입체 모델과 배경은 각각 `src/bear.js`, `src/landscape.js`에 있습니다.
- GitHub 저장소 변수 GOOGLE_ANALYTICS_ACCOUNT와 UTTERANC_REPO가 있을 때 해당 서비스가 켜집니다. UTTERANC_THEME, UTTERANC_LABEL, UTTERANC_ISSUE_TERM도 선택적으로 사용합니다. 이 값은 공개 페이지에 포함됩니다.

## 검색 노출과 공유

- 글을 의미 있게 수정했을 때만 MDX에 `updated: YYYY-MM-DD`를 기록합니다. 생략하면 발행일을 사용합니다. 홈 소개를 수정하면 `src/site.js`의 `profile.updated`도 갱신합니다. 이 날짜가 구조화 데이터와 사이트맵에 들어갑니다.
- `src/components/Metadata.astro`가 페이지 유형별 JSON-LD와 공유 태그를 생성합니다. `src/pages/og/[image].png.js`가 빌드 시 백곰과 제목을 담은 1200×630 PNG를 만듭니다. 이미지 렌더링용 나눔고딕은 브라우저에 전송하지 않습니다.
- [RSS](https://comnori.github.io/rss.xml)와 [사이트맵](https://comnori.github.io/sitemap-index.xml)은 빌드 시 갱신합니다. `robots.txt`는 공개 경로의 수집을 허용합니다.
- [llms.txt](https://comnori.github.io/llms.txt)에 프로필과 각 글의 요약, Markdown 링크를 최신 글부터 표시합니다. 글을 추가하거나 수정하면 빌드 시 `/blog/{slug}.md`도 함께 갱신됩니다. 예를 들어 [환불 에이전트 글](https://comnori.github.io/blog/ai-refund-approval/)의 [Markdown](https://comnori.github.io/blog/ai-refund-approval.md)은 같은 MDX에서 생성됩니다.
- Markdown에는 작성자, 발행일, 수정일, 원문 링크와 본문이 들어갑니다. 표와 코드 블록은 유지하고 상대 링크는 원문 기준의 절대 주소로 바꿉니다. MDX 컴포넌트의 속성과 JavaScript 표현식은 제외되므로 핵심 설명은 본문에 작성합니다. 각 글의 HTML은 `rel="alternate"`로 Markdown을 안내하고 사이트맵에는 HTML 주소만 포함합니다.
- 검색 서비스의 소유권 확인이 필요한 경우 GitHub Actions 저장소 변수 `GOOGLE_SITE_VERIFICATION`과 `NAVER_SITE_VERIFICATION`에 각 서비스의 HTML 메타 태그에서 발급한 content 값만 설정합니다. 배포 후 해당 서비스에서 소유권 확인을 마치고 사이트맵을 제출합니다.

## 성능 확인

홈의 렌더링은 Web Worker와 OffscreenCanvas를 사용합니다. 지원하지 않는 브라우저는 동일한 장면을 메인 스레드에서 그립니다. 저사양 기기나 지속적으로 느린 환경에서는 초당 20프레임과 최대 1.25배 해상도로 조정합니다.

`GOOGLE_ANALYTICS_ACCOUNT`에 GA4 측정 ID가 설정된 경우에만 Web Vitals를 수집합니다. Do Not Track 또는 Global Privacy Control이 활성화되어 있으면 분석 스크립트를 로드하지 않습니다. 로컬에서 변수 이름 앞에 `PUBLIC_`을 붙여 같은 설정을 시험할 수 있습니다.

GA4의 `LCP`, `INP`, `CLS` 이벤트에서 `metric_value`는 원래 값(시간은 ms), `metric_rating`은 등급, `metric_id`는 측정 식별자입니다. 집계용 `value`는 변화량을 반올림하며 CLS만 1,000배 합니다. 기기 유형별 최근 28일의 75백분위수는 Search Console의 코어 웹 바이탈 보고서나 원시 이벤트 데이터로 확인합니다. 방문 표본이 적으면 보고서가 표시되지 않을 수 있습니다.
