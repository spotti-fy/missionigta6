interface Props {
  text: string
}

/** Hint grande in alto al centro della mappa, bianco con contorno scuro. */
export default function MapHint({ text }: Props) {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-4 z-10 flex justify-center px-4">
      <p className="hud-outline text-center font-display text-[1.35rem] font-extrabold uppercase leading-none tracking-[0.02em] sm:text-[1.9rem]">
        {text}
      </p>
    </div>
  )
}
