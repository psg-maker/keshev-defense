# 케셰브 학생 실행 설명서와 시스템 구성도

이 문서는 학생이 직접 작성했습니다. 제공 문서(`README.md`의 제공 부분, `docs/STUDENT_LAUNCH_GUIDE.md`, `docs/CONNECTION_TROUBLESHOOT.md` 등)는 고치지 않았고, 이 문서는 그 위에 **이 프로젝트에서 실제로 확인한 것**과 **확인하지 못한 것**을 나눠 적습니다.

표기 약속:

- **화면 확인**: 내 PC에서 앱을 켜고 브라우저 화면으로 직접 본 것
- **모의 점검**: 가짜 DOM과 모의 입력으로 `student/extension.mjs` 함수를 node에서 실행해 본 것(실제 서버·연동 시스템 아님)
- **코드만 읽음**: 실행하지 않고 코드·제공 문서를 읽어 적은 것
- **미확인**: 실행하지 못했거나 결과를 받지 못한 것. 성공으로 보지 않습니다.

## 1. 목적과 기능

케셰브는 회사 직원이 자기 로그인·기기·세션 상태, 업무 앱 접속 판정, 접속·XDR 기록, AI 연결 상태와 AI 사건 설명, 보안 조치 상태, 설치 패키지의 알려진 취약점 조회 결과를 확인하는 보안 Agent 앱입니다. 학생은 13~20단계 동안 `on-client/student/extension.mjs`의 표시 함수를 구현했습니다.

## 2. 필요 프로그램과 실제로 확인한 버전

| 프로그램 | 이 PC에서 확인한 버전 | 수업 기준 | 비고 |
|---|---|---|---|
| Windows | Windows 11 Pro 10.0.26200 | Windows | 화면 확인에 사용 |
| Windows PowerShell | 5.1 | - | 실행 명령 입력 |
| Node.js | v24.22.1 (`node --version`) | 24.19.0 (`package.json`의 `engines`) | **기준 버전과 다릅니다.** 24.19.0에서는 실행해 보지 않았습니다(미확인). 제공 문서상 지원 범위는 22~24입니다. |
| npm | 11.19.1 (`npm.cmd --version`) | - | 외부 npm 의존성이 없어 `npm install`은 필요 없습니다. |
| Git | 2.55.0.windows.5 | - | 커밋·push |
| 브라우저 | 데스크톱 브라우저(버전 기록 안 함) | - | `http://127.0.0.1:5189/` 접속 |

- `package.json`에 `dependencies`가 없고, 앱 폴더에 `package-lock.json`도 없습니다. 따라서 설치 단계는 없습니다(코드만 읽음).
- 20단계 패키지 조회가 읽는 `package-lock.json`은 이 앱의 것이 아니라 `ON_PROJECT_DIRECTORY`로 운영자가 지정한 조회 대상 프로젝트의 것입니다. 이 PC에서는 지정되지 않아 `not_configured`가 나옵니다(화면 확인).

## 3. 폴더 구조

```text
keshev-defense/                     ← Git 최상위(프로젝트 폴더). 커밋·push는 여기서
└─ on-client/                      ← 앱 폴더. 실행 명령은 여기서
   ├─ package.json                 ← start / demo / check / package-app 스크립트
   ├─ .env.example                 ← 비밀 없는 설정 견본(ON_PORT=5189 등)
   ├─ src/server.mjs               ← 로컬 앱 서버(제공)
   ├─ src/engine/                  ← SDP 연결 엔진(제공)
   ├─ src/ai/                      ← 앱 내부 AI 연결·설명(제공)
   ├─ src/actions/                 ← 보안 조치 준비·집행·결과 조회(제공)
   ├─ src/vulnerabilities/         ← package-lock 조회·OSV 질의(제공)
   ├─ public/index.html, app.js    ← 제공 화면(학생 함수를 불러 학생 칸에 표시)
   ├─ public/vulnerabilities-view.mjs ← 패키지 조회 응답 검사(normalizeScan, 제공)
   ├─ student/extension.mjs        ← 학생 작성 파일(13~20단계)
   ├─ student/engine-adapter.mjs   ← 엔진 연결 견본(이번 작업에서 고치지 않음)
   ├─ tools/start-alekov.ps1       ← 제공 실행 도구
   └─ docs/STUDENT_RUNBOOK.md      ← 이 문서(학생 작성)
```

## 4. 실행 절차

### 4.1 PowerShell을 여는 위치

1. 파일 탐색기에서 `<프로젝트 폴더>\on-client` 폴더를 엽니다. 실행 코드는 특정 절대경로에 의존하지 않으므로 어느 폴더에 받아도 됩니다(새 폴더 재현은 [STUDENT_RELEASE.md](STUDENT_RELEASE.md) 3장).
2. 주소 표시줄에 `powershell`을 입력하고 Enter를 누릅니다.

