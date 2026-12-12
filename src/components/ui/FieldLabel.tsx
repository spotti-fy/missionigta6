import type { ReactNode } from 'react'

interface Props {
  children: ReactNode
  htmlFor?: string
}

/** Label campi: piccola, uppercase, condensed, muted ("DOVE", "MISSIONE", "CATEGORIA"). */
export default function FieldLabel({ children, htmlFor }: Props) {
  return (
    <label htmlFor={htmlFor} className="field-label mb-1.5 block">
      {children}
    </label>
  )
}
