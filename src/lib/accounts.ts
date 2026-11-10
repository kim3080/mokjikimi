export type PublicUser = {
  id: string
  email: string
  name: string
  provider: "email" | "google"
}

export type Account = PublicUser & {
  salt: string
  passwordHash: string
}

export type AuthDb = {
  accounts: Account[]
}

export function emptyAuth(): AuthDb {
  return { accounts: [] }
}

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase()
}

export function emailError(email: string) {
  const value = normalizeEmail(email)
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "이메일 형식을 확인해 주세요."
  return null
}

export function passwordError(password: string) {
  if (password.length < 8) return "비밀번호는 8자 이상이어야 합니다."
  if (password.length > 64) return "비밀번호는 64자까지입니다."
  return null
}

export function nameError(name: string) {
  const value = name.replace(/[\r\n\t]/g, " ").trim()
  if (!value) return "이름을 입력해 주세요."
  if (value.length > 12) return "이름은 12자까지입니다."
  return null
}

export function sanitizeAuth(raw: unknown): AuthDb {
  if (!raw || typeof raw !== "object" || !Array.isArray((raw as AuthDb).accounts)) return emptyAuth()
  const accounts: Account[] = []
  for (const item of (raw as AuthDb).accounts) {
    if (!item || typeof item !== "object") continue
    const row = item as Account
    if (typeof row.id !== "string" || typeof row.email !== "string") continue
    if (typeof row.salt !== "string" || typeof row.passwordHash !== "string") continue
    if (emailError(row.email) || row.passwordHash.length < 32) continue
    accounts.push({
      id: row.id.slice(0, 40),
      email: normalizeEmail(row.email),
      name: typeof row.name === "string" ? row.name.replace(/[\r\n\t]/g, " ").trim().slice(0, 12) : "사용자",
      provider: "email",
      salt: row.salt.slice(0, 80),
      passwordHash: row.passwordHash.slice(0, 128),
    })
  }
  return { accounts }
}

export function register(
  db: AuthDb,
  input: { id: string; email: string; name: string; salt: string; passwordHash: string },
): { ok: true; db: AuthDb; user: PublicUser } | { ok: false; error: string } {
  const emailIssue = emailError(input.email)
  if (emailIssue) return { ok: false, error: emailIssue }
  const nameIssue = nameError(input.name)
  if (nameIssue) return { ok: false, error: nameIssue }
  if (!input.salt || input.passwordHash.length < 32) return { ok: false, error: "비밀번호를 다시 입력해 주세요." }
  const email = normalizeEmail(input.email)
  if (db.accounts.some((account) => account.email === email)) {
    return { ok: false, error: "이미 가입한 이메일입니다." }
  }
  const account: Account = {
    id: input.id,
    email,
    name: input.name.replace(/[\r\n\t]/g, " ").trim().slice(0, 12),
    provider: "email",
    salt: input.salt,
    passwordHash: input.passwordHash,
  }
  return {
    ok: true,
    db: { accounts: [...db.accounts, account] },
    user: { id: account.id, email: account.email, name: account.name, provider: "email" },
  }
}

export function authenticate(
  db: AuthDb,
  email: string,
  passwordHash: string,
): { ok: true; user: PublicUser } | { ok: false; error: string } {
  const account = db.accounts.find((item) => item.email === normalizeEmail(email))
  if (!account || account.passwordHash !== passwordHash) {
    return { ok: false, error: "이메일 또는 비밀번호가 맞지 않습니다." }
  }
  return {
    ok: true,
    user: { id: account.id, email: account.email, name: account.name, provider: "email" },
  }
}

export function restoreSessionUser(saved: unknown, db: AuthDb): PublicUser | null {
  if (!saved || typeof saved !== "object") return null
  const row = saved as Partial<PublicUser>
  if (typeof row.id !== "string" || typeof row.email !== "string") return null
  const provider = row.provider === "google" ? "google" : "email"
  const user: PublicUser = {
    id: row.id.slice(0, 128),
    email: row.email.slice(0, 160),
    name: typeof row.name === "string" && row.name.trim() ? row.name.trim().slice(0, 40) : "사용자",
    provider,
  }
  if (provider === "google") return user
  return db.accounts.some((account) => account.id === user.id) ? user : null
}

export function saltFor(db: AuthDb, email: string) {
  return db.accounts.find((item) => item.email === normalizeEmail(email))?.salt ?? null
}
