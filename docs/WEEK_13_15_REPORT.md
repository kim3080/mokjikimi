# 📋 13~15주차 최종 개발 및 발표·제출 검증 보고서

- **교과목 / 프로젝트**: 프로젝트 패키징 (졸업작품)
- **과제명**: 목지키미 (웹 기반 온디바이스 AI 자세 모니터링 & 소셜 뽀모도로 스터디룸)
- **팀명**: 힘들조
- **작성자**: 힘들조 (김재호, 박진규, 안정민)
- **대상 기간**: 13~15주차 (2026년 11월 하순 ~ 12월 5일)

---

## 1. 13주차: 실측 자세 통계 & 20-20-20 눈·목 휴식 가이드 (`977d168`, `552a87b`)

- **실측 세션 기록 및 통계 연동 (`lib/statsService.ts`, `lib/userService.ts`)**
  - 실제 측정된 자세 세션(`score`, `durationSeconds`, `warningCount`, `avgNeckAngle`)을 Firestore에 저장하고, `PostureStatsModal` 차트가 실측 데이터를 기반으로 렌더링되도록 개선했습니다.
- **20-20-20 눈 & 목 휴식 타이머 (`components/EyeRestPanel.tsx`)**
  - 20분 집중 타이머(`RING = 377` 원형 SVG 프로그레스) 및 완료 안내 메시지 구현.
  - 1단계 턱 뒤로 당기기(5초 유지) / 2단계 견갑골 날개뼈 모으기(7초 유지) 스트레칭 타이머 제공.
- **UI 레이아웃 정리 (`552a87b`)**
  - 헤더 및 AI 코치 라벨이 1줄로 유지되도록 스타일을 정비했습니다.

---

## 2. 14~15주차: 인증·Firestore 보안 규칙 고도화 및 최종 안정화 (`163f9aa`, `581cf3f`)

- **Firestore 보안 규칙 강화 (`firestore.rules`)**
  - `rooms/{roomId}` 및 `members/{uid}`, `postureSessions`, `dailyStats` 경로에 대해 인증(`signedIn()`), 방 멤버/방장 권한, 허용 필드(`hasOnly`), 숫자 범위, 문자열 길이, 문서 크기(`request.resource.size()`) 및 `snapshotUrl` 차단 검증을 적용했습니다.
- **인증 및 프록시 설정 안정화 (`lib/auth.ts`, `lib/firebase.ts`, `hooks/useAuth.ts`, `next.config.ts`)**
  - `next.config.ts`에서 `/__/auth/:path*` 및 `/__/firebase/:path*` 리라이트를 설정해 Firebase 인증 흐름을 안정화했습니다.
  - 중복 클릭 방지 및 리다이렉트/팝업 인증 처리를 보완했습니다.
- **다자간 화상·채팅·얼굴 필터·대시보드 통합 (`mokjikimi (3).zip` 기준 기능 반영)**
  - WebRTC Mesh 화상·음성(`useMeshVideo.ts`, `VideoTile.tsx`, `RemoteAudio.tsx`, `/api/turn`), 실시간 채팅(`ChatPanel.tsx`), 얼굴 필터(`FilterDock.tsx`), 전용 대시보드(`app/dashboard/page.tsx`), 방 자동 정리(`/api/cron/cleanup-rooms`, `/api/rooms/[code]/leave`) 구성을 정리했습니다.
- **최종 빌드·린트 오류 수정**
  - `app/room/[roomId]/page.tsx`: `mockTeamMembers`에 `satisfies ParticipantView[]`를 적용해 `.filter(...)` 이후에도 `ParticipantStatus` 타입이 유지되도록 수정 (`TS2322` 해결).
  - `hooks/useAuth.ts`: 재할당되지 않는 `globalError` 선언을 `const`로 수정 (`prefer-const` 해결).

---

## 3. 최종 검증 결과 (15주차)

1. **ESLint 검사 (`npm run lint`)**: **0 error, 0 warning 통과**
2. **프로덕션 빌드 (`npm run build`)**: **Next.js 16.3.5 (Turbopack) TypeScript 검사 및 정적/동적 라우트 빌드 통과**
   - `/`, `/_not-found`, `/api/ai/coach`, `/api/firebase-config`, `/icon.svg`, `/room/[roomId]`
3. **프로덕션 서버 구동 확인 (`next start --port 3847 --hostname 127.0.0.1`)**:
   - `GET /` → `HTTP 200`
   - `GET /api/firebase-config` → `HTTP 200`
