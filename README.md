# 복슬 다이어리

소개와 다운로드: https://cybereun.github.io/boksl-diary/ (`site/` 폴더, `node scripts/site.mjs`로 `site-dist`에 만듭니다)

바탕화면 위에 떠 있는 다이어리. 스티커, 포스트잇, 마스킹테이프, 네컷사진, 손글씨 펜으로 꾸미고, 기록하면 분홍 양 복슬이의 털이 자랍니다.

## 설치

[최신 버전 받기](https://github.com/cybereun/boksl-diary/releases/latest)에서 `Boksl-Setup-x.y.z.exe`를 받아 실행합니다. Windows 10, 11 (64비트).

아직 코드 서명이 없어서 "Windows의 PC 보호" 창이 뜰 수 있습니다. [추가 정보] > [실행]을 누르면 설치됩니다. 새 버전은 앱이 스스로 받아 설치합니다.

## 새 버전 내기

1. `CHANGELOG.md` 맨 위에 `## 1.0.1`과 바뀐 점을 적습니다.
2. `package.json`의 버전을 올려 `main`에 푸시합니다. 이때는 빌드와 검사만 합니다.
3. Actions > Windows release > Run workflow를 누릅니다. `v1.0.1` 태그를 직접 푸시해도 됩니다.

GitHub Actions가 테스트하고, Windows에서 옛 버전이 새 버전으로 스스로 바뀌는지 확인한 뒤 릴리스를 올립니다.

## 동기화 서버

`server/`는 Cloudflare Worker이며 휴대폰용 웹앱도 함께 제공합니다. 저장소 Settings > Secrets and variables > Actions에 `CLOUDFLARE_API_TOKEN`("Edit Cloudflare Workers" 템플릿)과 `CLOUDFLARE_ACCOUNT_ID`를 넣고 Actions에서 "Sync server and phone web app"을 실행하면 배포됩니다. 서버에는 암호문만 저장됩니다.

- 기록은 칸 하나하나에 시각을 붙여 합칩니다. 서로 다른 칸을 고치면 둘 다 남고, 같은 칸은 나중에 쓴 것이 남습니다.
- AES-256-GCM으로 기기에서 암호화하고, 연결 코드는 10분 동안 한 번만 쓸 수 있습니다.

## 잠금

- 켜면 무작위 열쇠(AES-256-GCM)로 이 기기의 기록, 사진, 동기화 열쇠, 백업을 암호화합니다. 암호(PBKDF2 60만 번)와 복구 코드(120비트)는 그 열쇠를 감싸는 데만 쓰고, Windows에서는 운영체제 보관소로 한 번 더 감쌉니다.
- 기록이 있는 날짜(문서 이름)는 가리지 않습니다. 클라우드 폴더 동기화의 폴더 안 파일도 잠기지 않습니다.
- 백업 파일은 복구 코드로 다른 기기에서 열 수 있습니다.

## 조용한 리듬 알림

- 일정은 다른 기록과 같이 암호화해 동기화하고, 알림은 기기마다 따로 켭니다.
- Windows: 화면이 앞으로 90일의 날짜를 본체에 맡기고, 본체가 정한 시각에 한 번 알립니다. 잠금을 쓰면 날짜만 맡깁니다.
- 휴대폰: Web Push. 서버(`Nudge`)는 구독 주소와 시각만 보관하고 본문 없는 신호를 보냅니다. 서명 열쇠는 서버가 처음 한 번 스스로 만들어 보관하므로 따로 넣을 비밀 값이 없습니다.

## Microsoft Store

파트너 센터에서 앱 이름을 예약한 뒤 제품 ID 화면의 세 값을 "Microsoft Store package" 워크플로에 넣으면 제출용 `.appx`가 만들어집니다. 스토어판에서는 자체 업데이트가 꺼지고 스토어가 업데이트합니다. 개인정보 처리방침은 서버의 `/privacy.html`입니다.

## 해마다 할 일

공휴일과 대체 휴일은 2050년까지 `app/calendar.js`가 계산합니다. 임시 공휴일, 선거일, 수능 날짜는 발표되면 같은 파일의 `EXTRA`, `SUNEUNG`에 더하고 새 버전을 냅니다.

## 개발

```bash
npm ci && npm start
```