Git 최상위(`keshev-defense`)에서 `npm.cmd run demo`를 실행하면 `package.json`이 없어 `ENOENT` 오류가 납니다(이 작업 중 실제로 겪음).

### 4.2 실행 명령

| 목적 | 명령(앱 폴더에서) | 확인 상태 |
|---|---|---|
| 예제 자료로 화면 보기 | `npm.cmd run demo` | **화면 확인**(13~20단계 확인에 사용) |
| 기본 실행(연결 없음) | `npm.cmd start` | **화면 확인**(13단계에서 연결 없음 표시 확인) |
| 학생 파일 문법 검사 | `npm.cmd run check` | **실행 확인**(오류 없이 끝남) |
| 제공 실행 도구 | `powershell -NoProfile -ExecutionPolicy Bypass -File .\tools\start-alekov.ps1` | **미확인**: 이번 작업에서는 이 도구로 켜지 않았습니다. 제공 문서(`STUDENT_LAUNCH_GUIDE.md`)의 명령입니다. |

PowerShell 5.1에서 `npm` 대신 `npm.cmd`를 쓰면 실행 정책 오류 없이 실행됩니다.

### 4.3 브라우저 주소와 정상 시작 신호

- 주소: `http://127.0.0.1:5189/` (포트는 `ON_PORT` 환경변수, 기본 5189. 서버는 `127.0.0.1`에서만 받습니다 — `src/server.mjs`)
- 정상 시작 신호(PowerShell 창, `src/server.mjs`의 출력):
  - `npm.cmd run demo` → `케셰브 예제: http://127.0.0.1:5189`
  - `npm.cmd start` → `케셰브 연결 확인: http://127.0.0.1:5189`
- 브라우저에서 위쪽에 「케셰브」 제목, 왼쪽 메뉴에 「보호 현황」 「업무 앱」 「보안 기록」이 보이면 화면이 열린 것입니다(화면 확인). 메뉴는 위·아래 방향키로도 이동할 수 있습니다.
- 서버가 켜졌다는 신호는 로컬 서버가 응답한다는 뜻일 뿐, 연동 시스템이나 AI 연결 성공이 아닙니다. 「예제 자료」·「연결 없음」 표시는 실제 연결이 아닙니다.

### 4.4 종료와 재실행

1. **종료**: 서버를 켠 PowerShell 창에서 `Ctrl+C`를 누릅니다.
2. **재실행**: 같은 앱 폴더에서 4.2의 명령을 다시 실행합니다.
3. **학생 코드를 고친 뒤**: 브라우저에서 **F5**(새로고침)를 누릅니다. 학생 모듈은 페이지를 열 때 한 번만 불러오므로 화면의 「다시 불러오기」 버튼은 자료만 다시 받고 고친 코드는 반영하지 않습니다(화면 확인).
4. 포트 5189를 다른 프로그램이 쓰면 그 프로그램은 두고 포트를 바꿉니다: `$env:ON_PORT = '5190'; npm.cmd run demo` 후 `http://127.0.0.1:5190/` (코드만 읽음, 미확인).

## 5. 시스템 구성도

### 5.1 Mermaid

```mermaid
flowchart LR
  B["브라우저<br/>public/index.html · public/app.js<br/>+ student/extension.mjs (학생 표시 함수)"]
  S["로컬 앱 서버<br/>src/server.mjs<br/>127.0.0.1:5189"]
  E["접근 제어·XDR 시스템(SDP)<br/>src/engine/sdp-host.mjs<br/>(--demo 이면 내장 예제 엔진)"]
  A["AI 게이트웨이(CLCO)<br/>src/ai/* · vendor/clco-http.mjs<br/>주소·자격은 운영자 설정"]
  X["조치 연동(원천 시스템)<br/>src/actions/*<br/>기본 비활성"]
  O["OSV 공개 취약점 DB<br/>https://api.osv.dev/v1/querybatch<br/>허용 목록이 비면 조회 안 함"]
  B -- "GET /api/me·devices·sessions·apps·events<br/>POST /api/access" --> S
  B -- "/api/ai/check · /api/ai/explain" --> S
  B -- "/api/actions/prepare·execute·result" --> S
  B -- "GET /api/vulnerabilities · /api/diagnostics" --> S
  S --> E
  S --> A
  S --> X
  S --> O
```

### 5.2 같은 내용을 글로

