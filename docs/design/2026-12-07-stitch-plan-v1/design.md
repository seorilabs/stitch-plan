# Stitch Plan 첫 버전 설계

2026-12-07 · 설계 v1 · 승인 · [실행 이슈 #1](https://github.com/seorilabs/stitch-plan/issues/1) · [테스트 계획](test-plan.json)

**같은 스웨터 도안이라도 실과 바늘을 바꾸면 완성 치수가 달라진다.** Stitch Plan은 사용자가 뜬 시험편(스와치)으로 도안의 두세 사이즈를 먼저 대조한다. 어느 코 수로 시작할지 결정하고, 완성 목표 길이에 맞춰 몇 단을 뜰지와 작업 중 어느 길이에서 멈출지를 남긴다. 영어권의 대바늘 뜨개인이 첫 대상이다. 실과 바늘을 바꾸거나 도안 사이즈 사이에 걸쳐 고민하는 상황을 우선한다.

## 선정 근거

- 사내 포트폴리오, 콘셉트 원장과 Obsidian의 진행·대기·폐기 목록을 대조했다. 9월에 작성한 `stitch-plan`은 원격 원장에서 `review_pending`이다. 같은 후보를 이어받는다. 기존 초안의 스와치 원장과 게이지 환산을 유지하고, 첫 버전은 영어권 사용자와 한 구간 사이즈 비교에 집중한다. CutList & Offcut은 재단 배치, Dial-In Brew는 추출과 시음, SpoolLog는 필라멘트 재고와 원가를 다룬다. AppFactory 포트폴리오 원장 · [사내 기획 원장](https://github.com/seorilabs/planning/blob/main/app-concepts/INDEX.md) · [기존 제품 브리프](https://github.com/seorilabs/planning/blob/main/app-concepts/stitch-plan/docs/app-design/00-product-brief.md)
- Knitting & Crochet Guild는 뜨는 중인 원단을 세탁 전 게이지와 대조하고, 완성 치수를 계획할 때는 세탁·건조 뒤 게이지를 재도록 설명한다. 서로 다른 시점에 잰 값 두 가지가 필요한 실제 작업이다. Knit&Calc의 Play 설치 구간은 100회 이상으로 표시된다. 카테고리 내 이용 신호다. 검색량, 설치 전환율, 두 시험편을 입력할 의향은 미확인이다. [Knitting & Crochet Guild](https://kcguild.org.uk/sharing/learning/learn-hand-knitting/hand-knit-tension-square/)
- 나머지 백로그 중 Dough & Levain Planner는 LoafTime의 발효 일정 기능과 겹친다. MorsePulse는 CW Handshake의 Koch 학습과 송수신 시나리오와 겹친다. Slitherlink Daily보다 기존 Stargap과 구매·이용 상황이 다른 뜨개 도구를 먼저 검토한다. [LoafTime](https://play.google.com/store/apps/details?id=com.loaftime.app) · [CW Handshake](https://play.google.com/store/apps/details?id=com.ysngvn.cwhandshake) · AppFactory 포트폴리오 원장

| 대안 | 확인한 기능 | Stitch Plan의 검증 가설 |
| --- | --- | --- |
| Knit&Calc, Google Play | 스웨터 도안 생성, 완성 치수 도식, 게이지와 프로젝트 저장 | 가지고 있는 도안에서 후보 코 수만 옮겨 두 스와치와 동시에 대조하면 새 도안을 만드는 과정 없이 결정을 끝낼 수 있다. [Knit&Calc](https://play.google.com/store/apps/details?id=com.knitandcalc.app) |
| Knit Toolbox와 StitchScale | Knit Toolbox는 세탁 전후 스와치 이력을 계산기와 연결한다. StitchScale은 세탁 전후 편차와 표준 치수 비교를 제공한다. | 사용자가 입력한 **도안 사이즈 × 스와치**를 한 표에서 보고, 고른 칸으로 작업 중 목표 길이까지 이어 가는 경험에 가치를 느끼는지 확인한다. [Knit Toolbox](https://knittoolbox.com/) · [StitchScale](https://apps.apple.com/kr/app/stitchscale-knit-planner/id6827808274) |
| Stitchwise와 ThreadCabin | 도안과 스와치 환산, 반복 단위 반올림 또는 세탁 전후 비율로 완성 치수 계산 | 계산 기능의 중복을 전제로 한다. 개발 검수에서 예시를 처음 본 사람이 선택한 도안 행과 스와치를 근거와 함께 설명하고 저장 계획을 다시 열 수 있어야 한다. [Stitchwise](https://kashiworks.com/projects/stitchwise) · [ThreadCabin](https://threadcabin.com/tools/blocking-change-projection) |

Play는 기능·콘텐츠·경험이 매우 비슷한 앱을 여러 개 출시하는 행위를 제한하며 심사에서 앱 동작, 등록정보와 위반 이력을 살핀다. 첫 스토어 이미지에는 스와치와 도안 사이즈의 비교표, 두 번째에는 선택 후 뜰 단수와 작업 중 길이를 보여 준다. 등록 전에 계정 `5547060480954653351`의 개발자 인증, 앱 생성 가능 여부와 정책 상태를 직접 확인한다. 공개 목록의 개발자 표시는 Seori Apps다. 정책 검토는 심사 결과를 보장하지 않는다. [Play 반복 콘텐츠 정책](https://support.google.com/googleplay/android-developer/answer/9899034) · [정책 집행](https://support.google.com/googleplay/android-developer/answer/9899234/enforcement-process) · [개발자 공개 표시](https://play.google.com/store/apps/details?id=com.seorilabs.cutlistoffcut)

## 제품과 화면

| 화면 | 사용자가 끝낼 일 | 시각 상태와 대표 행동 |
| --- | --- | --- |
| 홈 | 새 비교를 시작하거나 저장한 비교에 돌아온다 | 첫 설치에는 샘플 결과를 둘러볼 수 있다. 실제 저장물은 별도 목록에서 연다. 대표 행동은 **New comparison**이다. |
| 비교 입력 | 목표와 도안 코 수를 넣고 스와치를 연결한다 | 한 몸판 또는 직선 구간을 고르고, 평면 너비와 원통 둘레를 명시한다. 완성 목표 너비·길이와 도안 사이즈별 코 수 1~3개가 필요하다. 같은 무늬와 뜨기 방식의 스와치 1~2개를 넣는다. 대표 행동은 **Compare sizes**다. 오류는 해당 필드 옆에 표시하고 입력을 유지한다. |
| 스와치 추가·보관함 | 스와치 측정값을 저장하거나 재사용한다 | 이름, 실, 바늘 mm, 무늬, 평면·원통, 완료 측정의 폭·높이, 같은 표시 구간의 코·단 개수를 기록한다. 작업 중 예상 길이에 쓰는 세탁 전 높이는 선택 입력이다. 임시 측정과 완료 측정은 라벨로 구별한다. |
| 결과 | 어떤 도안 사이즈와 스와치로 시작할지 고른다 | 행에 도안 코 수, 열에 스와치, 셀에 예상 완성 치수와 목표 대비 부호 있는 차이를 표시한다. 선택은 체크와 텍스트로 드러낸다. 화면 읽기는 행·열·치수·차이를 함께 읽는다. 대표 행동은 **Use this size**다. |
| 저장할 작업 카드 | 뜰 단수와 작업 중 목표 길이를 확인하고 보관한다 | 단수, 바늘에 걸린 상태의 예상 길이, 마른 뒤 목표 치수를 짝지어 보여 준다. 세탁 전 측정이 없으면 작업 중 cm 값 대신 필요한 입력을 안내한다. 대표 행동은 **Save plan**이다. 이전 기록은 선택 시점 값으로 다시 열린다. |
| 설정 | 단위·언어·광고 선택과 데이터 파일을 관리한다 | 백업 내보내기, 검증 후 추가 가져오기, 전체 삭제를 제공한다. 중복·손상·저장 오류는 어떤 파일이나 입력을 다시 확인할지 짧게 안내한다. |

전용 시각 방향은 실의 가닥과 치수를 표시하는 자를 모티프로 한 도구형 화면이다. 비교 수치가 가장 먼저 보이고 후보 이름과 단위는 표 머리글에 붙는다. 작은 화면에서는 A·B 값과 행 레이블을 함께 읽을 수 있도록 목적을 유지해 재배치한다. Android의 터치·키보드·뒤로 가기 동작과 큰 글자·화면 읽기를 실제 실행으로 확인한다. iOS 확장 시 같은 코어를 쓰고 해당 플랫폼 화면 관례에 맞춘다. [Material 3](https://m3.material.io/) · [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/)

**첫 버전 범위**는 한 구간의 사이즈 결정, 저장·복원, 스와치 재사용이다. 전체 도안 환산, 증감코 계획, 카운터, 코바늘, PDF·OCR, 실 재고와 가격, 계정 및 서버는 후속 후보에 둔다. 합성 도안 수치와 직접 만든 시각 자산으로 앱과 스토어를 구성한다.

## 계산과 데이터

- 같은 조건으로 뜬 스와치에서 늘이거나 줄이지 않은 표시 구간을 재고 코 수와 단 수를 한 번 입력한다. 세탁·건조 전후 동일 구간을 잰다. 정확한 정규화는 `1 in = 25.4 mm`이다. 4 in과 10 cm를 다른 길이로 저장한다. 치수 입력은 1 mm~10 m, 코·단 수는 1~9,999의 정수로 제한하고, 소수 구분 기호는 선택 언어에 맞게 해석한다. 천 단위 구분과 모호한 혼합 표기는 오류로 다룬다.
- `예상 완성 너비(또는 둘레) = 도안 코 수 × 건조 후 스와치 너비 ÷ 스와치 코 수`. 뜰 단수는 `완성 목표 길이 × 스와치 단 수 ÷ 건조 후 스와치 높이`를 가장 가까운 양의 정수로 반올림한다. 작업 중 예상 길이는 `뜰 단수 × 세탁 전 스와치 높이 ÷ 스와치 단 수`다. 표시 치수는 소수 첫째 자리 반올림하고 대상과의 차이는 반올림 전 값에서 구한다. 원단 무게, 장력 변화와 증감 구간은 별도 영향 요인이므로 화면에는 단순 직선 구간 추정치로 표시한다.
- 합성 예시. 목표 둘레 100 cm, 목표 길이 60 cm, 도안 A–C가 200·220·240코이고, 세탁·건조 후 A 스와치가 10 cm에 22코, B가 10 cm에 24코인 경우다.

  | 도안 코 수 | 스와치 A | 스와치 B |
  | --- | ---: | ---: |
  | 200 | 90.9 cm | 83.3 cm |
  | 220 | 100.0 cm | 91.7 cm |
  | 240 | 109.1 cm | 100.0 cm |

  A를 30단 구간에서 세탁 전 9.375 cm, 건조 후 10 cm로 쟀다면 목표 60 cm의 작업 카드는 180단과 작업 중 56.3 cm를 표시한다. 120코 패널은 둘레를 임의로 두 배로 바꾸지 않고 평면 너비로만 계산한다.
- `packages/product-core`에 단위·검증·환산·차이·작업 카드·백업 검증 규칙을 순수 TypeScript로 둔다. `apps/mobile`은 표, 이동, Expo 호스트를 맡는다. 저장·파일 선택·공유·동의·광고는 앱 경계에서 처리하고 스플래시·동의·저장 공용 기능은 AppFoundation을 재사용한다. Android 우선으로 운영하며 iOS 의존성이 없는 코어를 유지한다.
- SQLite의 스와치, 비교 초안, 확정 계획에 다른 ID를 둔다. 계획은 측정 조건과 도안 코 수를 함께 복사해 저장하고 기록된 계산 버전을 남긴다. 편집 후 다시 비교하는 동작은 새 초안을 만든다. 이름 중복은 허용하며 선택한 데이터는 ID로 묶는다. 자동 저장 실패 시 값을 편집 화면에 보존하고 재시도할 수 있다.
- 백업은 버전이 있는 JSON 한 파일이다. 읽기 전체를 검증한 뒤 한 트랜잭션으로 추가한다. 동일 ID·동일 내용은 건너뛰고 동일 ID·다른 내용은 가져오기를 중지해 원본을 보존한다. 앱 데이터 삭제는 대상과 개수를 확인한 뒤 실행한다. 사용자가 이미 내보낸 파일은 삭제 안내에서 별도로 알린다. 운영 광고와 동의 조회가 실패하거나 네트워크가 끊겨도 비교·저장·복원은 사용 가능하다.

## 인수조건과 검수

| 조건 | 통과 증거 |
| --- | --- |
| AC-1 계산 | 예시 전 셀과 작업 카드, 폭과 둘레, cm·in 및 4 in과 10 cm 구분, 세탁 전 값 누락, 잘못된 단수·빈 값·0 및 단위 전환을 자동 테스트한다. |
| AC-2 선택 | UI를 처음 본 검수자가 합성 예시의 100 cm 두 칸을 찾고 A가 220코, B가 240코를 필요로 함을 설명한 뒤 한 칸을 저장한다. 신규 사용자는 도움말을 열지 않고 저장을 완료한다. |
| AC-3 저장·복구 | 앱 재진입 뒤 초안 복구, 기존 스와치 수정 뒤 저장 카드 보존, 파일 내보내기·가져오기, 중복 파일·손상 파일·저장 실패 시 기존 값 보존을 검수한다. |
| AC-4 접근성·현지화 | 폰 320 dp, 큰 글자 200%, 키보드, 초기·빈 상태·오류·완료와 화면 읽기에서 표와 다음 행동을 확인한다. 언어 15개의 키·자리표시자를 검사하고 영어·독일어·한국어·중국어 번체처럼 문자 폭과 문구 길이가 다른 화면을 실제로 실행한다. |
| AC-5 네이티브·광고 | Play 내부 테스트에서 정확한 코드의 서명본, 브랜드 시작 화면, SQLite 재실행 및 실제 파일 선택·공유, Google 사용자 메시지 플랫폼(UMP)의 테스트 동의 응답과 보관함 테스트 배너를 확인한다. 광고를 누르지 않는다. |
| AC-6 공개 | production의 versionCode와 업로드 원장을 비교하고 미국·영국·캐나다·호주 및 한국 공개 목록을 확인한다. 승인된 환경에서 공개판으로 합성 비교를 실행해 저장 카드를 연다. |

설계와 [테스트 계획](stitch-plan/test-plan.json)을 같은 승인 범위로 본다. L3 전체 회귀는 RN 개발 환경에서 구현자와 다른 실행자 또는 검증된 CI가 수행한다. 새 화면 독립 검수는 3회 진행한다. 회차마다 전체 기능과 사용성을 확인하면서 첫 회는 첫 사용자의 선택, 둘째는 입력 오류·접근성·중단 복원, 셋째는 후보와 스토어 이미지의 일치에 특히 집중한다. 테스트 우선은 계산·복구에 적용하고 화면은 실행 증거를 남긴다. 기능 목록 v1에서 네이티브 저장·파일, 출시 시작 화면, 광고 기반 기능의 Android 하한을 기록한다. Android 설치 서명·시작 테마, OS 파일 선택 및 실제 UMP 응답은 RN Web으로 재현할 수 없다. Play 후보가 나온 뒤 대상 기기·범위·시간·데이터 영향을 제시하고 별도 승인을 받아 AC-5 및 필요한 공개 스모크만 실행한다. 중앙 검증기의 하한 조정은 계획하지 않는다. [중앙 개발 워크플로우](https://github.com/seorilabs/.github/blob/main/docs/agent-governance/development-workflow.md)

## 공개 범위와 운영

- **Google Play 신규 공개와 공개판 실행 확인**, 지원 대상 국가·지역 전체, 첫 production rollout 100%를 제안한다. 무료·AdMob 포트폴리오 계정 `5547060480954653351`을 쓴다. 표시 이름은 `Stitch Plan: Knitting Gauge`와 한국어 `스티치 플랜: 뜨개 게이지`를 제안한다. 도구 카테고리 후보, 지원은 `cs@seorilabs.com`이다. 검색어 가설은 `knitting gauge calculator`, `knitting size calculator`, `blocked swatch`다. 영어 짧은 설명 후보는 “Compare knitting sizes using your swatches and plan how many rows to knit.”다. 이름·패키지 ID의 최종 중복 확인 및 확정은 등록 시 한다. iOS는 90일 결과에 따라 검토하고 이번 계획의 출시 채널은 Play다. [Google Play 첫 출시](https://support.google.com/googleplay/android-developer/answer/9859348)
- **공개 목표는 2027년 1월 이후 첫 가용 순서**다. AppFactory 원장에 12월 4~5일 공개 앱이 3개 기록돼 있고, Dial-In Brew·CutList & Offcut·SpoolLog는 현재 공개 목록에서도 열려 원장과 차이가 있다. 월 1~2개 운영 페이스를 적용해 공개 날짜를 약속하기 전에 Play 제출·공개 일자와 1월 대기열을 다시 읽는다. AppFactory 포트폴리오 원장 · [Dial-In Brew](https://play.google.com/store/apps/details?id=com.seorilabs.dialinbrew) · [CutList & Offcut](https://play.google.com/store/apps/details?id=com.seorilabs.cutlistoffcut) · [SpoolLog](https://play.google.com/store/apps/details?id=com.seorilabs.spoollog)
- Expo 기반 공개 저장소와 GitHub-hosted CI를 쓴다. 제품 원장과 후보 릴리스 원장을 초기화하고 정적 검사, 중앙 `before-build`·`before-deploy`·`before-release`, 버전 원장 초기화, 태그, 서명 AAB, 내부 트랙, 심사, 공개와 라이브 확인을 이어 간다. 영어를 기본으로 한 15개 언어의 앱과 등록정보, 실제 화면 이미지, 공개 개인정보처리방침 및 콘텐츠·데이터 보안 신고를 후보와 대조한다. 지원 언어는 AppFactory의 기존 15개 언어 세트인 영어, 한국어, 일본어, 독일어, 프랑스어, 스페인어, 브라질 포르투갈어, 이탈리아어, 네덜란드어, 폴란드어, 튀르키예어, 인도네시아어, 베트남어, 중국어 간체와 번체다. 운영 AdMob 식별자는 저장소 변수로 주입하고 개발에서는 테스트 ID를 사용한다. 비교 입력·결과·작업 카드에서 광고 없이 작업을 끝내고, 첫 계획 저장 후 보관함에서만 배너를 허용한다.
- 운영 광고의 동의 메시지, 공개 스토어 연결, app-ads.txt 인증, 게재 준비 상태를 운영 원장에 기록한다. 출시 후 D7·D28·D90에 Play Console 오가닉 신규 설치·스토어 전환·Android Vitals와 AdMob 수익을 관찰한다. 첫 90일은 Firebase·행동 이벤트 없이 운영한다. D90 직전 28일 일평균 오가닉 신규 설치 10명 이상 또는 우상향 수익 신호와 Vitals 안정성을 선별 기준으로 삼는다. 앱 행동은 출시 전 합성 시나리오와 실제 리뷰로 확인하고, 사용자의 비교 완료율은 이번 지표에 포함하지 않는다. 계산 결함은 저장 입력을 보존하고 재현 예시를 자동 테스트한 수정 후보로 고친다. [AdMob 앱 인증](https://support.google.com/admob/answer/14538460) · [광고 게재 준비](https://support.google.com/admob/answer/10564477)

## 승인 기록

2026-12-07 제품 책임자가 Codex에서 이 설계 v1, 화면 시안, L3 검수 3회와 Google Play 공개판 실행 확인 범위를 승인했다. 기기 사용은 후보 확정 뒤 별도 승인한다.

