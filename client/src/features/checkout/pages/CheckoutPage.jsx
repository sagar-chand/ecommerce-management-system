import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { createOrder } from '../../../api/orderApi'
import useCart from '../../../hooks/useCart'
import ErrorMessage from '../../../components/common/ErrorMessage'

const emptyAddress = {
  fullName: '',
  phone: '',
  addressLine1: '',
  addressLine2: '',
  city: '',
  state: '',
  postalCode: '',
  country: '',
}

export default function CheckoutPage() {
  const { cart, subtotal, loadCart } = useCart()
  const navigate = useNavigate()
  const [address, setAddress] = useState(emptyAddress)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (!cart?.items?.length) return <Navigate to="/cart" replace />

  const updateAddress = (event) =>
    setAddress({ ...address, [event.target.name]: event.target.value })

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const { data } = await createOrder({
        shippingAddress: address,
        shippingFee: 0,
        paymentMethod: 'cod',
      })
      await loadCart()
      navigate(`/orders/${data.data._id}`)
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to place order')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="checkout-layout">
      <form className="form-card" onSubmit={submit}>
        <h1>Checkout</h1>
        <ErrorMessage message={error} />
        {[
          ['fullName', 'Full name'],
          ['phone', 'Phone'],
          ['addressLine1', 'Address line 1'],
          ['addressLine2', 'Address line 2 (optional)'],
          ['city', 'City'],
          ['state', 'State'],
          ['postalCode', 'Postal code'],
          ['country', 'Country'],
        ].map(([name, label]) => (
          <label key={name}>
            {label}
            <input name={name} required={!name.includes('addressLine2')} value={address[name]} onChange={updateAddress} />
          </label>
        ))}
        <button className="button" disabled={submitting}>{submitting ? 'Placing order...' : 'Place COD order'}</button>
      </form>
      <aside className="cart-summary">
        <h2>Order summary</h2>
        {cart.items.map((item) => (
          <p key={item.product._id}>{item.quantity} × {item.product.name}</p>
        ))}
        <p>Total <strong>${subtotal.toFixed(2)}</strong></p>
      </aside>
    </section>
  )
}
