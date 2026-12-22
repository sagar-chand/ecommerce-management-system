import { Link } from 'react-router-dom'

export default function ProductCard({ product }) {
  return (
    <article className="product-card">
      <div className="product-image" aria-hidden="true">
        {product.images?.[0] ? <img src={product.images[0]} alt="" /> : <span>{product.name.charAt(0)}</span>}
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