```text
[브라우저]  public/app.js (제공) ──학생 칸 그리기──> student/extension.mjs (학생)
    │  HTTP (127.0.0.1:5189 만)
    ▼
[로컬 앱 서버]  src/server.mjs
    ├─ /api/me, /api/devices, /api/sessions, /api/apps, /api/events, /api/access
    │      ──> [접근 제어·XDR 시스템(SDP)]  src/engine/  (--demo: 예제 엔진 / 기본: 연결 없음)
    ├─ /api/ai/check, /api/ai/explain, /api/ai/connect/
    │      ──> [AI 게이트웨이(CLCO)]  src/ai/, vendor/clco-http.mjs
    ├─ /api/actions/prepare, /api/actions/execute, /api/actions/result
    │      ──> [조치 연동 원천 시스템]  src/actions/  (설정 없으면 ACTION_UNSUPPORTED)
    ├─ /api/vulnerabilities
    │      ──> [OSV]  https://api.osv.dev/v1/querybatch  (승인된 공개 패키지만)
    └─ /api/diagnostics  (도움정보, 비밀값 없음)
```

학생 코드는 서버에 요청을 보내지 않습니다. `public/app.js`가 요청·검사·늦은 응답 차단을 하고, 그 결과 사본을 학생 함수에 넘기면 학생 함수는 DOM 요소를 만들어 돌려줄 뿐입니다(코드만 읽음).

비밀 설정(AI 앱 자격, SDP 인증서·개인키, native 설정)은 프로젝트·Git 밖에 두며 이 문서에 적지 않습니다. `.env.example`에는 비밀 없는 값만 있습니다.

## 6. 제공 코드와 학생 작성 부분의 경계

| 구분 | 파일·함수 | 하는 일 |
|---|---|---|
| 제공 | `src/server.mjs`, `src/**` | API 제공, 연동 시스템·AI·OSV 호출, 응답 정리 |
| 제공 | `public/app.js` | 요청·취소·세대 번호로 늦은 응답 차단, 응답 형식 검사(`validExplanation`, `safeActionData`, `normalizeScan` 등), 학생 함수 호출 |
| 제공 | `public/index.html` | 버튼(「다시 불러오기」, 「AI 연결 점검」, 「설치 패키지 조회」, 「패키지 조회 취소」, 「AI 설명 취소」, 「대상과 조치를 확인했으며 집행합니다」, 「원천 결과만 재조회」, 「조치 화면 취소」 등) |
| 학생 | `student/extension.mjs` · `createStudentView()` | 아래 8개 표시 함수를 돌려줌 |

## 7. 학생이 구현한 함수와 확인 결과

| 단계 | 함수 | 표시 내용 | 확인 상태 |
|---|---|---|---|
| 13 | `renderIdentity` | 내 계정·기기·세션, 불러오는 중·실패·확인 불가 | 화면 확인(예제·연결 없음), 모의 점검 |
| 14 | `renderDecision` | 판정 allow/deny/challenge/unknown, 이유, 확인 시각 | 화면 확인(예제), 모의 점검 |
| 15 | `renderEvents` | 기록 목록·필터 3개·상세(`data-student-event-id`, `data-student-event-detail`) | 화면 확인(예제), 모의 점검 |
| 16 | `renderStatus` | 알림·등록 기기·현재 세션·도움정보 복사 | 화면 확인(예제), 모의 점검 |
| 17 | `renderAiConnection` | AI 연결 점검 상태·오류 분류 | 화면 확인: `ON_AI_PROVISIONING_PENDING` 오류 표시만. 연결 성공은 **미확인** |
| 18 | `renderExplanation` | 근거·규칙·확인 불가 상태·제안, `data-student-explanation-event` | 화면 확인: 실패 표시만. 성공 설명은 모의 점검만, 실제는 **미확인** |
| 19 | `renderAction` | 조치 상태 11가지, 효과 관측 조건, `data-student-action-event`·`data-student-action-request` | 화면 확인: idle만. 나머지 상태는 모의 점검만, 실제 집행은 **미확인** |
| 20 | `renderVulnerabilities` | 전체 조회 상태·lock 정보·패키지 행(`data-student-package-name`·`data-student-package-version`) | 화면 확인: `not_configured`와 재조회. 패키지 행·취약점 표시는 모의 점검만, OSV 실제 조회는 **미확인** |

## 8. 오류별 확인 순서

