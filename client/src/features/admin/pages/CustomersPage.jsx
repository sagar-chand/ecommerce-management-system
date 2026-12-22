import { useEffect, useState } from 'react'
import { getCustomers, updateCustomerStatus } from '../../../api/adminApi'
import Loader from '../../../components/common/Loader'
import ErrorMessage from '../../../components/common/ErrorMessage'

export default function CustomersPage() {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = () => {
    setLoading(true)
    getCustomers()
      .then(({ data }) => setCustomers(data.data))
      .catch((err) => setError(err.response?.data?.message || 'Unable to load customers'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    getCustomers()
      .then(({ data }) => setCustomers(data.data))
      .catch((err) => setError(err.response?.data?.message || 'Unable to load customers'))
      .finally(() => setLoading(false))
  }, [])

  const toggle = async (customer) => {
    await updateCustomerStatus(customer._id, !customer.isActive)
    load()
  }

  if (loading) return <Loader />

  return (
    <section>
      <h1>Customers</h1>
      <ErrorMessage message={error} />
      <div className="admin-table">
        {customers.map((customer) => (
          <article key={customer._id}>
            <div><strong>{customer.name}</strong><span>{customer.email}</span></div>
            <button className="button secondary" type="button" onClick={() => toggle(customer)}>
              {customer.isActive ? 'Deactivate' : 'Activate'}
            </button>
          </article>
        ))}
      </div>
    </section>
  )
}
