# 📋 6주차 프로젝트 패키징 및 개발 보고서

- **교과목 / 프로젝트**: 프로젝트 패키징 (졸업작품)
- **과제명**: 목지키미 (웹 기반 실시간 자세 모니터링 서비스)
- **팀명**: 힘들조
- **작성자 / 담당 역할**: 컴퓨터소프트웨어과 김재호 (Backend & Database, AI Vision 연동)
- **작업 일시**: 2026년 10월 6일 (6주차)

---

## 1. 6주차 목표 및 진행 배경

- **계획서 일정 (6주차) 진행 상태**:
  - ✅ **AI Vision 핵심 모듈 (`mediapipeDetector.js`) 버전 관리 등록 (완료)**: 3~4주차에 작성된 MediaPipe 좌표 추출 및 거북목 판별 알고리즘을 Git 버전 관리에 공식 등록
  - ✅ **주차별 코드 이력 정리 및 최종 커밋 (완료)**: 5주차까지의 전체 개발 이력 보존 및 6주차 통합 커밋 완료

---

## 2. 세부 구현 내용

### (1) AI Vision 모듈 정식 등록 (`src/vision/mediapipeDetector.js`)

3~4주차에 개발 완료된 `PostureAnalyzer` 클래스를 Git 추적 대상으로 등록하였습니다.

**핵심 기능 요약**:

| 메서드 | 설명 |
|--------|------|
| `calibrate(landmarks)` | 사용자의 현재 바른 자세를 기준점(영점)으로 등록 |
| `calculateNeckAngle(ear, shoulder)` | 귀-어깨 좌표로 목 기울기 각도(도) 산출 |
| `analyze(landmarks)` | 33개 랜드마크 분석 → 자세 상태/점수/메트릭 반환 |
| `drawSkeleton(ctx, canvas, result)` | Canvas에 골격선·포인트·각도 텍스트 오버레이 시각화 |

**거북목 판정 임계치**:
- ⚠️ **주의 (warning)**: 목 기울기 ≥ 18°
- 🚨 **심각 (bad)**: 목 기울기 ≥ 25° 또는 목 수직 처짐 감지 (기준 대비 15% 이상 축소)

**자세 점수 산출 (100점 만점 감점 방식)**:
- 목 기울기 10° 초과 시 → 1°당 2.5점 감점
- 어깨 비대칭 5° 초과 시 → 1°당 2.0점 감점

---

## 3. 전체 모듈 구조 (최종)

```
mokjikimi/
├── src/
│   ├── firebase/
│   │   └── config.js           # Firebase v10+ 초기화 설정
│   ├── services/
│   │   ├── authService.js      # 구글/익명 로그인, 세션 리스너
│   │   ├── postureService.js   # 자세 점수 저장 및 일별 통계 집계
│   │   ├── captureService.js   # Canvas 박제 캡처 → Storage 저장
│   │   └── feedbackService.js  # Gemini 3.8 Flash AI 피드백 생성
│   ├── vision/
│   │   ├── mediapipeDetector.js  # ← 6주차 등록: PostureAnalyzer 클래스
│   │   └── canvasCapture.js      # Canvas 자동 캡처 컨트롤러
│   └── index.js                # 전체 모듈 통합 export
├── docs/
│   ├── TEAM_INTEGRATION_GUIDE.md  # 팀원 연동 인터페이스 명세
│   ├── WEEK_5_REPORT.md
│   └── WEEK_6_REPORT.md           # ← 이 문서
├── demo/
├── test/
├── .env.example
└── package.json
```

---

## 4. 주차별 개발 이력 요약

| 주차 | 주요 작업 | 담당 |
|------|-----------|------|
| 3주차 | MediaPipe Pose 랜드마크 좌표 추출 로직 | 김재호 |
| 4주차 | 거북목 판별 임계치 알고리즘 (`PostureAnalyzer`) | 김재호 |
| 5주차 | Firebase 백엔드, Gemini AI 피드백, Canvas 캡처 | 김재호 |
| 6주차 | Vision 모듈 버전 관리 등록, 최종 커밋 정리 | 김재호 |

---

## 5. 검증 및 테스트 결과

- `node --check src/vision/mediapipeDetector.js`: 문법 검사 통과 (0 error)
- `PostureAnalyzer` 클래스 단위 로직 검토 완료 (임계치, 점수 산출, drawSkeleton)
- Git 버전 관리 6주차 최종 커밋 완료