| 증상·코드 | 어디서 보이나 | 확인 순서 | 근거 코드 |
|---|---|---|---|
| `npm` 실행 시 `ENOENT ... package.json` | PowerShell | 1) 현재 폴더가 `on-client`인지 확인 2) 아니면 `cd on-client` 뒤 다시 실행 | npm 동작 |
| 서버가 시작 신호를 출력하지 않고 `INVALID_PORT` | PowerShell | `ON_PORT`가 1024~65535 정수인지 확인 | `src/server.mjs` |
| 학생 칸에 `student/extension.mjs를 불러오지 못했습니다` | 브라우저 | 1) `npm.cmd run check`로 문법 확인 2) 고친 뒤 F5 | `public/app.js` |
| 고쳤는데 화면이 그대로 | 브라우저 | F5로 새로고침(「다시 불러오기」는 코드 반영 안 함) | `public/app.js` |
| 「연결 모드: 연결 없음」 | 학생 칸 | 정상(기본 실행은 연결 없음). 예제는 `npm.cmd run demo` | `src/server.mjs` |
| `CONTRACT_MISMATCH` → 「확인 불가」 | 학생 칸 | 「다시 불러오기」 한 번, 계속되면 도움정보를 담당자에게 | `public/app.js` |
| `ON_AI_PROVISIONING_PENDING` | AI 연결 점검·AI 설명 칸 | 학생 작업 오류 아님. 담당자에게 앱 권한 확인 요청. 유료 요청을 반복하지 않음 | `public/app.js` `AI_MESSAGES` |
| `ON_AI_INVALID_OUTPUT` | AI 설명 칸 | 설명이 기록의 근거와 맞지 않음. 설명을 쓰지 않고 기록은 그대로 사용 | `validExplanation` |
| `ACTION_UNSUPPORTED` / 조치 준비 버튼 없음 | 조치 칸 | 정상(지원 조치 없음, `supportedActions` 빈 배열) | `src/server.mjs`, `public/app.js` |
| 조치 `unknown` | 조치 칸 | 성공·효과 없음으로 판단하지 않고 「원천 결과만 재조회」 | `actionFailure` |
| `PROJECT_NOT_CONFIGURED` (`not_configured`) | 패키지 칸 | 정상(조회 대상 미설정). 학생이 설정을 바꾸지 않음 | `src/vulnerabilities/` |
| 패키지 조회 `CANCELLED`·`TIMEOUT` | 패키지 칸 | 「설치 패키지 조회」를 직접 다시 누름 | `public/app.js` |

더 많은 코드는 제공 문서 `docs/CONNECTION_TROUBLESHOOT.md`의 표를 따릅니다.

## 9. 미확인 기능

| 항목 | 이유 |
|---|---|
| Node.js 24.19.0(수업 기준)에서 실행 | 이 PC는 24.22.1 |
| `tools/start-alekov.ps1` 실행과 그 출력 문구 | 이번 작업에서 사용하지 않음 |
| SDP 실제 연결(`-SdpHostConfig`) | 개인 설정을 받지 않음 |
| 계정 연결·AI 앱 승인·AI 연결 성공 | 운영 측 권한이 준비 중(`ON_AI_PROVISIONING_PENDING`) |
| 실제 AI 설명과 근거 ID 일치 | 위와 같음 |
| 보안 조치 준비·집행·효과 관측 | 연동 시스템 집행기가 연결되지 않음 |
| OSV 실제 조회와 package-lock 버전 대조 | 조회 대상 프로젝트·허용 목록 미설정 |
| 패키지 조회 취소 뒤 늦은 응답 차단 | 응답이 빨라 취소 버튼을 누를 수 없었음(코드만 읽음) |
| `ON_PORT` 변경 실행 | 실행하지 않음 |
| 다른 PC에서 이 문서대로 재현 | 같은 PC의 새 PowerShell 창에서만 재현함(10장) |

## 10. 재현 기록(학생 진술)

새 PowerShell 창에서 4장 절차를 따라 한 결과를 적습니다. 직접 해 보기 전에는 "미확인"으로 둡니다.

| 날짜 | 절차 | 결과 |
|---|---|---|
| 2026-11-25 | 새 PowerShell 창을 4.1 위치에서 열고 `npm.cmd run demo` → 시작 신호 → 브라우저 접속 → `Ctrl+C` → 재실행 | 화면 확인(학생 진술): 시작 신호가 나왔고, `http://127.0.0.1:5189/`에서 「케셰브」 제목과 왼쪽 메뉴가 보였으며, 종료 뒤 재실행해 다시 열림. 같은 PC(Node.js v24.22.1)에서만 확인했고 다른 PC는 미확인 |

## 8. 관제 대시보드와 다시 만들기 순서 (2026-12-05 추가)

작전: 화면 틀은 **관제 대시보드형**(맨 위 상태 카드 4개, 아래 추이와 기록), 포장은 **하지 않고 프로젝트 폴더에서 실행**합니다. 포장 명령(`npm run package-app`)은 실행하지 않았습니다.

바꾼 파일(학생 작성 범위만, 제공 코드 `src/`·`public/`은 고치지 않음):

| 파일 | 내용 |
|---|---|
| `student/extension.mjs` | `renderStatus` 위에 대시보드 추가: 카드 4개(기기 상태·접속 판정·AI 연결·패키지 조회), 보안 기록 날짜별 건수 막대, 최근 기록 5건. 새 요청은 보내지 않고 다른 표시 함수가 받은 값을 다시 보여 줌 |
| `student/appearance.json` | `dashboardPreset: "student-first"` — 제공 배치 기능으로 학생 카드를 각 화면 위쪽으로 올림 |
| `docs/STUDENT_RUNBOOK.md` | 이 절 |

