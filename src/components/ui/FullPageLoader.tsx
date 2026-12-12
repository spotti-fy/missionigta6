export default function FullPageLoader({ text = 'Caricamento…' }: { text?: string }) {
  return (
    <div className="flex h-full items-center justify-center">
      <span className="font-display text-lg font-bold uppercase tracking-[0.08em] text-muted">{text}</span>
    </div>
  )
}
