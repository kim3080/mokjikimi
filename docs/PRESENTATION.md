# 🌿 목지키미 (Mokjikimi) — 최종 발표 자료

> **"바른 자세로, 함께 오래."**  
> 웹 기반 100% 온디바이스 AI 자세 모니터링 & 소셜 뽀모도로 스터디룸 플랫폼  
> **팀명**: 힘들조 (김재호 · 박진규 · 안정민)

---

## Slide 1. 표지
- **프로젝트명**: 목지키미 (Mokjikimi)
- **한 줄 소개**: 웹캠 영상을 외부로 전송하지 않고 브라우저에서 실시간 거북목을 감지하며, 스터디원과 함께 집중하는 소셜 뽀모도로 플랫폼
- **팀원 및 역할**:
  - **김재호 (Team Lead / Full-Stack)**: 아키텍처 설계, 실시간 타이머 동기화, 인증/Firestore 보안 규칙, 통계 대시보드
  - **박진규 (Frontend Engineer)**: 스터디룸 UI/UX, 소셜 컴포넌트, 20-20-20 눈·목 휴식 UI
  - **안정민 (AI Vision Engineer)**: MediaPipe 랜드마크 분석, 체형 맞춤형 영점 조절 및 거북목 판별 알고리즘

---

## Slide 2. 기획 의도 및 문제 정의
1. **장시간 모니터 사용으로 인한 거북목 증후군 및 집중력 저하**
2. **기존 자세 교정 앱의 한계**
   - 단순 타이머 알림에 그쳐 실제 자세 교정 효과가 낮음
   - 웹캠 영상이 외부 서버로 전송될 수 있다는 **개인정보 침해 우려**
   - 체형·의자 높이·카메라 각도 차이로 인한 **잦은 오탐지**

---

## Slide 3. 목지키미만의 해결책 (핵심 차별점)
1. **100% 온디바이스(On-Device) AI 연산**: 웹캠 영상은 브라우저 내부에서만 처리되며 서버나 타인에게 전송되지 않음
2. **체형 맞춤형 영점 조절 (Calibration)**: 개인의 바른 자세 기준치를 등록해 오탐지 최소화
3. **소셜 뽀모도로 스터디룸 + 20-20-20 눈·목 휴식**: 공동 타이머 동기화와 스트레칭 가이드를 한 화면에 통합

---

## Slide 4. 시스템 아키텍처 & 기술 스택
- **Frontend**: Next.js 16.3.5 (App Router, Turbopack), React 19, TypeScript 5, Tailwind CSS v4
- **On-Device AI**: `@mediapipe/tasks-vision` (Pose Landmarker) + HTML5 Canvas 2D
### Backend, WebRTC & Realtime Database
* **WebRTC Mesh 화상·음성 (`useMeshVideo`, `VideoTile`, `RemoteAudio`, `/api/turn`)**
* **실시간 채팅 & 얼굴 필터 (`ChatPanel`, `FilterDock`)**
* **전용 대시보드 & 방 정리 (`/dashboard`, `/api/cron/cleanup-rooms`, `/api/rooms/[code]/leave`)**
* **Firebase Authentication (익명 + Google 소셜 로그인)**
* **Cloud Firestore (`firestore.rules` 기반 접근 제어)**
- **Visualization & Audio**: Recharts (주간 통계 차트), Web Audio API (오프라인 사운드 합성)

---

## Slide 5. 핵심 기능 ① AI 자세 추적 & 영점 조절
- **실시간 랜드마크 추적**: 귀·어깨·코 좌표를 브라우저에서 실시간 계산
- **원클릭 영점 조절**: 사용자가 바른 자세를 취한 뒤 영점을 등록하면 개인 기준선 설정
- **프라이버시 보호**: 브라우저에는 카메라 권한 및 자세 확인 활성화 여부만 저장하며, 스터디룸에는 자세 상태(`perfect` / `warning` / `danger`)만 공유

---

## Slide 6. 핵심 기능 ② 소셜 스터디룸 & 20-20-20 휴식
- **실시간 공동 타이머**: `25분/5분`, `50분/10분`, `1분/1분(시연용)` 및 직접 입력 지원, 방 내 모든 참가자 실시간 동기화
- **20-20-20 눈·목 휴식 패널 (`EyeRestPanel`)**: 20분 원형 타이머 + 턱 당기기(5초) / 견갑골 모으기(7초) 스트레칭 가이드
- **오프라인 사운드 알림 (`soundService`)**: Web Audio API 오실레이터로 경고음·확인음·완료음 자체 합성

---

## Slide 7. 핵심 기능 ③ AI 코칭 & 주간 자세 통계
- **AI 자세 코칭 (`힐러 모드` vs `팩폭 모드`)**: 집중 시간과 자세 상태에 맞춘 2가지 페르소나 피드백 제공
- **주간 자세 통계 모달 (`PostureStatsModal`)**:
  - 실측 자세 세션(`postureSessions`, `dailyStats`) 기반 4대 KPI(평균 점수, 총 집중 시간, 경고 횟수, 연속 스트릭)
  - 일별 점수 추이(AreaChart), 집중 시간 vs 경고 빈도(BarChart), 일별 상세표 제공
  - 비로그인 사용자 접근 차단 및 Google 로그인 유도

---

## Slide 8. 보안 및 검증 결과
- **Firestore 보안 규칙 (`firestore.rules`)**: 인증 확인, 방장/멤버 권한 검증, 허용 필드(`hasOnly`) 및 데이터 크기/범위 검증, `snapshotUrl` 저장 차단
- **최종 품질 검증 완료**:
  - `npm run lint`: 0 error, 0 warning
  - `npm run build`: TypeScript 검사 및 프로덕션 빌드 통과
  - 프로덕션 서버(`next start`): `GET /`, `GET /api/firebase-config` `HTTP 200` 확인

---

## Slide 9. 라이브 시연 시나리오 (약 2~3분)
1. **로비**: Google 로그인(또는 익명 접속) → 시연용 프리셋(`1분 집중 · 1분 휴식`) 또는 직접 입력으로 스터디룸 생성
2. **영점 조절 & 자세 감지**: 웹캠 활성화 → 바른 자세 영점 맞추기 → 고개를 숙여 거북목 경고(`warning`/`danger`) 및 오프라인 알림음 확인
3. **소셜 동기화 & 눈 휴식**: 다른 참여자 데모 카드 확인 + 20-20-20 휴식 스트레칭 타이머 시연
4. **통계 확인**: 상단 `[내 자세 통계]` 모달에서 주간 추이 차트 및 KPI 확인

---

## Slide 10. 예상 Q&A
- **Q1. 웹캠 영상이 서버로 전송되지 않는다는 것을 어떻게 보장하나요?**  
  → MediaPipe 추론이 클라이언트 브라우저(`PostureCamera`)에서만 실행되며, `firestore.rules`에서도 `snapshotUrl` 필드를 명시적으로 차단하고 있습니다.
- **Q2. 전시장/발표장 인터넷이 불안정하면 알림음이 안 나오지 않나요?**  
  → 외부 오디오 파일이 아니라 Web Audio API 오실레이터로 브라우저에서 직접 소리를 합성하므로 오프라인에서도 즉시 재생됩니다.
