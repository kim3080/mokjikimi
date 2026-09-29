// C:\Users\User\Dev\mokjikimi\test\testFeedback.js
import 'dotenv/config';
import { generatePostureFeedback } from '../src/services/feedbackService.js';

console.log('====================================');
console.log('🤖 목지키미 AI 페르소나 피드백 테스트');
console.log('====================================\n');

async function run() {
  console.log('--- [1] 팩폭(Savage) 모드 테스트 ---');
  const res1 = await generatePostureFeedback({
    persona: 'savage',
    neckAngle: 28.5,
    durationSeconds: 25,
    status: '거북목 심각'
  });
  console.log(`[출력]: ${res1.message}`);
  console.log(`[출처]: ${res1.source} 모드\n`);

  console.log('--- [2] 힐러(Healer) 모드 테스트 ---');
  const res2 = await generatePostureFeedback({
    persona: 'healer',
    neckAngle: 22.0,
    durationSeconds: 30,
    status: '목 앞으로 쏠림'
  });
  console.log(`[출력]: ${res2.message}`);
  console.log(`[출처]: ${res2.source} 모드\n`);

  console.log('====================================');
  console.log('🎉 테스트 완료!');
  console.log('====================================');
}

run();
