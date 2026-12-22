import { useEffect, useState } from 'react'
import { getDashboardStats } from '../../../api/adminApi'
import Loader from '../../../components/common/Loader'
import ErrorMessage from '../../../components/common/ErrorMessage'

export default function DashboardPage() {
  const [stats, setStats] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    getDashboardStats()
      .then(({ data }) => setStats(data.data))
      .catch((err) => setError(err.response?.data?.message || 'Unable to load dashboard'))
  }, [])

  if (!stats && !error) return <Loader />

  return (
    <section>
      <h1>Admin dashboard</h1>
      <ErrorMessage message={error} />
      {stats && (
        <div className="stat-grid">
          {[
            ['Customers', stats.customers],
            ['Products', stats.products],
            ['Categories', stats.categories],
            ['Orders', stats.orders],
            ['Low-stock products', stats.lowStockProducts],
            ['Revenue', `$${Number(stats.revenue).toFixed(2)}`],
          ].map(([label, value]) => (
            <article className="stat-card" key={label}><span>{label}</span><strong>{value}</strong></article>
          ))}
        </div>
      )}
    </section>
  )
}
