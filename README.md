# Stitch Plan

한두 장의 뜨개 시험편으로 도안 사이즈별 예상 완성 치수를 비교하고, 작업 중 목표 길이와 뜰 단수를 저장하는 앱입니다. 측정값, 초안, 계획을 Android 기기에 보관합니다.

- [제품 설계와 검수 계획](docs/design/README.md)
- [Google Play 등록정보](play-store/google-play.config.json)
- [출시 체크리스트](docs/06-release/release-checklist.md)

## 개발 검증

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run prepare:android
```

브라우저 개발 검수는 `apps/mobile`에서 `pnpm exec expo start --web --offline --port 8126`으로 시작합니다. 저장소 루트에서 Playwright가 설치된 Python으로 `scripts/qa-smoke.py`를 실행합니다. Android 파일·광고·설치 검수는 해당 서명 후보에서 진행합니다.

제품 계산과 백업 규칙은 `packages/product-core`에 두고 React Native 화면과 네이티브 연결은 `apps/mobile`에서 처리합니다. 무료 앱이며 계획을 저장한 뒤 보관함에 AdMob 배너를 표시할 수 있습니다.