값 표시 약속(화면에도 같은 꼬리표가 붙습니다):

- **[예시]**: 예제 자료(`npm.cmd run demo`)에서 온 설명용 값. 실제 조회 결과가 아닙니다. 예: 연습 사용자, 연습 PC, event-01, 개발 저장소 deny.
- **[실제]**: 이 PC의 앱 서버가 실제로 돌려준 응답. 예: AI 연결 점검 실패 `ON_AI_PROVISIONING_PENDING`.
- **[실측]**: 「내 PC 상태」 칸(제공 기능)이 이 PC에서 읽은 값. 2026-12-05 14:04 기록: CPU 19.5%, 메모리 12.9/31.9 GB, 디스크 여유 353.3/475.8 GB, 방화벽 Domain·Private·Public 켜짐, 최근 24시간 Windows 기록 경고 9건·오류 13건. 다시 재면 달라집니다.

추이는 두 가지입니다: 보안 기록 날짜별 건수([예시]·예제 모드), 그리고 9장의 PC 값 추이 비교([실측]). (처음에 "학생 코드는 서버에 요청할 수 없어 PC 추이는 불가"라고 적었으나 틀렸습니다. 제공 `api.get("/api/pc/status")`가 허용되어 있습니다.)

### 다시 만들기: 실행 명령

```powershell
cd <프로젝트 폴더>\keshev-defense\on-client   # 예: 이 PC에서는 C:\케셰브\keshev-defense\on-client
npm.cmd run check
npm.cmd run demo
```

이 PC 확인 버전: Node.js v24.22.3(2026-12-05). 브라우저에서 `http://127.0.0.1:5189/` → 종료는 `Ctrl+C`.

### 다시 만들기: 확인 순서

1. PowerShell에 `케셰브 예제: http://127.0.0.1:5189`가 보이는지 확인합니다.
2. 브라우저에서 주소를 열고 **F5**를 누릅니다.
3. 「보호 현황」에서 「관제 대시보드」 카드 4개가 한 줄로 보이고, 카드마다 [예시]/[실제] 꼬리표가 있는지 확인합니다.
4. 「내 PC 확인」을 누르고 6개 칸에 실측값이 나오는지 확인합니다.
5. 「AI 연결 점검」을 누르면 AI 카드가 `실패 (ON_AI_PROVISIONING_PENDING)`와 [실제] 꼬리표로 바뀌는지 확인합니다.
6. 「설치 패키지 조회」를 누르면 패키지 카드가 `조회 준비 미완료`로 바뀌는지 확인합니다(취약점 없음이 아님).
7. 「업무 앱」에서 「개발 저장소 접속 요청」 → 「보호 현황」으로 돌아와 접속 판정 카드가 `repository: 접근 거부` [예시]인지 확인합니다.
8. 추이에 `2026-10-12 1건` 막대와 최근 기록 1줄이 [예시]로 보이는지 확인합니다.

위 1~8은 2026-12-05에 이 PC에서 화면으로 확인했습니다. `npm.cmd start`(연결 없음) 모드에서 대시보드는 확인하지 않았습니다(미확인).

## 9. PC 값 추이 비교 (2026-12-05 추가)

### 제공 기능 (고치지 않음)

| 파일 | 제공 내용 |
|---|---|
| `src/pc-status.mjs` | CPU 사용률(200ms 표본, %), 메모리 사용·전체(바이트), 앱 디스크 남은·전체(바이트), 잰 시각 `measuredAt`. Node.js `os.cpus`·`os.totalmem`·`os.freemem`·`fs.statfs`로 **일반 권한**에서 읽음(관리자 권한 없음). 못 읽으면 `state: 'unavailable'`와 `reason` |
| `public/app.js` | 학생 코드에 `createStudentView({ api, onChange })`로 `api.get('/api/pc/status')`를 허용(38–40, 1364–1377행) |
| `public/pc-status-view.mjs` | 「내 PC 상태」 칸: 현재 값 한 번 표시 |

### 학생이 바꾼 부분 (`student/extension.mjs`)

- `createStudentView({ api })`로 제공 조회 기능을 받습니다. CPU·메모리·디스크를 직접 재는 코드는 없습니다.
- 대시보드에 「PC 값 추이 비교」 표와 「조회」(두 번째부터 「다시 조회」) 버튼을 넣었습니다. 버튼을 누를 때만 한 번 읽고(자동 반복 없음), 최근 10회를 브라우저 메모리에만 둡니다(저장·전송 없음, 새로고침하면 사라짐).
- 열: 잰 시각(한국 시간) · CPU 사용률(%) · 메모리 사용/전체(GB) · 디스크 남은/전체(GB), 그리고 직전 기록 대비 차이(▲/▼/＝, %p 또는 GB).
- 못 읽은 값은 그 칸에 `확인 불가 (이유)`. 이유: 읽기 권한 없음·시간 초과·조회 실패·응답 형식·단위 확인 불가 등. 이전 값이나 예시 값으로 채우지 않습니다. 요청 자체가 실패하면 표 위에 `확인 불가: 메시지 (코드)`를 표시하고 그 회차는 표에 넣지 않습니다.
- 표 아래 꼬리표는 **[실측]**입니다. 예제 모드(`npm.cmd run demo`)라도 PC 값은 실제 이 PC 값입니다.

