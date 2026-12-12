import {
  Car,
  CircleDollarSign,
  Dumbbell,
  Gift,
  Heart,
  House,
  Shirt,
  Utensils,
  type LucideIcon,
} from 'lucide-react'
import type { CategoryId } from '../types/mission'

export interface Category {
  id: CategoryId
  label: string
  icon: LucideIcon
}

export const CATEGORIES: Category[] = [
  { id: 'commissioni', label: 'Commissioni', icon: CircleDollarSign },
  { id: 'fitness', label: 'Fitness', icon: Dumbbell },
  { id: 'guida', label: 'Guida', icon: Car },
  { id: 'shopping', label: 'Shopping', icon: Shirt },
  { id: 'cibo', label: 'Cibo', icon: Utensils },
  { id: 'appuntamenti', label: 'Appuntamenti', icon: Heart },
  { id: 'regali', label: 'Regali', icon: Gift },
  { id: 'casa', label: 'Casa', icon: House },
]

export function getCategory(id: CategoryId): Category {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0]
}
