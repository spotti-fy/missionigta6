/** URL assoluto dentro l'app (rispetta il base path di Vite, es. /missioni/). */
export function appUrl(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '')
  const clean = path.startsWith('/') ? path : `/${path}`
  return `${window.location.origin}${base}${clean}`
}

/** Percorso corrente relativo all'app, da usare come ?next= */
export function currentAppPath(location: { pathname: string; search: string }): string {
  return `${location.pathname}${location.search}`
}
