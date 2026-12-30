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

| 서울 시각 | 월~금 (공휴일 제외) | 토·일 및 대한민국 공휴일 |
| --- | --- | --- |
| 00:00–08:00 | 수면 | 수면 |
| 08:00–10:00 | 섬에서 이글루까지 헤엄쳐 출근 | 공놀이 |
| 10:00–18:00 | 이글루에서 안경을 쓰고 노트북 작업, 커피, 독서, 생각을 반복 | 공놀이 |
| 18:00–20:00 | 이글루에서 섬까지 헤엄쳐 퇴근 | 공놀이 |
| 20:00–24:00 | 산책, 얼음낚시, 게임 | 산책, 얼음낚시, 게임 |

출퇴근 중에는 서울 시각에 따라 두 시간에 걸쳐 한 방향으로 이동합니다. 오전 9시와 오후 7시에는 바다 한가운데에 있고, 새로고침해도 같은 시각이면 같은 위치에서 이어집니다. 오전 10시부터는 이글루 안에서 일을 시작합니다. 동작 줄이기가 켜져 있으면 정지 상태로 시작합니다. 자동 조명은 20시부터 다음 날 8시까지 밤으로 바뀝니다. 상단의 낮·밤 설정은 배경 조명만 바꿉니다.

홈의 24시간 진행바는 시간대별로 색상이 다르며 각 구간의 길이는 실제 시간에 비례합니다. 마우스를 올리면 시각과 행동이 표시됩니다. 클릭하거나 드래그하면 원하는 시각을 미리 볼 수 있고, 방향키로 1분씩 이동할 수 있습니다.

구간 이름을 누르면 해당 구간의 시작부터 재생합니다. **출근**과 **퇴근**은 두 시간의 이동을 20초로 압축해 한 번 보여주고 도착한 곳에 머뭅니다. **평일**과 **휴일**로 두 일정을 오갈 수 있습니다. **지금으로**를 누르거나 Esc 키를 누르면 현재 서울 시간과 기존 재생 상태로 복귀합니다. 시간대와 미리보기 정보는 `src/day-plan.js`에서 함께 관리합니다.

블로그 글에서는 화면에 고정된 백곰이 발표합니다. `src/presenter.js`에서 스크롤 위치에 맞춰 본문의 소제목과 표 머리글을 발표 화면에 표시합니다. 동작 줄이기가 켜져 있으면 자동 재생하지 않습니다.

공휴일은 빌드에 포함된 [대한민국 공휴일 데이터](https://github.com/hyunbinseo/holidays-kr)를 사용합니다. 자료가 없는 미래 연도에는 양력·음력 정기 공휴일과 대체공휴일을 계산합니다. 선거일, 임시공휴일, 법령 변경을 반영할 때는 `npm update @hyunbinseo/holidays-kr`로 최신 자료를 받아 `npm test`로 확인하고 잠금 파일을 함께 커밋합니다.

## 콘텐츠와 동작

- 홈 소개와 연락처는 `src/pages/index.astro`에 있습니다.
- `src/posts/`에 MDX 파일을 추가합니다. 첫머리에 title, date(YYYY-MM-DD), slug(/로 시작하는 한 개의 경로 조각)를 지정하면 /blog 아래에 글이 생성됩니다.
- `src/scene.js`는 장면 전환과 야외 활동을, `src/igloo.js`는 출퇴근과 실내 활동을, `src/gaming.js`는 게임 장면을 담당합니다. 입체 모델과 배경은 각각 `src/bear.js`, `src/landscape.js`에 있습니다.
- GitHub 저장소 변수 GOOGLE_ANALYTICS_ACCOUNT와 UTTERANC_REPO가 있을 때 해당 서비스가 켜집니다. UTTERANC_THEME, UTTERANC_LABEL, UTTERANC_ISSUE_TERM도 선택적으로 사용합니다. 이 값은 공개 페이지에 포함됩니다.
