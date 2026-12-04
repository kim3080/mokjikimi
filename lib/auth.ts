import {
  GoogleAuthProvider,
  getRedirectResult,
  signInWithCredential,
  signInWithRedirect,
  signOut,
  type User,
} from "firebase/auth";
import { getFirebaseAuth, isFirebaseConfigured } from "@/lib/firebase";

function errorCode(error: unknown) {
  return error && typeof error === "object" && "code" in error ? String(error.code) : "";
}

function googleProvider() {
  const provider = new GoogleAuthProvider();
  provider.addScope("profile");
  provider.addScope("email");
  provider.setCustomParameters({ prompt: "select_account" });
  return provider;
}

async function signInWithExistingCredential(error: unknown) {
  const existing = GoogleAuthProvider.credentialFromError(error as never);
  if (!existing) throw error;
  const signedIn = await signInWithCredential(getFirebaseAuth(), existing);
  return signedIn.user;
}

/**
 * Google 계정 연동은 현재 탭에서만 진행합니다. 새 창은 열지 않습니다.
 * 계정 선택 뒤 이 탭이 목지키미로 돌아옵니다.
 */
export function signInWithGoogle(): Promise<{ user: User; isNewUser?: boolean; isLinked?: boolean }> {
  if (!isFirebaseConfigured()) {
    return Promise.reject(new Error("Firebase 설정값이 없습니다. .env.local 설정을 확인하세요."));
  }

  const auth = getFirebaseAuth();
  const provider = googleProvider();
  // 이미 있는 Google 계정은 익명 계정에 붙이면 실패하고 연동 버튼이 남습니다.
  const pending = signInWithRedirect(auth, provider);

  return pending.then(() => new Promise(() => {
    // 이 탭이 Google로 이동하므로 결과는 돌아온 뒤 completeGoogleRedirect에서 받습니다.
  }));
}

/** 같은 탭으로 돌아온 계정 연동 결과를 한 번만 회수합니다. */
export async function completeGoogleRedirect(): Promise<User | null> {
  if (typeof window === "undefined") return null;
  try {
    const result = await getRedirectResult(getFirebaseAuth());
    return result?.user ?? null;
  } catch (error) {
    if (errorCode(error) !== "auth/credential-already-in-use") return null;
    return signInWithExistingCredential(error);
  }
}

export async function logoutUser(): Promise<void> {
  if (!isFirebaseConfigured()) return;
  await signOut(getFirebaseAuth());
}
