import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getProducts } from '../../../api/catalogApi'
import ProductCard from '../../../components/product/ProductCard'
import ErrorMessage from '../../../components/common/ErrorMessage'
import EmptyState from '../../../components/common/EmptyState'
import { SkeletonGrid } from '../../../components/common/Skeleton'

export default function HomePage() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getProducts({ limit: 8 })
      .then(({ data }) => setProducts(data.data))
      .catch((err) => setError(err.response?.data?.message || 'Unable to load products'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <>
      <section className="hero-banner">
        <div>
          <p className="eyebrow">Modern shopping, simplified</p>
          <h1>Everything you need, all in one place.</h1>
          <p>Browse quality products through a fast and secure storefront.</p>
          <Link className="button" to="/products">Shop products</Link>
        </div>
      </section>
      <section>
        <div className="section-heading">
          <h2>Featured products</h2>
          <Link to="/products">View all</Link>
        </div>
        {loading && <SkeletonGrid count={8} />}
        <ErrorMessage message={error} />
        {!loading && !error && products.length === 0 ? (
          <EmptyState title="No featured products yet" description="New products will appear here soon." />
        ) : (
          <div className="product-grid">
            {products.map((product) => <ProductCard key={product._id} product={product} />)}
          </div>
        )}
      </section>
    </>
  )
}
