export function SkeletonGrid({ count = 8 }) {
  return (
    <div className="product-grid skeleton-grid" aria-label="Loading products" role="status">
      {Array.from({ length: count }, (_, index) => (
        <div className="product-card skeleton-card" key={index}>
          <div className="skeleton skeleton-image" />
          <div className="product-card-body">
            <div className="skeleton skeleton-line short" />
            <div className="skeleton skeleton-line" />
            <div className="skeleton skeleton-line medium" />
            <div className="skeleton skeleton-button" />
          </div>
        </div>
      ))}
    </div>
  )
}
