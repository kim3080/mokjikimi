import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { restoreSessionUser } from "./accounts.ts"
import { firebaseWebConfig } from "./firebase-public.ts"

describe("firebase web config", () => {
  it("stays off until the four public fields are present", () => {
    assert.equal(firebaseWebConfig({}), null)
    assert.equal(firebaseWebConfig({ FIREBASE_WEB_API_KEY: "k", FIREBASE_PROJECT_ID: "p" }), null)
    assert.deepEqual(
      firebaseWebConfig({
        FIREBASE_WEB_API_KEY: "web-key",
        FIREBASE_AUTH_DOMAIN: "mokjikimi.firebaseapp.com",
        FIREBASE_PROJECT_ID: "mokjikimi",
        FIREBASE_APP_ID: "1:1:web:abc",
        FIREBASE_PRIVATE_KEY: "must-not-pass",
      }),
      {
        apiKey: "web-key",
        authDomain: "mokjikimi.firebaseapp.com",
        projectId: "mokjikimi",
        appId: "1:1:web:abc",
      },
    )
  })

  it("keeps a Google session without a local password", () => {
    const user = restoreSessionUser(
      { id: "firebase-uid", email: "jisoo@gmail.com", name: "지수", provider: "google" },
      { accounts: [] },
    )
    assert.equal(user?.provider, "google")
    assert.equal(restoreSessionUser({ id: "local", email: "a@b.co", name: "가", provider: "email" }, { accounts: [] }), null)
  })
})
