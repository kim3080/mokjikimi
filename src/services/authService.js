// C:\Users\User\Dev\mokjikimi\src\services\authService.js
import { 
  signInWithPopup, 
  signInAnonymously, 
  signOut, 
  onAuthStateChanged 
} from 'firebase/auth';
import { 
  doc, 
  getDoc, 
  setDoc, 
  serverTimestamp, 
  updateDoc 
} from 'firebase/firestore';
import { auth, googleProvider, db } from '../firebase/config.js';

/**
 * 구글 소셜 로그인
 * 로그인 성공 시 Firestore의 users 컬렉션에 사용자 프로필을 자동 동기화합니다.
 */
export const loginWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;

    // Firestore에 사용자 정보 동기화 (기존 데이터 보존하며 최근 로그인 시각 업데이트)
    const userRef = doc(db, 'users', user.uid);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName || '사용자',
        photoURL: user.photoURL || '',
        createdAt: serverTimestamp(),
        lastLoginAt: serverTimestamp(),
        preferences: {
          timerMinutes: 20, // 20-20-20 타이머 기본값
          soundEnabled: true,
          vibrationEnabled: true
        }
      });
    } else {
      await updateDoc(userRef, {
        lastLoginAt: serverTimestamp()
      });
    }

    return { success: true, user };
  } catch (error) {
    console.error('Google 로그인 실패:', error);
    return { success: false, error: error.message };
  }
};

/**
 * 게스트(익명) 로그인
 * 로그인 없이 바로 서비스를 체험할 수 있도록 지원
 */
export const loginAsGuest = async () => {
  try {
    const result = await signInAnonymously(auth);
    const user = result.user;

    const userRef = doc(db, 'users', user.uid);
    await setDoc(userRef, {
      uid: user.uid,
      isAnonymous: true,
      displayName: '체험 게스트',
      createdAt: serverTimestamp(),
      lastLoginAt: serverTimestamp(),
      preferences: {
        timerMinutes: 20,
        soundEnabled: true
      }
    }, { merge: true });

    return { success: true, user };
  } catch (error) {
    console.error('게스트 로그인 실패:', error);
    return { success: false, error: error.message };
  }
};

/**
 * 로그아웃
 */
export const logout = async () => {
  try {
    await signOut(auth);
    return { success: true };
  } catch (error) {
    console.error('로그아웃 실패:', error);
    return { success: false, error: error.message };
  }
};

/**
 * 로그인 상태 변화 구독 (React useEffect 등에서 사용)
 * @param {Function} callback (user) => void
 * @returns {Function} unsubscribe 함수
 */
export const subscribeToAuthState = (callback) => {
  return onAuthStateChanged(auth, async (user) => {
    if (user) {
      // 추가 프로필 정보 로드
      const userRef = doc(db, 'users', user.uid);
      const userSnap = await getDoc(userRef);
      const profileData = userSnap.exists() ? userSnap.data() : null;
      callback({ ...user, profile: profileData });
    } else {
      callback(null);
    }
  });
};

/**
 * 사용자 설정 업데이트
 * @param {string} userId 
 * @param {Object} preferences { timerMinutes, soundEnabled, ... }
 */
export const updateUserSettings = async (userId, preferences) => {
  try {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      preferences: preferences,
      updatedAt: serverTimestamp()
    });
    return { success: true };
  } catch (error) {
    console.error('설정 저장 실패:', error);
    return { success: false, error: error.message };
  }
};
