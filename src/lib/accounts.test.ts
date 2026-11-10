import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { authenticate, emailError, passwordError, register, sanitizeAuth } from "./accounts.ts"

const hash = "a".repeat(64)

describe("accounts", () => {
  it("rejects a short password and a broken email", () => {
    assert.equal(passwordError("1234567"), "비밀번호는 8자 이상이어야 합니다.")
    assert.equal(emailError("index"), "이메일 형식을 확인해 주세요.")
  })

  it("signs up and then accepts only the matching hash", () => {
    const created = register(
      { accounts: [] },
      { id: "u1", email: "Index@School.kr", name: "지수", salt: "salt", passwordHash: hash },
    )
    assert.equal(created.ok, true)
    if (!created.ok) return
    assert.equal(created.user.email, "index@school.kr")
    const again = register(created.db, {
      id: "u2",
      email: "index@school.kr",
      name: "다른",
      salt: "salt",
      passwordHash: hash,
    })
    assert.equal(again.ok, false)
    assert.equal(authenticate(created.db, "index@school.kr", hash).ok, true)
    assert.equal(authenticate(created.db, "index@school.kr", "b".repeat(64)).ok, false)
    assert.equal(authenticate(created.db, "missing@school.kr", hash).ok, false)
  })

  it("drops a saved account that has no password hash", () => {
    const db = sanitizeAuth({ accounts: [{ id: "u", email: "a@b.co", name: "가", salt: "s", passwordHash: "short" }] })
    assert.equal(db.accounts.length, 0)
  })
})
