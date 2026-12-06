# 📝 14주차 팀 회의록 (힘들조)

- **팀명**: 힘들조
- **작성일**: 26/12/04 ~ 26/12/06 (14주차)
- **프로젝트명**: 목지키미 (Mokjikimi)
- **참여 팀원**: 김재호 · 박진규 · 안정민

---

## 1. 팀원별 담당 업무

- **김재호 (Team Lead / Full-Stack)**:
  - `firestore.rules` 스키마·권한·`snapshotUrl` 차단 검증 규칙 강화 및 `firebase.json` 설정
  - `next.config.ts` Firebase Auth 리라이트(`/__/auth/*`) 및 `useAuth.ts` 중복 팝업 방지·하이드레이션 가드 안정화
  - `app/room/[roomId]/page.tsx` 프로덕션 빌드 타입 오류(`TS2322`) 및 `npm run lint` 오류 수정, `localhost:3847` 승인 도메인 바인딩 수정
- **박진규 (Frontend)**:
  - `EyeRestPanel`, `PostureStatsModal`, `TimerPanel` 최종 UI/UX 인터랙션 검수
  - 발표 슬라이드(`docs/presentation.html`, `Mokjikimi_발표자료.pdf`) 레이아웃 검수
- **안정민 (AI Vision)**:
  - `PostureCamera` 영점 조절 및 거북목 감지 정확도·오프라인 Web Audio 경고음 최종 리허설 검수
  - 12/8 발표 시연 동선 및 웹캠 환경 점검

---

## 2. ▽ 오늘 한 것 (14주차)

- `163f9aa` 커밋 기준 인증·Firestore 규칙·눈 휴식·자세 통계 통합 개선 완료
- `npm run lint` (0 error, 0 warning) 및 `npm run build` (TypeScript/Turbopack) 통과 확인
- Firebase Auth 승인 도메인 오류 해결을 위해 서버 바인딩을 `127.0.0.1:3847`에서 `localhost:3847`로 전환
- 12/8 발표용 PDF(`Mokjikimi_발표자료.pdf`), 15쪽 포트폴리오 PDF(`김재호_FE_목지키미_포트폴리오.pdf`), 구어체 발표 대본(`PRESENTATION_SCRIPT.md`) 완성

---

## 3. ▽ 다음에 해야 할 것 (15주차 · 12/8 최종 발표)

- 팀원 3명(김재호·박진규·안정민) 최종 시연 영상 녹화 및 Google Drive 업로드
- 12월 8일(화) 1번째 순서 최종 발표 및 질의응답
