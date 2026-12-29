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

[배포 워크플로](.github/workflows/pages.yml)는 Node.js 24에서 `npm ci`, `npm run build`, `npm run check:pages`를 순서대로 실행합니다. [사이트](https://comnori.github.io/)는 계정 루트에서 제공하므로 경로에 저장소 이름을 덧붙이지 않습니다.

| 실행 조건 | 처리 |
| --- | --- |
| `main` 대상 PR 또는 다른 브랜치에서 수동 실행 | 빌드와 검증만 수행 |
| `main` 푸시 또는 수동 실행, Pages 원본이 브랜치인 경우 | 빌드와 검증 후 배포 생략 |
| `main` 푸시 또는 수동 실행, Pages 원본이 GitHub Actions인 경우 | 검증을 통과한 `dist/`를 배포 |

### 첫 전환

1. 기존 `gh-pages` 브랜치는 유지합니다. Astro 소스, `package-lock.json`, 검증 스크립트, 워크플로 교체를 함께 `main`에 반영하고 **Deploy Astro to Pages → build** 성공을 확인합니다.
2. [Settings → Pages](https://github.com/comnori/comnori.github.io/settings/pages)에서 **Build and deployment → Source**를 **GitHub Actions**로 변경합니다. 기존 워크플로를 사용하므로 새 템플릿을 만들 필요가 없습니다.
3. [Actions → Deploy Astro to Pages](https://github.com/comnori/comnori.github.io/actions/workflows/pages.yml)에서 **Run workflow**를 선택하고 `main`으로 실행합니다. 원본 설정만 변경하면 이전 빌드는 배포되지 않습니다.
4. **deploy**가 성공하면 사이트에서 홈, `/#career`, `/blog/`, 개별 글과 존재하지 않는 경로의 404 화면을 확인합니다.

배포에는 GitHub가 제공하는 토큰을 사용합니다. `github-pages` 환경에서 `main` 배포를 허용해야 합니다. `pages: write`와 `id-token: write` 권한은 배포 작업에만 부여합니다.

기존 `gh-pages`의 `/my-work/`, `/blognull/`, `/blog/hello-world/`, `/blog/post-1/`, `/blog/post-2/`는 새 사이트에 대응하는 페이지가 없습니다. 해당 주소를 유지해야 한다면 전환 전에 연결할 페이지를 정합니다.

### 복구

첫 전환을 되돌리려면 진행 중인 배포가 끝난 뒤 **Settings → Pages → Source**를 **Deploy from a branch**로 변경하고 `gh-pages`와 `/ (root)`를 선택해 저장합니다. 이전 브랜치의 게시가 완료되면 사이트를 확인합니다. 전환 이후 Astro 변경만 되돌릴 때는 문제가 된 변경을 취소하는 커밋을 `main`에 반영합니다.

## 콘텐츠와 동작

- 홈 소개와 연락처는 `src/pages/index.astro`에 있습니다.
- `src/posts/`에 MDX 파일을 추가합니다. 첫머리에 title, date(YYYY-MM-DD), slug(/로 시작하는 한 개의 경로 조각)를 지정하면 /blog 아래에 글이 생성됩니다.
- `src/scene.js`는 백곰의 행동과 시간을, `src/bear.js`는 입체 모델을, `src/landscape.js`는 배경을 담당합니다.
- 서울 시간 22시부터 다음 날 6시까지 백곰이 잡니다. 상단 메뉴에서 낮이나 밤으로 고정할 수 있습니다. 기기의 동작 줄이기 설정이 켜져 있으면 정지 상태로 시작합니다.
- GitHub 저장소 변수 GOOGLE_ANALYTICS_ACCOUNT와 UTTERANC_REPO가 있을 때 해당 서비스가 켜집니다. UTTERANC_THEME, UTTERANC_LABEL, UTTERANC_ISSUE_TERM도 선택적으로 사용합니다. 이 값은 공개 페이지에 포함됩니다.
