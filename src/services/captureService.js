// C:\Users\User\Dev\mokjikimi\src\services\captureService.js
import { 
  collection, 
  doc, 
  addDoc, 
  deleteDoc, 
  getDocs, 
  query, 
  orderBy, 
  limit, 
  serverTimestamp 
} from 'firebase/firestore';
import { 
  ref, 
  uploadBytes, 
  uploadString, 
  getDownloadURL, 
  deleteObject 
} from 'firebase/storage';
import { db, storage } from '../firebase/config.js';

/**
 * 나쁜 자세 박제 캡처 이미지 업로드 및 로그 저장
 * AI Vision(안정민)의 Canvas 캡처 로직에서 생성된 이미지(Base64 DataURL 또는 Blob)를 받아 
 * Firebase Storage에 업로드하고 Firestore에 캡처 로그를 등록합니다.
 * 
 * @param {string} userId - 사용자 UID
 * @param {Object} captureData
 * @param {Blob|string} captureData.image - Canvas에서 추출한 Blob 또는 'data:image/jpeg;base64,...' 문자열
 * @param {string} [captureData.status='거북목 감지'] - 감지 상태 ('거북목 감지', '어깨 비대칭', '화면 초밀착')
 * @param {number} [captureData.neckAngle] - 감지 당시 목 각도
 * @param {string} [captureData.alertMessage] - 당시 표시된 경고 문구 (예: '턱을 뒤로 당겨주세요!')
 * @returns {Promise<{ success: boolean, logId?: string, imageUrl?: string, error?: string }>}
 */
export const saveCaptureImageAndLog = async (userId, captureData) => {
  try {
    if (!userId) throw new Error('사용자 ID가 필요합니다.');
    if (!captureData.image) throw new Error('업로드할 캡처 이미지가 없습니다.');

    const timestamp = Date.now();
    const dateKey = new Date().toISOString().split('T')[0];
    const storageFilePath = `users/${userId}/captures/${dateKey}_${timestamp}.jpg`;
    const storageRef = ref(storage, storageFilePath);

    // 1. Storage 업로드 (DataURL 문자열인지 Blob인지 구분하여 처리)
    let uploadSnapshot;
    if (typeof captureData.image === 'string' && captureData.image.startsWith('data:')) {
      uploadSnapshot = await uploadString(storageRef, captureData.image, 'data_url');
    } else {
      uploadSnapshot = await uploadBytes(storageRef, captureData.image, {
        contentType: 'image/jpeg'
      });
    }

    // 2. 업로드된 이미지 다운로드 URL 획득
    const downloadUrl = await getDownloadURL(uploadSnapshot.ref);

    // 3. Firestore `captured_logs`에 메타데이터 저장
    const logsCol = collection(db, 'users', userId, 'captured_logs');
    const newLogDoc = await addDoc(logsCol, {
      imageUrl: downloadUrl,
      storagePath: storageFilePath,
      status: captureData.status || '거북목 감지',
      neckAngle: captureData.neckAngle || null,
      alertMessage: captureData.alertMessage || '자세가 무너졌습니다!',
      date: dateKey,
      capturedAt: serverTimestamp()
    });

    return {
      success: true,
      logId: newLogDoc.id,
      imageUrl: downloadUrl
    };
  } catch (error) {
    console.error('캡처 박제 저장 실패:', error);
    return { success: false, error: error.message };
  }
};

/**
 * 사용자별 박제 캡처 내역 최신순 조회
 * 박진규(Frontend) 님이 갤러리나 로그 목록 뷰에 바인딩할 때 사용합니다.
 * 
 * @param {string} userId - 사용자 UID
 * @param {number} [limitCount=20] - 가져올 최대 건수
 * @returns {Promise<Array<{ id: string, imageUrl: string, status: string, alertMessage: string, capturedAt: any }>>}
 */
export const getCaptureLogs = async (userId, limitCount = 20) => {
  try {
    if (!userId) return [];

    const logsCol = collection(db, 'users', userId, 'captured_logs');
    const q = query(
      logsCol, 
      orderBy('capturedAt', 'desc'), 
      limit(limitCount)
    );

    const snapshot = await getDocs(q);
    const logs = [];

    snapshot.forEach(docSnap => {
      logs.push({
        id: docSnap.id,
        ...docSnap.data()
      });
    });

    return logs;
  } catch (error) {
    console.error('캡처 내역 조회 실패:', error);
    return [];
  }
};

/**
 * 캡처 기록 삭제 (Firestore 문서 및 Storage 이미지 파일 동시 삭제)
 * 
 * @param {string} userId 
 * @param {string} logId 
 * @param {string} storagePath 
 */
export const deleteCaptureLog = async (userId, logId, storagePath) => {
  try {
    // 1. Firestore 문서 삭제
    const logDocRef = doc(db, 'users', userId, 'captured_logs', logId);
    await deleteDoc(logDocRef);

    // 2. Storage 원본 이미지 삭제
    if (storagePath) {
      const storageFileRef = ref(storage, storagePath);
      await deleteObject(storageFileRef).catch(err => {
        console.warn('Storage 파일 삭제 중 경고 (이미 삭제되었을 수 있음):', err.message);
      });
    }

    return { success: true };
  } catch (error) {
    console.error('캡처 기록 삭제 실패:', error);
    return { success: false, error: error.message };
  }
};
