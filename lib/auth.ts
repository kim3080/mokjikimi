import {
  GoogleAuthProvider,
  linkWithCredential,
  signInWithCredential,
  signOut,
  type User,
} from "firebase/auth";
import { getFirebaseAuth, isFirebaseConfigured } from "@/lib/firebase";

const AUTH_MESSAGE = "mokjikimi-google";

function authError(code: string, message: string) {
  const error = new Error(message) as Error & { code: string };
  error.code = code;
  return error;
}

async function signInWithGoogleCredential(idToken: string | null, accessToken: string | null): Promise<{ user: User; isLinked: boolean }> {
  if (!idToken) throw authError("auth/missing-credential", "Google 로그인 정보를 받지 못했습니다.");
  const credential = GoogleAuthProvider.credential(idToken, accessToken ?? undefined);
  const auth = getFirebaseAuth();
  const currentUser = auth.currentUser;

  if (currentUser?.isAnonymous) {
    try {
      const linked = await linkWithCredential(currentUser, credential);
      return { user: linked.user, isLinked: true };
    } catch (error: unknown) {
      const code = error && typeof error === "object" && "code" in error ? String(error.code) : "";
      if (code !== "auth/credential-already-in-use") throw error;
      const existing = GoogleAuthProvider.credentialFromError(error as never) ?? credential;
      const signedIn = await signInWithCredential(auth, existing);
      return { user: signedIn.user, isLinked: false };
    }
  }

  const signedIn = await signInWithCredential(auth, credential);
  return { user: signedIn.user, isLinked: false };
}

/**
 * Google 로그인을 별도 창에서 진행합니다. 목지키미 화면은 이동하지 않습니다.
 * Firebase 팝업 API는 창이 열린 뒤에도 차단으로 오인하므로, 직접 연 창에서 계정 선택을 끝냅니다.
 */
export function signInWithGoogle(): Promise<{ user: User; isNewUser?: boolean; isLinked?: boolean }> {
  if (!isFirebaseConfigured()) {
    return Promise.reject(new Error("Firebase 설정값이 없습니다. .env.local 설정을 확인하세요."));
  }

  const popup = window.open(
    "/auth/popup",
    "mokjikimi-google",
    "popup,width=480,height=720,left=80,top=80",
  );
  if (!popup) {
    return Promise.reject(authError("auth/popup-blocked", "로그인 창이 차단되었습니다."));
  }

  return new Promise((resolve, reject) => {
    function cleanup() {
      window.removeEventListener("message", onMessage);
    }

    function onMessage(event: MessageEvent) {
      if (event.origin !== window.location.origin) return;
      const data = event.data as { type?: string; idToken?: string | null; accessToken?: string | null; error?: string } | null;
      if (!data || data.type !== AUTH_MESSAGE) return;
      cleanup();
      if (data.error === "auth/popup-closed-by-user") {
        reject(authError("auth/popup-closed-by-user", "로그인을 취소했습니다."));
        return;
      }
      if (data.error) {
        reject(authError(data.error, "Google 로그인에 실패했습니다."));
        return;
      }
      signInWithGoogleCredential(data.idToken ?? null, data.accessToken ?? null).then(resolve).catch(reject);
    }

    window.addEventListener("message", onMessage);
  });
}

export async function logoutUser(): Promise<void> {
  if (!isFirebaseConfigured()) return;
  const auth = getFirebaseAuth();
  await signOut(auth);
}
