import { Link } from 'react-router'

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex h-full max-w-md flex-col items-center justify-center gap-3 px-6 text-center">
      <h1 className="font-display text-6xl font-extrabold uppercase text-pink">404</h1>
      <p className="text-muted">Questa pagina non esiste.</p>
      <Link to="/" className="font-display text-lg font-bold uppercase tracking-[0.06em] text-pink hover:text-pink-light">
        Torna alle missioni
      </Link>
    </div>
  )
}