### 2026-12-05 이 PC에서 잰 값 [실측]

| 잰 시각 | CPU | 메모리 | 디스크 남은 공간 |
|---|---|---|---|
| 14:49:42 | 18.5 % | 13.7 GB / 31.9 GB | 353.7 GB / 475.8 GB |
| 14:49:45 | 21.4 % | 13.8 GB / 31.9 GB | 353.7 GB / 475.8 GB |
| 14:49:47 | 25.9 % | 13.7 GB / 31.9 GB | 353.7 GB / 475.8 GB |

다시 재면 값은 달라집니다. 「확인 불가」 표시는 브라우저에서 응답을 일부러 바꿔(권한 없음·형식 이상·시간 초과) 확인했습니다 — 이 PC에서 실제로 못 읽은 경우는 아닙니다(모의 점검).

### 실행 명령

```powershell
cd <프로젝트 폴더>\keshev-defense\on-client   # 예: 이 PC에서는 C:\케셰브\keshev-defense\on-client
npm.cmd run check
npm.cmd run demo
```

### 확인 순서

1. PowerShell에 `케셰브 예제: http://127.0.0.1:5189`가 보이면 브라우저에서 주소를 열고 **F5**.
2. 「보호 현황」 → 「관제 대시보드」의 「PC 값 추이 비교」에서 「아직 기록이 없습니다」가 보이는지 확인.
   - 같은 대시보드의 카드 4개 중 아직 누르지 않은 카드(접속 판정·AI 연결·패키지 조회)는 회색 「응답 전 · 아직 값 없음」 꼬리표인지 확인합니다. 「AI 연결 점검」을 누른 뒤 AI 카드가 「실패 (ON_AI_PROVISIONING_PENDING)」와 「[실제] 이 PC 앱 서버 응답」으로 바뀌는지도 확인합니다.
3. 「조회」(두 번째부터 「다시 조회」)을 3번 누릅니다(누를 때마다 몇 초 기다림).
4. 표에 3줄이 최신순으로 쌓이고, 각 줄에 잰 시각과 %·GB 단위가 있는지 확인.
5. 두 번째 줄부터 「직전 대비 ▲/▼/＝」가 붙는지 확인.
6. 같은 화면 위쪽 「내 PC 상태」에서 「내 PC 확인」을 눌러 값이 비슷한 범위인지 비교합니다(잰 순간이 달라 CPU는 다를 수 있음).
7. F5를 누르면 표가 비는지 확인(저장하지 않음).

## 10. 이 PC 보안 설정과 SDP 연결 구분 (2026-12-05 추가)

### 제공 기능 (고치지 않음)

`src/pc-status.mjs`가 `/api/pc/status` 응답에 아래 값을 넣습니다. 모두 **일반 권한, 읽기 전용**이며 설정을 바꾸는 코드는 없습니다.

| 항목 | 읽는 방법 | 단위 |
|---|---|---|
| 네트워크 구성 | Node.js `os.networkInterfaces()` — 내부용 제외한 인터페이스 수와 IPv4 주소 수 | 개 |
| Windows 방화벽 | PowerShell `Get-NetFirewallProfile` — Domain·Private·Public 켜짐/꺼짐 | 켜짐/꺼짐 |
| Windows 기록 | PowerShell `Get-WinEvent` — System·Application, 최근 24시간, 경고(Level 3)·오류(Level 2), 최대 5,000건 | 건 |

못 읽으면 `state: 'unavailable'`와 `reason`(`permission_denied`·`timeout`·`query_failed`·`unsupported`)을 돌려줍니다.

### 학생이 바꾼 부분 (`student/extension.mjs`)

- **SDP 연결 줄**(대시보드 맨 위, 카드 위): 서버 모드가 `connected`일 때만 「SDP 연결됨」. `demo`면 「SDP 미연결 · 위 카드와 기록은 [예시] 예제 자료」, 연결 없음이면 「SDP 미연결 · 연결 없음 또는 확인 불가」. PC 조회 성공 여부와 섞지 않습니다.
- **「이 PC 보안 설정」 구역**: 「조회」(두 번째부터 「다시 조회」)을 누를 때 받은 응답을 함께 보여 줍니다(추가 요청 없음). 잰 시각, 항목별 값과 단위, **[실측]** 꼬리표.
- 못 읽은 항목은 `확인 불가 (이유)`. 권한이 없으면 `확인 불가 (읽기 권한 없음 · 관리자 권한으로 바꾸지 않음)`.
- 화면 문구: 경고·오류 건수는 **침해나 공격 탐지 결과가 아님**, 방화벽이 켜져 있어도 전체 안전을 뜻하지 않음, 앱은 설정을 **읽기만 하고 바꾸지 않음**.

