# Stitch Plan Google Play 준비 상태

- 개발자 계정은 Seori Apps 개인 계정 `5547060480954653351`이다. 2026-12-08 계정과 앱 생성 양식을 열고 `com.seorilabs.stitchplan`이 사용 가능하다는 표시를 확인했다. 앱 생성에 필요한 미국 수출 선언은 제품 책임자의 확인 대기다.
- 무료 앱과 보관함 Google AdMob 배너가 출시 범위다. 스토어 제목, 소개와 이미지의 정본은 [Google Play 설정](../../play-store/google-play.config.json)이다.
- [앱 전용 개인정보처리방침 PR](https://github.com/seorilabs/seorilabs-official/pull/159)은 최신 정적 검사를 통과했고 병합 승인을 기다린다. 고객지원은 `cs@seorilabs.com`이다.
- 데이터 보안·콘텐츠 등급은 앱을 생성한 뒤 실제 SDK와 앱 동작을 기준으로 신고한다. 측정값과 계획은 기기에 저장하고 Google Mobile Ads SDK의 광고 데이터 항목을 신고한다.
- 등록된 공용 Play 게시자를 재사용한다. 앱 전용 업로드 키는 미등록이며 생성과 복구 가능 백업 승인 대기다.
- [독립 개발 검수](../qa/2026-12-08-development-review.md)는 완료했다. Play 내부 테스트용 서명 AAB, 실제 Android 검수, 심사와 공개판 확인이 남았다. 공개 목표는 2027년 1월 이후 첫 가용 순서다.
