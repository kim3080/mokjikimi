"use client";

import { useEffect, useState } from "react";
import { GoogleAuthProvider, getRedirectResult, signInWithRedirect } from "firebase/auth";
import { ensureFirebase, getFirebaseAuth } from "@/lib/firebase";

const MESSAGE = "mokjikimi-google";
const REDIRECT_ONCE = "mokjikimi_google_redirect_once";
let popupAuthStarted = false;

function notifyOpener(payload: { idToken?: string | null; accessToken?: string | null; error?: string }) {
  if (!window.opener) return;
  window.opener.postMessage({ type: MESSAGE, ...payload }, window.location.origin);
}

export default function GoogleAuthPopupPage() {
  const [hint, setHint] = useState("Google 로그인 창을 열고 있습니다.");

  useEffect(() => {
    if (popupAuthStarted) return;
    popupAuthStarted = true;
    const returning = sessionStorage.getItem(REDIRECT_ONCE) === "1";

    async function run() {
      const ready = await ensureFirebase();
      if (!ready) {
        notifyOpener({ error: "missing-config" });
        setHint("Firebase 설정을 찾지 못했습니다.");
        return;
      }

      const auth = getFirebaseAuth();
      const provider = new GoogleAuthProvider();
      provider.addScope("profile");
      provider.addScope("email");
      provider.setCustomParameters({ prompt: "select_account" });

      try {
        if (returning) {
          const result = await getRedirectResult(auth);
          sessionStorage.removeItem(REDIRECT_ONCE);
          if (result?.user) {
            const credential = GoogleAuthProvider.credentialFromResult(result);
            notifyOpener({
              idToken: credential?.idToken ?? null,
              accessToken: credential?.accessToken ?? null,
            });
            setHint("로그인되었습니다. 이 창은 닫아도 됩니다.");
            window.close();
            return;
          }
          notifyOpener({ error: "auth/popup-closed-by-user" });
          setHint("로그인 요청을 다시 보내지 않습니다. 이 창을 닫아 주세요.");
          return;
        }

        sessionStorage.setItem(REDIRECT_ONCE, "1");
        setHint("이 창에서 Google 계정을 한 번만 선택해 주세요. 목지키미 화면은 그대로 둡니다.");
        await signInWithRedirect(auth, provider);
      } catch (error: unknown) {
        sessionStorage.removeItem(REDIRECT_ONCE);
        const code = error && typeof error === "object" && "code" in error ? String(error.code) : "auth-failed";
        notifyOpener({ error: code });
        setHint("로그인 창을 열지 못했습니다. 이 창을 닫고 다시 시도해 주세요.");
      }
    }

    void run();
  }, []);

  return (
    <main id="main-content" className="mx-auto max-w-md px-6 py-16 text-center text-sm text-neutral-700">
      <p>{hint}</p>
    </main>
  );
}
