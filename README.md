# 🛡️ 목지키미 (Mokjikimi) - Backend & Data Architecture

> **졸업작품 프로젝트**: 웹 브라우저 기반 실시간 자세 모니터링 및 피드백 서비스  
> **팀명**: 힘들조  
> **팀원 및 역할 분담**:
> - **안정민**: AI Vision & 코어 로직 (MediaPipe, 브라우저 웹캠 제어, 거북목 알고리즘, Canvas 캡처)
> - **박진규**: Frontend & 데이터 시각화 (React 웹 UI/UX, Recharts 대시보드 차트, 20-20-20 타이머)
> - **김재호**: Backend & Database (Firebase 소셜 로그인, Firestore 자세 점수 및 통계, Storage 박제 캡처 연동)

---

## 📁 프로젝트 구조

```
C:\Users\User\Dev\mokjikimi\
├── package.json               # 의존성 정의 (Firebase v12+ modular SDK)
├── .env.example               # 환경 변수 템플릿
├── README.md                  # 프로젝트 개요 및 아키텍처 문서
├── docs/
│   └── TEAM_INTEGRATION_GUIDE.md  # 팀원(안정민, 박진규) 연동 규격서
└── src/
    ├── index.js               # 전체 백엔드 서비스 통합 엔트리포인트
    ├── firebase/
    │   └── config.js          # Firebase App, Auth, Firestore, Storage 초기화
    └── services/
        ├── authService.js     # 구글 소셜 로그인, 게스트 로그인, 세션 상태 관리
        ├── postureService.js  # 자세 세션 저장, Recharts 차트용 시계열 통계 조회
        └── captureService.js  # Canvas 박제 캡처 이미지 Storage 업로드 및 메타데이터 로그
```

---

## 🚀 5주차 주요 구현 내역 (김재호 파트)

1. **복잡한 AI 모델 개발 배제 및 BaaS(Firebase) 최적화 집중**
   - 개발 기간(인당 33시간)을 감안하여 불안정한 LLM/AI 직접 구축을 생략하고 실용적이고 안정적인 클라우드 BaaS 데이터 파이프라인 구축 완료.
2. **Firebase Auth 사용자 인증 모듈 완성**
   - `loginWithGoogle()`, `loginAsGuest()`, `logout()`, `subscribeToAuthState()` 구현.
   - 유저 로그인 시 Firestore `users` 컬렉션에 자동 프로필 및 설정 동기화.
3. **자세 점수 및 통계 집계 모듈 완성**
   - 세션 완료 시 `savePostureSession()` 호출로 개별 세션 및 일별 집계(`daily_stats`) 동시 처리.
   - 프론트엔드 팀원(박진규)의 Recharts 연동을 위한 `getDailyStatsForChart()` 원클릭 반환 함수 지원.
4. **박제 캡처 Storage & Firestore 로그 모듈 완성**
   - AI Vision(안정민)의 Canvas DataURL/Blob을 Firebase Storage에 안전하게 저장하는 `saveCaptureImageAndLog()` 구현.
   - 캡처된 이미지 다운로드 URL과 당시 측정 각도/상태를 실시간 보존.
5. **팀원 협업을 위한 인터페이스 명세서(TEAM_INTEGRATION_GUIDE.md) 작성**
   - 팀원들이 코드 복사만으로 즉시 사용할 수 있도록 React 예제 코드와 입출력 타입 상세 문서화.
