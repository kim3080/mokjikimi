import {
  GoogleAuthProvider,
  getRedirectResult,
  signInWithCredential,
  signInWithPopup,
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
 * Google 계정 연동을 팝업으로 진행합니다.
 * 팝업이 차단된 경우에만 현재 탭 리다이렉트로 폴백합니다.
 */
export async function signInWithGoogle(): Promise<{ user: User; isNewUser?: boolean; isLinked?: boolean }> {
  if (!isFirebaseConfigured()) {
    throw new Error("Firebase 설정값이 없습니다. .env.local 설정을 확인하세요.");
  }

  const auth = getFirebaseAuth();
  const provider = googleProvider();

  try {
    const result = await signInWithPopup(auth, provider);
    return { user: result.user, isLinked: false };
  } catch (error) {
    const code = errorCode(error);
    if (code === "auth/credential-already-in-use") {
      const user = await signInWithExistingCredential(error);
      return { user, isLinked: false };
    }
    if (code === "auth/popup-blocked") {
      await signInWithRedirect(auth, provider);
      return new Promise(() => {
        // 리다이렉트 후 completeGoogleRedirect에서 결과를 회수합니다.
      });
    }
    throw error;
  }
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
