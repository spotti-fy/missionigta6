import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'outline' | 'ghost' | 'dashed'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  icon?: ReactNode
  block?: boolean
}

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-pink text-navy-900 hover:bg-pink-light disabled:bg-pink/40 disabled:text-navy-900/60',
  outline: 'border border-line bg-navy-800 text-ink hover:border-pink hover:text-pink-light',
  ghost: 'text-muted hover:text-ink',
  dashed: 'border border-dashed border-pink text-pink hover:bg-pink/10',
}

export default function Button({ variant = 'primary', icon, block, className = '', children, ...rest }: Props) {
  return (
    <button
      type="button"
      className={`inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-sm px-4 font-display text-lg font-bold uppercase tracking-[0.06em] transition-colors ${VARIANTS[variant]} ${block ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {icon}
      {children}
    </button>
  )
}
