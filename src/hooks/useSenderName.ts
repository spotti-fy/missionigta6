import { useState } from 'react'

const KEY = 'missioni.senderName'

/** Nome mittente personalizzato (matita nell'header). Vuoto = usa il nickname. */
export function useSenderName(): [string, (v: string) => void] {
  const [value, setValue] = useState(() => localStorage.getItem(KEY) ?? '')
  const save = (v: string) => {
    setValue(v)
    if (v) localStorage.setItem(KEY, v)
    else localStorage.removeItem(KEY)
  }
  return [value, save]
}
