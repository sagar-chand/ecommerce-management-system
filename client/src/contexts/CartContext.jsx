import { useEffect, useState } from 'react'
import * as cartApi from '../api/cartApi'
import useAuth from '../hooks/useAuth'
import { CartContext } from './CartContextDefinition'

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth()
  const [cart, setCart] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const loadCart = async () => {
    if (!isAuthenticated) {
      setCart(null)
      return
    }
    setLoading(true)
    setError('')
    try {
      const { data } = await cartApi.getCart()
      setCart(data.data)
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load cart')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!isAuthenticated) {
      Promise.resolve().then(() => setCart(null))
      return
    }

    cartApi.getCart()
      .then(({ data }) => setCart(data.data))
      .catch((err) => setError(err.response?.data?.message || 'Unable to load cart'))
  }, [isAuthenticated])

  const updateFromResponse = (data) => setCart(data.data)

  const addItem = async (productId, quantity = 1) => {
    const { data } = await cartApi.addCartItem({ productId, quantity })
    updateFromResponse(data)
  }

  const updateItem = async (productId, quantity) => {
    const { data } = await cartApi.updateCartItem(productId, quantity)
    updateFromResponse(data)
  }

  const removeItem = async (productId) => {
    const { data } = await cartApi.removeCartItem(productId)
    updateFromResponse(data)
  }

  const clear = async () => {
    const { data } = await cartApi.clearCart()
    updateFromResponse(data)
  }

  const itemCount = cart?.items?.reduce((total, item) => total + item.quantity, 0) || 0
  const subtotal = cart?.items?.reduce(
    (total, item) => total + (item.product?.price || 0) * item.quantity,
    0,
  ) || 0

  const value = { cart, loading, error, itemCount, subtotal, loadCart, addItem, updateItem, removeItem, clear }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
