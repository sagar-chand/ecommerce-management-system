import { Link } from 'react-router-dom'
import useCart from '../../../hooks/useCart'
import Loader from '../../../components/common/Loader'
import ErrorMessage from '../../../components/common/ErrorMessage'

export default function CartPage() {
  const { cart, loading, error, subtotal, updateItem, removeItem, clear } = useCart()

  if (loading) return <Loader message="Loading cart..." />

  return (
    <section>
      <div className="section-heading">
        <h1>Shopping cart</h1>
        {cart?.items?.length > 0 && <button className="link-button" type="button" onClick={clear}>Clear cart</button>}
      </div>
      <ErrorMessage message={error} />
      {!cart?.items?.length ? (
        <div className="profile-card">
          <p>Your cart is empty.</p>
          <Link className="button" to="/products">Browse products</Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items">
            {cart.items.map((item) => (
              <article className="cart-item" key={item.product._id}>
                <div>
                  <h3>{item.product.name}</h3>
                  <p>${Number(item.product.price).toFixed(2)}</p>
                </div>
                <label>
                  Quantity
                  <input
                    type="number"
                    min="1"
                    max={item.product.stock}
                    value={item.quantity}
                    onChange={(event) => {
                      const quantity = Number(event.target.value)
                      if (quantity >= 1) updateItem(item.product._id, quantity)
                    }}
                  />
                </label>
                <button className="link-button" type="button" onClick={() => removeItem(item.product._id)}>Remove</button>
              </article>
            ))}
          </div>
          <aside className="cart-summary">
            <h2>Order summary</h2>
            <p>Subtotal <strong>${subtotal.toFixed(2)}</strong></p>
            <Link className="button" to="/checkout">Proceed to checkout</Link>
          </aside>
        </div>
      )}
    </section>
  )
}
