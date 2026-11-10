# 📋 5주차 프로젝트 패키징 및 개발 보고서

- **교과목 / 프로젝트**: 프로젝트 패키징 (졸업작품)
- **과제명**: 목지키미 (웹 기반 실시간 자세 모니터링 서비스)
- **팀명**: 힘들조
- **작성자 / 담당 역할**: 컴퓨터소프트웨어과 김재호 (Backend & Database, AI 피드백)
- **작업 일시**: 2026년 9월 29일 (5주차)

---

## 1. 5주차 목표 및 진행 배경
- **계획서 일정 (5~6주차) 진행 상태**: 
  - ✅ **자세 무너짐 감지 시 Canvas 화면 캡처 로직 구현 (완료)**: 웹캠/캔버스 기반 자동 캡처 및 워터마크 합성, 쿨다운 제어 컨트롤러 구현
  - ❌ **OpenAI API 연동을 통한 AI 텍스트 피드백 수신 테스트 (생략)**: 과도한 작업 복잡도 및 불필요한 비용 리스크로 인해 공식 생략 처리 (대안으로 기보유 중인 Google AI Gemini 초경량 모듈 및 오프라인 프리셋 멘트 풀 구축)
  - ✅ **백엔드(BaaS) 사용자 인증 및 자세/캡처 데이터베이스 스키마 구축 (완료)**

---

## 2. 세부 구현 내용

### (1) Google AI Gemini 3.8 Flash 연동 (`src/services/feedbackService.js`)
- **개인 Google AI 구독 API 키 연동 완료**: 외부 추가 결제 없이 실시간 고속 추론 가능.
- **2대 AI 페르소나 시스템 프롬프트 엔지니어링**:
  - **팩폭 모드 (`savage`)**: 직설적이고 재치 있는 잔소리로 즉각적인 자세 교정 유도
    *(생성 예: "모니터랑 키스하러 들어가는 중인가요? 거북이도 동족인 줄 알고 반가워할 각도니까 당장 턱 뒤로 당기세요.")*
  - **힐러 모드 (`healer`)**: 피로를 다독이며 부드럽게 스트레칭을 유도하는 따뜻한 응원 톤
- **무장애 폴백(Fallback) 내장**: 네트워크 단절이나 API 지연 시에도 내장된 프리셋 멘트 풀이 자동 작동하여 서비스 중단 방지.

### (2) Firebase Auth 사용자 인증 (`src/services/authService.js`)
- 구글 팝업 소셜 로그인 (`loginWithGoogle`) 및 게스트 익명 로그인 (`loginAsGuest`) 구현.
- 로그인 성공 시 Firestore `users` 컬렉션에 사용자 프로필 및 알림 설정 자동 동기화.
- React 컴포넌트 생명주기와 호환되는 세션 리스너(`subscribeToAuthState`) 제공.

### (3) 자세 점수 시계열 데이터 파이프라인 (`src/services/postureService.js`)
- AI 비전(안정민)의 모니터링 종료 시 세션 데이터(`score`, `durationSeconds`, `warningCount`) 저장.
- 프론트엔드(박진규)의 Recharts 차트에 즉시 바인딩 가능한 `getDailyStatsForChart()` 일별 통계 집계 쿼리 최적화.

### (4) Canvas 박제 캡처 스토리지 연동 (`src/services/captureService.js`)
- 거북목 지속 감지 시 Canvas API에서 추출한 Base64 DataURL/Blob을 Firebase Storage에 저장하고 Firestore에 메타데이터(`status`, `neckAngle`, `alertMessage`)를 동시 기록하는 로직 구축.

### (5) 팀 협업 인터페이스 명세서 작성 (`docs/TEAM_INTEGRATION_GUIDE.md`)
- 팀원들이 복사하여 바로 React 컴포넌트에 붙여넣을 수 있도록 실제 호출 예제 및 입출력 인터페이스 규격화 완료.

---

## 3. 검증 및 테스트 결과
- `node --check`: 전 모듈 문법 검사 통과 (0 error)
- `test/testFeedback.js`: Gemini 3.8 Flash 실시간 팩폭/힐러 멘트 생성 및 폴백 기능 정상 작동 확인
- Git 버전 관리 초기화 및 5주차 커밋(`feat: 5주차 목지키미 백엔드...`) 완료
