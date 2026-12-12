import type { ReactNode } from 'react'

interface Props {
  label: string
  value: ReactNode
  accent?: 'pink' | 'gold' | 'red' | 'ink'
}

const ACCENT = { pink: 'text-pink', gold: 'text-gold', red: 'text-red', ink: 'text-ink' }

export default function StatTile({ label, value, accent = 'ink' }: Props) {
  return (
    <div className="rounded-sm border border-line bg-navy-700 p-4">
      <p className="field-label">{label}</p>
      <p className={`mt-1 font-display text-4xl font-extrabold leading-none ${ACCENT[accent]}`}>{value}</p>
    </div>
  )
}
