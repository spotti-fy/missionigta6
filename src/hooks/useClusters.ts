import { useMemo } from 'react'
import Supercluster from 'supercluster'
import type { ViewState } from '../services/mapService'

export interface ClusterItem {
  kind: 'cluster'
  id: number
  lat: number
  lng: number
  count: number
  expansionZoom: number
}
export interface PointItem<T> {
  kind: 'point'
  item: T
}

/** Raggruppa i punti vicini per lo zoom corrente (supercluster). */
export function useClusters<T extends { id: string; lat: number; lng: number }>(points: T[], view: ViewState | null) {
  const index = useMemo(() => {
    const sc = new Supercluster<{ i: number }>({ radius: 60, maxZoom: 16 })
    sc.load(points.map((p, i) => ({ type: 'Feature', properties: { i }, geometry: { type: 'Point', coordinates: [p.lng, p.lat] } })))
    return sc
  }, [points])

  return useMemo<(ClusterItem | PointItem<T>)[]>(() => {
    if (!view) return points.map((item) => ({ kind: 'point', item }))
    const [w, s, e, n] = view.bounds
    const pad = 0.02
    return index.getClusters([w - pad, s - pad, e + pad, n + pad], Math.round(view.zoom)).map((f) => {
      const props = f.properties as { cluster?: boolean; cluster_id?: number; point_count?: number; i?: number }
      if (props.cluster) {
        const id = props.cluster_id!
        return {
          kind: 'cluster',
          id,
          lat: f.geometry.coordinates[1],
          lng: f.geometry.coordinates[0],
          count: props.point_count!,
          expansionZoom: Math.min(index.getClusterExpansionZoom(id), 18),
        }
      }
      return { kind: 'point', item: points[props.i!] }
    })
  }, [index, points, view])
}
