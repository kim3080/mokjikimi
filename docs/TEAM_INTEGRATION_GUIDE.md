# 🛡️ 목지키미 (Mokjikimi) 팀원 연동 인터페이스 명세서

> **작성자**: 김재호 (Backend & Database)  
> **버전**: v1.0.0 (5주차 릴리즈)  
> **대상**: 프론트엔드 담당(박진규), AI Vision 담당(안정민)

---

## 📌 개요
Firebase v10+ 모듈러 SDK를 기반으로 구축된 목지키미 백엔드 서비스 연동 가이드입니다.  
복잡한 서버 구축 없이 프론트엔드(React) 및 브라우저 비전 로직에서 직접 import하여 즉시 사용하실 수 있습니다.

```javascript
// 한 줄로 필요한 모든 서비스 임포트 가능
import { 
  loginWithGoogle, 
  logout, 
  subscribeToAuthState, 
  savePostureSession, 
  getDailyStatsForChart, 
  getTodaySummary, 
  saveCaptureImageAndLog, 
  getCaptureLogs 
} from '../services'; // 또는 src/index.js
```

---

## 1. 🔑 인증 (Auth) - 박진규(Frontend) 연동용

### (1) 구글 소셜 로그인
```javascript
import { loginWithGoogle } from './services/authService';

const handleGoogleLogin = async () => {
  const result = await loginWithGoogle();
  if (result.success) {
    console.log('로그인 성공 유저:', result.user.displayName);
  } else {
    alert('로그인에 실패했습니다: ' + result.error);
  }
};
```

### (2) 로그인 상태 실시간 감지 (React Hook)
```javascript
import { useEffect, useState } from 'react';
import { subscribeToAuthState, logout } from './services/authService';

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    // 마운트 시 구독, 언마운트 시 자동 해제
    const unsubscribe = subscribeToAuthState((currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  return (
    <div>
      {user ? (
        <button onClick={logout}>로그아웃 ({user.displayName}님)</button>
      ) : (
        <button onClick={loginWithGoogle}>구글로 시작하기</button>
      )}
    </div>
  );
}
```

---

## 2. 📊 자세 점수 및 통계 (Firestore) - 박진규(Recharts) & 안정민(AI Vision)

### (1) 세션 완료 시 자세 점수 저장 (안정민 -> 김재호)
웹캠 모니터링이 종료되거나 20분 타이머 완료 시 세션 결과를 저장합니다.

```javascript
import { savePostureSession } from './services/postureService';

// 예: 모니터링 종료 시 호출
await savePostureSession(user.uid, {
  score: 82,              // 종합 자세 점수 (0 ~ 100)
  durationSeconds: 1200,  // 모니터링 시간 (20분 = 1200초)
  warningCount: 4,        // 거북목 경고 울린 횟수
  avgNeckAngle: 18.5      // (선택) 평균 목 기울기 각도
});
```

### (2) Recharts 차트용 일별 데이터 조회 (박진규 연동)
Recharts의 `<LineChart>` 또는 `<BarChart>`에 그대로 주입할 수 있는 정제된 배열을 반환합니다.

```javascript
import React, { useEffect, useState } from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { getDailyStatsForChart } from './services/postureService';

export function PostureScoreChart({ userId }) {
  const [data, setData] = useState([]);

  useEffect(() => {
    getDailyStatsForChart(userId, 7).then(stats => {
      // stats 포맷 예시:
      // [
      //   { date: '2026-09-23', displayDate: '09/23', score: 88, minutes: 60, warnings: 2 },
      //   { date: '2026-09-24', displayDate: '09/24', score: 75, minutes: 90, warnings: 7 },
      //   ...
      // ]
      setData(stats);
    });
  }, [userId]);

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="displayDate" />
        <YAxis domain={[0, 100]} />
        <Tooltip />
        <Line type="monotone" dataKey="score" stroke="#4F46E5" name="자세 점수" strokeWidth={3} />
        <Line type="monotone" dataKey="warnings" stroke="#EF4444" name="경고 횟수" />
      </LineChart>
    </ResponsiveContainer>
  );
}
```

