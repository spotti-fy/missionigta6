import { createContext, useContext } from 'react'
import type { MapInstance } from '../../services/mapService'

export const MapContext = createContext<MapInstance | null>(null)

export function useMapInstance(): MapInstance | null {
  return useContext(MapContext)
}
