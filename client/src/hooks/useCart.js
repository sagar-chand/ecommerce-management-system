import { useContext } from 'react'
import { CartContext } from '../contexts/CartContextDefinition'

export default function useCart() {
  return useContext(CartContext)
}
