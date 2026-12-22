import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getProducts } from '../../../api/catalogApi'
import ProductCard from '../../../components/product/ProductCard'
import Loader from '../../../components/common/Loader'
import ErrorMessage from '../../../components/common/ErrorMessage'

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
        {loading && <Loader />}
        <ErrorMessage message={error} />
        <div className="product-grid">
          {products.map((product) => <ProductCard key={product._id} product={product} />)}
        </div>
      </section>
    </>
  )
}
