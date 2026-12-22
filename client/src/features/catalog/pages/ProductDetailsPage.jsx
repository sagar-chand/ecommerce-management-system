import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { getProduct } from '../../../api/catalogApi'
import Loader from '../../../components/common/Loader'
import ErrorMessage from '../../../components/common/ErrorMessage'
import useAuth from '../../../hooks/useAuth'
import useCart from '../../../hooks/useCart'

export default function ProductDetailsPage() {
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cartError, setCartError] = useState('')
  const [cartSuccess, setCartSuccess] = useState('')
  const { isAuthenticated } = useAuth()
  const { addItem } = useCart()

  useEffect(() => {
    getProduct(id)
      .then(({ data }) => setProduct(data.data))
      .catch((err) => setError(err.response?.data?.message || 'Unable to load product'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <Loader />
  if (error) return <ErrorMessage message={error} />
  if (!product) return null

  const addToCart = async () => {
    setCartError('')
    setCartSuccess('')
    if (!isAuthenticated) {
      setCartError('Please login to add items to your cart.')
      return
    }
    try {
      await addItem(product._id)
      setCartSuccess('Added to cart.')
    } catch (err) {
      setCartError(err.response?.data?.message || 'Unable to add item to cart.')
    }
  }

  return (
    <section className="product-details">
      <div className="details-image">{product.images?.[0] ? <img src={product.images[0]} alt={product.name} /> : product.name.charAt(0)}</div>
      <div>
        <p className="category-name">{product.category?.name}</p>
        <h1>{product.name}</h1>
        <p className="price">${Number(product.price).toFixed(2)}</p>
        <p>{product.description}</p>
        <p><strong>{product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}</strong></p>
        <button className="button" type="button" disabled={product.stock < 1} onClick={addToCart}>Add to cart</button>
        <ErrorMessage message={cartError} />
        {cartSuccess && <p role="status" className="success-message">{cartSuccess}</p>}
      </div>
    </section>
  )
}
