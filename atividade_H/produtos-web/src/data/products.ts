import type { Product } from '../types'

export const PRODUCTS: Product[] = [
  { category: 'Frutas', price: '$1', stocked: true, name: 'Maçã' },
  { category: 'Frutas', price: '$1', stocked: true, name: 'Pitaia' },
  { category: 'Frutas', price: '$2', stocked: false, name: 'Maracujá' },
  { category: 'Vegetais', price: '$2', stocked: true, name: 'Espinafre' },
  { category: 'Vegetais', price: '$4', stocked: false, name: 'Abóbora' },
  { category: 'Vegetais', price: '$1', stocked: true, name: 'Ervilha' },
]