### 2026-12-05 이 PC에서 확인한 값

| 모드 | SDP 줄 | 이 PC 보안 설정 [실측] |
|---|---|---|
| `npm.cmd run demo` (15:04:24) | SDP 미연결 · [예시] 예제 자료 | 인터페이스 1개 · IPv4 1개 / Domain·Private·Public 켜짐 / 최근 24시간 경고 10건 · 오류 15건 |
| `npm.cmd start` (15:05경) | SDP 미연결 · 연결 없음 또는 확인 불가 (기기 카드 `ENGINE_NOT_CONNECTED`) | 같은 값을 정상으로 읽음 — SDP 미연결과 별개 |

「확인 불가」 표시는 브라우저에서 응답을 일부러 바꿔(방화벽 `permission_denied`, 기록 `timeout`) 확인했습니다 **[모의 점검]**. 이 PC에서 실제로 못 읽은 경우는 아닙니다. 공격·침투를 흉내 내는 시험은 하지 않았습니다.

### 실행 명령

```powershell
cd <프로젝트 폴더>\keshev-defense\on-client   # 예: 이 PC에서는 C:\케셰브\keshev-defense\on-client
npm.cmd run demo
```

SDP 미연결(연결 없음) 표시를 보려면 `Ctrl+C`로 끄고 `npm.cmd start`로 다시 켭니다.

### 확인 순서

1. 브라우저에서 `http://127.0.0.1:5189/`를 열고 **F5**.
2. 「관제 대시보드」 맨 위 줄이 「SDP 서버: SDP 미연결 …」인지 확인.
3. 「이 PC 보안 설정」이 「아직 읽지 않았습니다」인지 확인.
4. 「조회」(두 번째부터 「다시 조회」)을 누르고 몇 초 기다립니다.
5. 「이 PC 보안 설정」에 잰 시각, 네트워크(개), 방화벽(켜짐/꺼짐), Windows 기록(건)과 [실측] 꼬리표가 나오는지 확인.
6. 「침해나 공격 탐지 결과가 아닙니다」와 「읽기만 하고 바꾸지 않습니다」 문구가 보이는지 확인.
7. `Ctrl+C` → `npm.cmd start` → F5 → 2번 줄이 「연결 없음 또는 확인 불가」로 바뀌고, 4~5번 PC 값은 그대로 읽히는지 확인.

## 11. 화면 다듬기: 핵심 기능 먼저, 다시 조회, 실패 안내, 키보드 (2026-12-05 추가)

### 바꾼 부분 (`student/extension.mjs`만)

제공 화면 파일(`public/app.js`, `public/style.css`, `src/`)과 `student/appearance.json`(`student-first` 그대로)은 고치지 않았습니다.

| 항목 | 전 | 후 |
|---|---|---|
| 대시보드 위치 | 「학생 상태·알림 표시」 칸 안(페이지 위에서 약 900px) | 첫 학생 칸 「학생 구현 표시(renderIdentity)」 맨 위(약 294px) |
| 대시보드 순서 | 카드 → 기록 추이 → PC 추이 → 보안 설정 → 최근 기록 | SDP 줄 → **카드 4개 → PC 추이 → 이 PC 보안 설정** → 기록 추이 → 최근 기록 |
| 내가 추가한 조회 | 「PC 값 기록」 | 「조회」 → 두 번째부터 「다시 조회」. 읽는 동안 「이 PC에서 읽는 중…」(`role="status"`, `aria-busy`) |
| 카드 4개 다시 조회 | 없음 | 새 버튼은 만들지 않고 제공 버튼 안내만(「다시 불러오기」, 「업무 앱」 접속 요청, 「AI 연결 점검」, 「설치 패키지 조회」) |
| 실패 | 이유만 | 실패한 항목 + 이유 + **다음에 할 일**. 이번 조회가 실패하면 「이 PC 보안 설정」은 이전 값을 숨김(추이 표에는 잰 시각과 함께 이력으로만 남음). 예시 값으로 채우지 않음 |
| 키보드 | 버튼을 누르면 화면이 다시 그려지며 포커스가 사라짐 | 다시 그린 뒤에도 「다시 조회」에 포커스 유지. 읽는 동안 `disabled` 대신 `aria-disabled`로 포커스 유지. 표에 제목(caption)·열 머리(`scope="col"`), 대시보드에 제목 연결(`aria-labelledby`) |

다음에 할 일 문구:

