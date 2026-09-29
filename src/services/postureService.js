// C:\Users\User\Dev\mokjikimi\src\services\postureService.js
import { 
  collection, 
  doc, 
  addDoc, 
  setDoc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  limit, 
  serverTimestamp 
} from 'firebase/firestore';
import { db } from '../firebase/config.js';

/**
 * 자세 모니터링 세션 결과 저장
 * AI Vision(안정민)의 측정 세션이 끝나거나 주기적으로 결과를 저장할 때 호출합니다.
 * 
 * @param {string} userId - 사용자 UID
 * @param {Object} sessionData
 * @param {number} sessionData.score - 자세 점수 (0 ~ 100)
 * @param {number} sessionData.durationSeconds - 모니터링 지속 시간 (초 단위)
 * @param {number} sessionData.warningCount - 거북목/나쁜 자세 경고 횟수
 * @param {number} [sessionData.avgNeckAngle] - 평균 목 각도 (선택)
 * @param {string} [sessionData.notes] - 비고
 */
export const savePostureSession = async (userId, sessionData) => {
  try {
    if (!userId) throw new Error('사용자 ID가 필요합니다.');

    const now = new Date();
    const dateKey = now.toISOString().split('T')[0]; // YYYY-MM-DD

    // 1. 개별 세션 로그 저장 (users/{userId}/posture_sessions)
    const sessionsCol = collection(db, 'users', userId, 'posture_sessions');
    const newSessionDoc = await addDoc(sessionsCol, {
      score: Math.round(sessionData.score || 0),
      durationSeconds: sessionData.durationSeconds || 0,
      warningCount: sessionData.warningCount || 0,
      avgNeckAngle: sessionData.avgNeckAngle || null,
      date: dateKey,
      createdAt: serverTimestamp()
    });

    // 2. 일별 통계 집계 문서 갱신 (users/{userId}/daily_stats/{dateKey})
    // Recharts 차트 조회를 위해 O(1) 수준으로 빠르게 가져올 수 있도록 사전 집계
    const dailyRef = doc(db, 'users', userId, 'daily_stats', dateKey);
    const dailySnap = await getDoc(dailyRef);

    if (dailySnap.exists()) {
      const prev = dailySnap.data();
      const updatedTotalSeconds = (prev.totalSeconds || 0) + (sessionData.durationSeconds || 0);
      const updatedTotalWarnings = (prev.totalWarnings || 0) + (sessionData.warningCount || 0);
      const updatedSessionsCount = (prev.sessionsCount || 0) + 1;
      // 가중 평균 점수 계산
      const updatedAvgScore = Math.round(
        ((prev.avgScore * prev.sessionsCount) + (sessionData.score || 0)) / updatedSessionsCount
      );

      await setDoc(dailyRef, {
        date: dateKey,
        avgScore: updatedAvgScore,
        totalSeconds: updatedTotalSeconds,
        totalMinutes: Math.round(updatedTotalSeconds / 60),
        totalWarnings: updatedTotalWarnings,
        sessionsCount: updatedSessionsCount,
        updatedAt: serverTimestamp()
      }, { merge: true });
    } else {
      await setDoc(dailyRef, {
        date: dateKey,
        avgScore: Math.round(sessionData.score || 0),
        totalSeconds: sessionData.durationSeconds || 0,
        totalMinutes: Math.round((sessionData.durationSeconds || 0) / 60),
        totalWarnings: sessionData.warningCount || 0,
        sessionsCount: 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    }

    return { success: true, sessionId: newSessionDoc.id };
  } catch (error) {
    console.error('자세 세션 데이터 저장 실패:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Recharts 대시보드 차트용 일별 통계 데이터 조회
 * 프론트엔드(박진규) 팀원이 <ResponsiveContainer> <LineChart data={...}> 에 그대로 연결할 수 있는 포맷으로 반환합니다.
 * 
 * @param {string} userId - 사용자 UID
 * @param {number} [days=7] - 조회할 일수 (기본 7일)
 * @returns {Promise<Array<{ date: string, displayDate: string, score: number, minutes: number, warnings: number }>>}
 */
export const getDailyStatsForChart = async (userId, days = 7) => {
  try {
    if (!userId) return [];

    const statsCol = collection(db, 'users', userId, 'daily_stats');
    const q = query(
      statsCol, 
      orderBy('date', 'desc'), 
      limit(days)
    );

    const snapshot = await getDocs(q);
    const list = [];

    snapshot.forEach(docSnap => {
      const data = docSnap.data();
      // YYYY-MM-DD -> MM/DD 형태로 포맷팅
      const [year, month, day] = data.date.split('-');
      list.push({
        date: data.date,
        displayDate: `${month}/${day}`,
        score: data.avgScore || 0,
        minutes: data.totalMinutes || 0,
        warnings: data.totalWarnings || 0,
        sessions: data.sessionsCount || 0
      });
    });

    // 차트에서는 오래된 날짜부터 오른쪽으로 가도록 오름차순 정렬
    return list.reverse();
  } catch (error) {
    console.error('차트용 통계 데이터 조회 실패:', error);
    return [];
  }
};

/**
 * 오늘 하루의 누적 자세 요약 조회 (상단 대시보드 헤더/요약 카드용)
 * 
 * @param {string} userId
 * @returns {Promise<{ todayScore: number, todayMinutes: number, todayWarnings: number }>}
 */
export const getTodaySummary = async (userId) => {
  try {
    if (!userId) return { todayScore: 0, todayMinutes: 0, todayWarnings: 0 };

    const todayStr = new Date().toISOString().split('T')[0];
    const dailyRef = doc(db, 'users', userId, 'daily_stats', todayStr);
    const snap = await getDoc(dailyRef);

    if (snap.exists()) {
      const data = snap.data();
      return {
        todayScore: data.avgScore || 0,
        todayMinutes: data.totalMinutes || 0,
        todayWarnings: data.totalWarnings || 0
      };
    }

    return { todayScore: 100, todayMinutes: 0, todayWarnings: 0 }; // 당일 기록이 없으면 기본 100점
  } catch (error) {
    console.error('당일 요약 조회 실패:', error);
    return { todayScore: 0, todayMinutes: 0, todayWarnings: 0 };
  }
};
