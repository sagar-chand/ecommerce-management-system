import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getMyOrders } from '../../../api/orderApi'
import Loader from '../../../components/common/Loader'
import ErrorMessage from '../../../components/common/ErrorMessage'
import EmptyState from '../../../components/common/EmptyState'

export default function OrderHistoryPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getMyOrders()
      .then(({ data }) => setOrders(data.data))
      .catch((err) => setError(err.response?.data?.message || 'Unable to load orders'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Loader message="Loading orders..." />

  return (
    <section>
      <h1>Order history</h1>
      <ErrorMessage message={error} />
      {!orders.length && !error && (
        <EmptyState
          title="No orders yet"
          description="When you place an order, it will appear here."
          actionLabel="Start shopping"
        />
      )}
      <div className="orders-list">
        {orders.map((order) => (
          <Link className="order-card" key={order._id} to={`/orders/${order._id}`}>
            <div><strong>Order #{order._id.slice(-8)}</strong><span>{new Date(order.createdAt).toLocaleDateString()}</span></div>
            <div><span className="status">{order.status}</span><strong>${Number(order.total).toFixed(2)}</strong></div>
          </Link>
        ))}
      </div>
    </section>
  )
}
