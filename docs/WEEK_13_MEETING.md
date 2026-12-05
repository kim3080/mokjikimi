# 📝 13주차 팀 회의록 (힘들조)

- **팀명**: 힘들조
- **작성일**: 26/11/24 (13주차)
- **프로젝트명**: 목지키미 (Mokjikimi)
- **작성자**: 안정민 / 김재호

---

## 1. 팀원별 담당 업무

- **김재호 (Team Lead / Full-Stack)**:
  - 실측 자세 세션 데이터(`statsService.ts`, `userService.ts`) Firestore 기록 및 차트 연동
  - Firebase Google 소셜 로그인 인증 흐름 및 팝업/리다이렉트 처리 개선
- **안정민 (AI Vision)**:
  - `PostureCamera` 실측 자세 판정 결과와 세션 통계 기록 연동 검증
  - 20-20-20 눈 & 목 휴식 가이드 스트레칭 단계(턱 당기기, 날개뼈 모으기) 검수
- **박진규 (Frontend)**:
  - `EyeRestPanel.tsx` 20분 원형 타이머 및 스트레칭 홀드 UI 구현
  - `Header` 및 AI 코칭 라벨 1줄 레이아웃(`552a87b`) 정리

---

## 2. ▽ 오늘 한 것 (13주차)

- 실측 자세 세션을 기반으로 주간 자세 통계 차트가 동작하도록 개선 (`977d168`)
- 20-20-20 눈·목 휴식 타이머 및 2단계 스트레칭 가이드(`components/EyeRestPanel.tsx`) 추가
- 헤더 및 코치 라벨 줄바꿈 이슈 수정으로 스터디룸 상단 UI 가독성 개선 (`552a87b`)
- Google 로그인 인증 창 동작 및 사용자 프로필 저장(`lib/userService.ts`) 연동

---

## 3. ▽ 다음에 해야 할 것 (14~15주차)

- `firestore.rules` 필드/크기/권한 검증 규칙 강화 및 `firebase.json` 배포 설정 정리
- `next.config.ts` Firebase Auth 프록시(`/__/auth/*`) 및 클라이언트 하이드레이션/인증 안정화
- 프로덕션 빌드(`npm run build`), ESLint(`npm run lint`), 시연 시나리오 최종 점검

---

## 4. 14~15주차 주요 일정

- 14주차: 인증·Firestore 규칙·통계/눈 휴식 기능 고도화 및 통합 테스트
- 15주차: 최종 발표 및 과제 제출용 패키징·리허설