---

## 3. 📸 자세 박제 캡처 (Storage & Firestore) - 안정민(Canvas) & 박진규(UI)

### (1) 나쁜 자세 감지 시 박제 캡처 저장 (안정민 연동)
Canvas API로 캡처한 화면(DataURL 또는 Blob)을 넘겨주면 Firebase Storage에 자동 저장 및 다운로드 URL을 생성합니다.

```javascript
import { saveCaptureImageAndLog } from './services/captureService';

// MediaPipe 감지 루프 중:
// 일정 시간(예: 10초 이상) 거북목 유지 시 canvas 캡처 실행
const captureCanvas = document.getElementById('webcam-canvas');
const imageDataUrl = captureCanvas.toDataURL('image/jpeg', 0.8);

const result = await saveCaptureImageAndLog(user.uid, {
  image: imageDataUrl,                   // Canvas toDataURL 또는 Blob
  status: '거북목 심각',                  // 감지 상태
  neckAngle: 25.4,                       // 당시 측정 각도
  alertMessage: '턱을 당기고 허리를 펴세요!' // 표시된 경고 메시지
});

if (result.success) {
  console.log('박제 완료! 저장된 이미지 URL:', result.imageUrl);
}
```

### (2) 박제 기록 목록 조회 (박진규 갤러리/피드 UI 연동)
```javascript
import { getCaptureLogs } from './services/captureService';

const logs = await getCaptureLogs(user.uid, 10);
// logs 구조:
// [
//   {
//     id: 'doc_id',
//     imageUrl: 'https://firebasestorage.googleapis.com/...',
//     status: '거북목 심각',
//     neckAngle: 25.4,
//     alertMessage: '턱을 당기고 허리를 펴세요!',
//     date: '2026-09-29',
//     capturedAt: Timestamp
//   }
// ]
```

## 4. 🤖 AI 맞춤형 피드백 생성 (Gemini 3.8 Flash) - 박진규 & 안정민 공통

자세가 무너지거나 일정 시간 거북목이 지속되었을 때, 사용자의 선택 페르소나(`savage`: 팩폭, `healer`: 힐러)에 따라 실시간 피드백 멘트를 생성합니다.

```javascript
import { generatePostureFeedback } from './services/feedbackService';

// 나쁜 자세 감지 시 호출:
const feedback = await generatePostureFeedback({
  persona: 'savage',         // 'savage'(팩폭 잔소리) 또는 'healer'(다정한 힐러)
  neckAngle: 28.5,           // 목 각도
  durationSeconds: 20,       // 유지 시간 (초)
  status: '거북목 심각'       // 상태
});

console.log(feedback.message);
// 팩폭 출력 예시: "모니터랑 키스하러 들어가는 중인가요? 거북이도 동족인 줄 알고 반가워할 각도니까 당장 턱 뒤로 당기세요."
// 힐러 출력 예시: "오늘도 너무 고생 많으셨어요. 우리 잠시 턱을 가볍게 당기고 숨 한 번 크게 쉬어볼까요?"
```

> **안전 보장**: API 키가 없거나 네트워크 통신 지연 시 자동으로 내장된 프리셋 멘트 풀(Fallback)이 작동하므로 앱이 멈추거나 튕기지 않습니다.

---

## 5. ⚙️ 환경 변수 세팅 (.env)
프로젝트 루트에 `.env` 파일을 만들고 팀 공용 설정값을 넣어주시면 됩니다.

```env
# Google AI Gemini API (사용자 개인 구독 키 연동 완료)
GEMINI_API_KEY=AIzaSy...

# Firebase 콘솔 키
FIREBASE_API_KEY=AIzaSy...
FIREBASE_AUTH_DOMAIN=mokjikimi-project.firebaseapp.com
FIREBASE_PROJECT_ID=mokjikimi-project
FIREBASE_STORAGE_BUCKET=mokjikimi-project.appspot.com
FIREBASE_MESSAGING_SENDER_ID=123456789012
FIREBASE_APP_ID=1:123456789012:web:abcdef123456
```
