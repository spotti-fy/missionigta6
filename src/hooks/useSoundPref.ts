import { useState } from 'react'

const KEY = 'missioni.sound'

/** Suono degli overlay: spento di default. */
export function useSoundPref(): [boolean, (v: boolean) => void] {
  const [on, setOn] = useState(() => localStorage.getItem(KEY) === '1')
  return [
    on,
    (v: boolean) => {
      setOn(v)
      localStorage.setItem(KEY, v ? '1' : '0')
    },
  ]
}
