// C:\Users\User\Dev\mokjikimi\test\testConnection.js
import 'dotenv/config';
import { db, storage, auth } from '../src/firebase/config.js';
import { collection, getDocs, limit, query } from 'firebase/firestore';
import { ref, listAll } from 'firebase/storage';

console.log('====================================');
console.log('🛡️ 목지키미 Firebase 연결 테스트 시작');
console.log('====================================');

async function testFirebase() {
  console.log('\n[1] 환경 변수 확인:');
  const apiKey = process.env.FIREBASE_API_KEY;
  const projectId = process.env.FIREBASE_PROJECT_ID;

  if (!apiKey || apiKey === 'YOUR_FIREBASE_API_KEY') {
    console.error('❌ .env 파일에 올바른 FIREBASE_API_KEY가 설정되지 않았습니다.');
    console.log('   .env 파일을 생성하고 Firebase 콘솔의 키 값을 입력해주세요.');
    return;
  }
  console.log(`✅ Project ID: ${projectId}`);
  console.log(`✅ API Key: ${apiKey.slice(0, 6)}... (정상 로드)`);

  console.log('\n[2] Firestore 연결 테스트:');
  try {
    const testQuery = query(collection(db, 'users'), limit(1));
    await getDocs(testQuery);
    console.log('✅ Firestore 연결 및 쿼리 성공!');
  } catch (err) {
    console.error('❌ Firestore 연결 실패:', err.message);
    console.log('   팁: Firebase 콘솔 -> Firestore Database 생성 여부 및 보안 규칙을 확인하세요.');
  }

  console.log('\n[3] Firebase Storage 연결 테스트:');
  try {
    const rootStorageRef = ref(storage);
    await listAll(rootStorageRef);
    console.log('✅ Firebase Storage 연결 성공!');
  } catch (err) {
    console.error('⚠️ Storage 연결 경고/실패:', err.message);
    console.log('   팁: Firebase 콘솔 -> Storage 생성 여부 및 보안 규칙을 확인하세요.');
  }

  console.log('\n====================================');
  console.log('🎉 테스트 완료!');
  console.log('====================================');
}

testFirebase();