| 실패 이유 | 다음에 할 일 |
|---|---|
| 시간 초과 | 잠시 후 「다시 조회」 |
| 읽기 권한 없음 | 관리자 권한으로 바꾸지 말고 담당자에게 문의 |
| 이 OS에서 조회 안 함 | 이 PC에서는 볼 수 없음 |
| 서버 응답 없음·기타 | 「다시 조회」, 계속 실패하면 PowerShell 창에서 앱이 켜져 있는지 확인 |
| 카드(제공 기능) 실패 | 해당 제공 버튼으로 다시 조회, 재시도 불가 오류면 담당자에게 연결 확인 |

### 2026-12-05 확인 결과

- 대시보드 위치: 페이지 위에서 294px, 대시보드 1개(중복 없음) — 화면 확인
- 1600px 너비에서 카드 4개가 한 줄 — 화면 확인
- 키보드: 「조회」에 포커스 → **Enter** → 읽는 동안 `aria-busy=true`와 「이 PC에서 읽는 중…」 → 끝난 뒤 포커스가 「다시 조회」에 남음 — 화면 확인
- 실패 표시: CPU 시간 초과·방화벽 권한 없음·서버 연결 실패 — **[모의 점검]**(브라우저에서 응답을 일부러 바꿈). 이 PC에서 실제로 실패한 경우는 아님

### 실행 명령

```powershell
cd <프로젝트 폴더>\keshev-defense\on-client   # 예: 이 PC에서는 C:\케셰브\keshev-defense\on-client
npm.cmd run check
npm.cmd run demo
```

### 확인 순서 (마우스 없이 키보드만)

1. 브라우저에서 `http://127.0.0.1:5189/` → **F5**.
2. 「보호 현황」 첫 학생 칸 맨 위에 「관제 대시보드」가 있고, SDP 줄 아래 카드 4개가 보이는지 확인.
3. 각 카드 아래 「다시 조회: …」 안내가 제공 버튼 이름을 가리키는지 확인(카드에 새 버튼 없음).
4. **Tab**으로 「조회」 버튼까지 이동 → **Enter**.
5. 「이 PC에서 읽는 중…」이 잠깐 보이고, 끝나면 버튼 글자가 「다시 조회」로 바뀌며 포커스가 그대로 버튼에 있는지 확인(다시 **Enter**를 누르면 바로 또 조회됨).
6. 추이 표 제목 「[실측] 이 PC 값 최근 N회」와 「이 PC 보안 설정」의 [실측] 값이 보이는지 확인.
7. (선택) 실패 화면: PowerShell 창에서 **Ctrl+C**로 앱을 끄고 브라우저에서 「다시 조회」 → 「실패한 항목 … 다음에 할 일: … PowerShell 창에서 앱이 켜져 있는지 확인」이 나오고 「이 PC 보안 설정」에 이전 값이 보이지 않는지 확인 → `npm.cmd run demo`로 다시 켜기.

## 12. 처음 실행 안내(QUICKSTART) 검증 (2026-12-05 추가)

처음 보는 사람용 안내는 [QUICKSTART.md](QUICKSTART.md) 한 장으로 모았습니다. 이 장은 그 안내를 검증한 기록입니다.

- 방법: 임시 폴더에 이 저장소를 새로 `git clone`(커밋 `6fe9600` 기준)하고 QUICKSTART 순서대로만 실행. 기존 5189 서버와 겹치지 않게 `$env:ON_PORT = '5190'`. 끝난 뒤 임시 폴더만 삭제.
- 결과(화면 확인): 상위 폴더 실행 시 `ENOENT ... package.json` 재현 → `on-client`에서 `npm.cmd run check` 통과 → `npm.cmd run demo` 시작 줄 → 메뉴 3개, 대시보드, SDP 미연결 줄, 카드 4개, 「조회」→「다시 조회」, [실측] PC 값과 보안 설정 표시 모두 확인.
- 찾은 것: 포트가 이미 쓰이는 중이면 제공 서버(`src/server.mjs` 840행, 오류 처리 없음)가 **오류 문구 없이 종료 코드 0으로 끝납니다.** 제공 코드는 고치지 않고 QUICKSTART 「막혔을 때」에 이 증상과 할 일을 적었습니다.
- 확인하지 않은 것: 다른 실제 PC, Node.js 미설치 상태, `npm`(실행 정책 오류) 문구 — 이 PC에서 재현하지 않았고 일반적으로 알려진 문구를 적었습니다.

다시 만들기:

```powershell
cd <임시 폴더>
git clone <keshev-defense 저장소 주소 또는 폴더> keshev-defense
cd keshev-defense\on-client
npm.cmd run check
$env:ON_PORT = '5190'; npm.cmd run demo
```

그다음 QUICKSTART 5번 「화면에서 확인할 것」 1~5를 http://127.0.0.1:5190/ 에서 따라 합니다.
