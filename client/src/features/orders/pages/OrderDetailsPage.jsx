import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { getMyOrder } from '../../../api/orderApi'
import Loader from '../../../components/common/Loader'
import ErrorMessage from '../../../components/common/ErrorMessage'

export default function OrderDetailsPage() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getMyOrder(id)
      .then(({ data }) => setOrder(data.data))
      .catch((err) => setError(err.response?.data?.message || 'Unable to load order'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <Loader />
  if (error) return <ErrorMessage message={error} />
  if (!order) return null

  return (
    <section className="profile-card">
      <h1>Order #{order._id.slice(-8)}</h1>
      <p>Status: <strong>{order.status}</strong></p>
      <h2>Items</h2>
      {order.items.map((item, index) => (
        <p key={`${item.product}-${index}`}>{item.quantity} × {item.name} — ${Number(item.price * item.quantity).toFixed(2)}</p>
      ))}
      <p>Total: <strong>${Number(order.total).toFixed(2)}</strong></p>
      <h2>Shipping address</h2>
      <p>{order.shippingAddress.fullName}<br />{order.shippingAddress.addressLine1}<br />{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}</p>
    </section>
  )
}
