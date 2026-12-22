import { useEffect, useState } from 'react'
import { getAdminOrders, updateAdminOrderStatus } from '../../../api/adminCatalogApi'
import Loader from '../../../components/common/Loader'
import ErrorMessage from '../../../components/common/ErrorMessage'

const statuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']

export default function OrdersPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = () => {
    setLoading(true)
    getAdminOrders()
      .then(({ data }) => setOrders(data.data))
      .catch((err) => setError(err.response?.data?.message || 'Unable to load orders'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    getAdminOrders()
      .then(({ data }) => setOrders(data.data))
      .catch((err) => setError(err.response?.data?.message || 'Unable to load orders'))
      .finally(() => setLoading(false))
  }, [])

  const updateStatus = async (id, status) => {
    await updateAdminOrderStatus(id, status)
    load()
  }

  if (loading) return <Loader />

  return (
    <section>
      <h1>Orders</h1>
      <ErrorMessage message={error} />
      <div className="admin-table">
        {orders.map((order) => (
          <article key={order._id}>
            <div><strong>#{order._id.slice(-8)}</strong><span>{order.user?.name} — ${Number(order.total).toFixed(2)}</span></div>
            <select value={order.status} onChange={(event) => updateStatus(order._id, event.target.value)}>
              {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
          </article>
        ))}
      </div>
    </section>
  )
}
