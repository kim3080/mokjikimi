// C:\Users\User\Dev\mokjikimi\src\services\feedbackService.js
import { GoogleGenAI } from '@google/genai';

// 환경 변수에서 GEMINI_API_KEY 로드
const getApiKey = () => {
  if (typeof process !== 'undefined' && process.env) {
    return process.env.GEMINI_API_KEY;
  }
  return undefined;
};

// 오프라인이거나 API 오류 시 안전하게 사용할 백업 프리셋 풀
const FALLBACK_MESSAGES = {
  savage: [
    '모니터 속으로 빨려 들어간다고 픽셀이 일 대신 안 해주니까, 정형외과 VIP 예약 취소하고 당장 턱 집어넣으시죠.',
    '지금 목 각도면 거북이가 형님이라고 부르겠습니다. 허리 펴세요!',
    '화면과의 거리 10cm 돌파 직전입니다. 거북목 탈출이 시급합니다.',
    '모니터에 뽀뽀할 기세네요. 의자 등받이에 등 딱 붙이세요!'
  ],
  healer: [
    '오늘도 너무 고생 많으셨어요. 우리 잠시 턱을 가볍게 당기고 숨 한 번 크게 쉬어볼까요?',
    '열정적으로 몰입하는 것도 멋지지만, 당신의 소중한 목 건강을 위해 기지개 한번 켜주세요 ✨',
    '어깨에 들어간 긴장을 살짝 풀고, 창밖 먼 곳을 10초만 바라봐 주세요. 힘내세요!',
    '바른 자세가 집중력을 더 올려준대요! 턱을 살짝만 뒤로 당겨볼까요? 천천히 쉬어가도 괜찮아요.'
  ]
};

/**
 * 자세 상태 및 페르소나에 기반한 맞춤형 AI 피드백 문구 생성
 * 
 * @param {Object} params
 * @param {'savage'|'healer'} [params.persona='savage'] - 'savage'(팩폭 모드) 또는 'healer'(힐러 모드)
 * @param {number} [params.neckAngle] - 측정된 목 기울기 각도 (도 단위)
 * @param {number} [params.durationSeconds] - 나쁜 자세 유지 시간 (초)
 * @param {string} [params.status='거북목 감지'] - 감지 상태명
 * @returns {Promise<{ message: string, persona: string, source: 'ai'|'fallback' }>}
 */
export const generatePostureFeedback = async ({
  persona = 'savage',
  neckAngle,
  durationSeconds,
  status = '거북목 감지'
} = {}) => {
  const apiKey = getApiKey();

  // 1. API 키가 없거나 사용 불가능할 경우 즉시 프리셋에서 랜덤 반환 (무장애 안전 보장)
  if (!apiKey) {
    const list = FALLBACK_MESSAGES[persona] || FALLBACK_MESSAGES.savage;
    const randomMsg = list[Math.floor(Math.random() * list.length)];
    return { message: randomMsg, persona, source: 'fallback' };
  }

  try {
    const ai = new GoogleGenAI({ apiKey });

    // 페르소나별 시스템 프롬프트 정의
    const systemInstruction = persona === 'savage'
      ? `너는 거북목 교정 웹 서비스 '목지키미'의 직설적인 AI 코치다. 
사용자가 모니터 앞으로 목을 빼거나 구부정한 자세를 취하고 있다.
따끔하고 유쾌하며 뼈를 때리는 '팩트 폭격' 잔소리를 딱 1~2문장의 짧고 강렬한 한국어로 작성해라.
비속어는 쓰지 말고, 위트와 경각심을 주는 톤을 유지해라.`
      : `너는 거북목 교정 웹 서비스 '목지키미'의 다정하고 따뜻한 AI 힐러다.
사용자가 오랜 시간 집중하느라 자세가 무너진 상태다.
피로를 위로하고 부드럽게 턱을 당기거나 스트레칭을 하도록 격려하는 따뜻한 메시지를 딱 1~2문장의 짧은 한국어로 작성해라.`;

    const userPrompt = `[자세 데이터]
- 감지 상태: ${status}
- 목 기울기 각도: ${neckAngle ? neckAngle + '도' : '심각한 거북목 기울기'}
- 지속 시간: ${durationSeconds ? durationSeconds + '초 동안 무너짐' : '지속 감지됨'}

위 상황에 맞는 피드백 한 줄을 작성해줘. 따옴표나 군더더기 없이 메시지만 출력해.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: userPrompt,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.8,
        maxOutputTokens: 500
      }
    });

    const generatedText = response.text ? response.text.trim().replace(/^["']|["']$/g, '') : '';

    if (generatedText) {
      return { message: generatedText, persona, source: 'ai' };
    }
    throw new Error('응답 텍스트가 비어 있습니다.');
  } catch (error) {
    console.warn('Gemini API 호출 실패 (프리셋 폴백 적용):', error.message);
    const list = FALLBACK_MESSAGES[persona] || FALLBACK_MESSAGES.savage;
    const randomMsg = list[Math.floor(Math.random() * list.length)];
    return { message: randomMsg, persona, source: 'fallback' };
  }
};
