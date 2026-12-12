import { useEffect, useState } from 'react'
import { getProofPath } from '../../services/missionService'
import { getProofUrl } from '../../services/storageService'

/** Foto prova (URL firmato temporaneo, solo per creatore e destinatario). */
export default function ProofPhoto({ missionId, refreshKey }: { missionId: string; refreshKey?: string }) {
  const [url, setUrl] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    getProofPath(missionId)
      .then((path) => (path ? getProofUrl(path) : null))
      .then((u) => !cancelled && setUrl(u))
      .catch(() => !cancelled && setUrl(null))
    return () => {
      cancelled = true
    }
  }, [missionId, refreshKey])

  if (!url) return null
  return (
    <figure className="mt-4">
      <figcaption className="field-label mb-1.5">Foto prova</figcaption>
      <a href={url} target="_blank" rel="noreferrer">
        <img src={url} alt="Foto prova della missione" className="max-h-72 w-full rounded-sm border border-line object-cover" />
      </a>
    </figure>
  )
}
