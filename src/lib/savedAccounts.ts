/**
 * Profili memorizzati su questo dispositivo (per passare dall'uno all'altro con un tocco).
 * Si salva il refresh token di Supabase di ogni account: chi usa questo dispositivo
 * può entrare in tutti i profili salvati. "Esci" toglie il profilo dall'elenco.
 */
const KEY = 'missioni.accounts'

export interface SavedAccount {
  userId: string
  email: string
  nickname: string | null
  refreshToken: string
}

export function loadAccounts(): SavedAccount[] {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) ?? '[]') as SavedAccount[]
    return Array.isArray(list) ? list.filter((a) => a && a.userId && a.refreshToken) : []
  } catch {
    return []
  }
}

function store(list: SavedAccount[]) {
  localStorage.setItem(KEY, JSON.stringify(list))
}

export function upsertAccount(a: Partial<SavedAccount> & { userId: string }): SavedAccount[] {
  const list = loadAccounts()
  const i = list.findIndex((x) => x.userId === a.userId)
  if (i >= 0) list[i] = { ...list[i], ...Object.fromEntries(Object.entries(a).filter(([, v]) => v !== undefined)) }
  else if (a.refreshToken) list.push({ email: '', nickname: null, ...a, refreshToken: a.refreshToken })
  store(list)
  return list
}

export function removeAccount(userId: string): SavedAccount[] {
  const list = loadAccounts().filter((a) => a.userId !== userId)
  store(list)
  return list
}
