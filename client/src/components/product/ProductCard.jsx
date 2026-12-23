import { useState } from 'react'
import { Link } from 'react-router-dom'

export default function ProductCard({ product }) {
  const [imageFailed, setImageFailed] = useState(false)
  const imageUrl = product.images?.[0]

  return (
    <article className="product-card">
      <div className="product-image" aria-hidden="true">
        {imageUrl && !imageFailed
          ? <img src={imageUrl} alt="" onError={() => setImageFailed(true)} />
          : <span>{product.name?.charAt(0) || '?'}</span>}
      </div>
      <div className="product-card-body">
        <p className="category-name">{product.category?.name}</p>
        <h3>{product.name}</h3>
        <p className="price">${Number(product.price).toFixed(2)}</p>
        <Link className="button secondary" to={`/products/${product._id}`}>View details</Link>
      </div>
    </article>
  )
}
