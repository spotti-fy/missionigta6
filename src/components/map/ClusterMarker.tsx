/** Gruppo di missioni vicine: cerchio rosa con il numero (contenitore 56×56, centrarlo con offset -28,-28). */


export default function ClusterMarker({ count }: { count: number }) {
  const size = count < 10 ? 40 : count < 50 ? 48 : 56
  return (
    <div className="flex h-14 w-14 items-center justify-center">
    <div
      className="flex items-center justify-center rounded-full border-[3px] border-white bg-pink font-display text-lg font-extrabold text-navy-900 shadow-[0_3px_8px_rgba(0,0,0,0.35)]"
      style={{ width: size, height: size }}
    >
      {count}
    </div>
    </div>
  )
}
