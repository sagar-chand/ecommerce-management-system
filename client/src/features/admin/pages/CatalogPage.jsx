import { useEffect, useState } from 'react'
import { getAdminCategories, getAdminProducts } from '../../../api/adminCatalogApi'
import { updateInventory } from '../../../api/adminApi'
import Loader from '../../../components/common/Loader'
import ErrorMessage from '../../../components/common/ErrorMessage'

export default function CatalogPage({ type = 'products' }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [stock, setStock] = useState({})

  useEffect(() => {
    const request = type === 'categories' ? getAdminCategories() : getAdminProducts()
    request
      .then(({ data }) => setItems(data.data))
      .catch((err) => setError(err.response?.data?.message || 'Unable to load data'))
      .finally(() => setLoading(false))
  }, [type])

  if (loading) return <Loader />

  const saveInventory = async (id) => {
    await updateInventory(id, Number(stock[id]))
    setItems((current) => current.map((item) => item._id === id ? { ...item, stock: Number(stock[id]) } : item))
  }

  return (
    <section>
      <h1>{type === 'categories' ? 'Categories' : type === 'inventory' ? 'Inventory' : 'Products'}</h1>
      <ErrorMessage message={error} />
      <div className="admin-table">
        {items.map((item) => (
          <article key={item._id}>
            <div><strong>{item.name}</strong>{item.price !== undefined && <span>${Number(item.price).toFixed(2)}</span>}</div>
            {item.stock !== undefined && type === 'inventory' ? (
              <div className="inventory-control">
                <input type="number" min="0" defaultValue={item.stock} onChange={(event) => setStock({ ...stock, [item._id]: event.target.value })} />
                <button className="button secondary" type="button" onClick={() => saveInventory(item._id)}>Save</button>
              </div>
            ) : item.stock !== undefined ? <span>Stock: {item.stock}</span> : null}
          </article>
        ))}
      </div>
      {type !== 'inventory' && <p className="muted">Catalog create, update, and delete operations are available through the admin REST APIs.</p>}
    </section>
  )
}
