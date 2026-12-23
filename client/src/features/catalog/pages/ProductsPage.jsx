import { useEffect, useState } from 'react'
import { getCategories, getProducts } from '../../../api/catalogApi'
import ProductCard from '../../../components/product/ProductCard'
import ErrorMessage from '../../../components/common/ErrorMessage'
import EmptyState from '../../../components/common/EmptyState'
import { SkeletonGrid } from '../../../components/common/Skeleton'

export default function ProductsPage() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getCategories().then(({ data }) => setCategories(data.data)).catch(() => {})
  }, [])

  useEffect(() => {
    getProducts({ search: search || undefined, category: category || undefined, limit: 24 })
      .then(({ data }) => setProducts(data.data))
      .catch((err) => setError(err.response?.data?.message || 'Unable to load products'))
      .finally(() => setLoading(false))
  }, [search, category])

  return (
    <section>
      <h1>Products</h1>
      <div className="filters">
        <input value={search} onChange={(event) => { setLoading(true); setSearch(event.target.value) }} placeholder="Search products" />
        <select value={category} onChange={(event) => { setLoading(true); setCategory(event.target.value) }}>
          <option value="">All categories</option>
          {categories.map((item) => <option key={item._id} value={item._id}>{item.name}</option>)}
        </select>
      </div>
      {loading && <SkeletonGrid count={8} />}
      <ErrorMessage message={error} />
      {!loading && !error && products.length === 0 && (
        <EmptyState
          title="No products found"
          description="Try changing your search or category filters."
          actionLabel="Clear filters"
          onAction={() => { setSearch(''); setCategory('') }}
        />
      )}
      {!loading && products.length > 0 && (
        <div className="product-grid">
          {products.map((product) => <ProductCard key={product._id} product={product} />)}
        </div>
      )}
    </section>
  )
}
