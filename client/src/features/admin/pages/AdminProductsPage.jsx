import { useEffect, useState } from 'react'
import {
  createAdminProduct,
  deleteAdminProduct,
  getAdminCategories,
  getAdminProducts,
  updateAdminProduct,
} from '../../../api/adminCatalogApi'
import Loader from '../../../components/common/Loader'
import ErrorMessage from '../../../components/common/ErrorMessage'

const emptyForm = {
  name: '',
  slug: '',
  description: '',
  price: '',
  category: '',
  brand: '',
  stock: '',
  image: '',
  isActive: true,
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [restock, setRestock] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const [productResponse, categoryResponse] = await Promise.all([
        getAdminProducts(),
        getAdminCategories(),
      ])
      setProducts(productResponse.data.data)
      setCategories(categoryResponse.data.data)
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load products')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const timer = window.setTimeout(load, 0)
    return () => window.clearTimeout(timer)
  }, [])

  const updateField = (event) => {
    const { name, value, type, checked } = event.target
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
  }

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    const payload = {
      ...form,
      price: Number(form.price),
      stock: Number(form.stock),
      countInStock: Number(form.stock),
      images: form.image ? [form.image] : [],
    }
    try {
      if (editingId) {
        await updateAdminProduct(editingId, payload)
      } else {
        await createAdminProduct(payload)
      }
      setForm(emptyForm)
      setEditingId(null)
      await load()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save product')
    }
  }

  const edit = (product) => {
    setEditingId(product._id)
    setForm({
      name: product.name || '',
      slug: product.slug || '',
      description: product.description || '',
      price: product.price ?? '',
      category: product.category?._id || product.category || '',
      brand: product.brand || '',
      stock: product.stock ?? product.countInStock ?? '',
      image: product.image || product.images?.[0] || '',
      isActive: product.isActive !== false,
    })
  }

  const remove = async (id) => {
    if (!window.confirm('Delete this product?')) return
    try {
      await deleteAdminProduct(id)
      await load()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete product')
    }
  }

  const restockProduct = async (product) => {
    const quantity = Number(restock[product._id])
    if (!Number.isInteger(quantity) || quantity < 1) {
      setError('Restock quantity must be a positive whole number')
      return
    }
    try {
      const stock = Number(product.stock ?? product.countInStock ?? 0) + quantity
      await updateAdminProduct(product._id, { stock, countInStock: stock })
      setRestock((current) => ({ ...current, [product._id]: '' }))
      await load()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to restock product')
    }
  }

  if (loading) return <Loader />

  return (
    <section className="admin-products">
      <h1>Products</h1>
      <ErrorMessage message={error} />
      <form className="admin-product-form" onSubmit={submit}>
        <h2>{editingId ? 'Edit product' : 'Create product'}</h2>
        <label>Name<input name="name" value={form.name} onChange={updateField} required /></label>
        <label>Slug<input name="slug" value={form.slug} onChange={updateField} /></label>
        <label>Description<textarea name="description" value={form.description} onChange={updateField} required /></label>
        <label>Price<input name="price" type="number" min="0" step="0.01" value={form.price} onChange={updateField} required /></label>
        <label>Category
          <select name="category" value={form.category} onChange={updateField} required>
            <option value="">Select category</option>
            {categories.map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}
          </select>
        </label>
        <label>Brand<input name="brand" value={form.brand} onChange={updateField} /></label>
        <label>Stock<input name="stock" type="number" min="0" value={form.stock} onChange={updateField} required /></label>
        <label>Image URL<input name="image" type="url" value={form.image} onChange={updateField} /></label>
        <label className="checkbox-label"><input name="isActive" type="checkbox" checked={form.isActive} onChange={updateField} /> Active</label>
        <div className="form-actions">
          <button className="button" type="submit">{editingId ? 'Save changes' : 'Create product'}</button>
          {editingId && <button className="button secondary" type="button" onClick={() => { setEditingId(null); setForm(emptyForm) }}>Cancel</button>}
        </div>
      </form>

      <div className="admin-product-list">
        {products.map((product) => (
          <article key={product._id} className="admin-product-row">
            <div>
              <strong>{product.name}</strong>
              <span>${Number(product.price).toFixed(2)} · Stock: {product.stock ?? product.countInStock}</span>
            </div>
            <div className="admin-product-actions">
              <button className="button secondary" type="button" onClick={() => edit(product)}>Edit</button>
              <input
                aria-label={`Restock quantity for ${product.name}`}
                type="number"
                min="1"
                placeholder="Add"
                value={restock[product._id] || ''}
                onChange={(event) => setRestock((current) => ({ ...current, [product._id]: event.target.value }))}
              />
              <button className="button secondary" type="button" onClick={() => restockProduct(product)}>Restock</button>
              <button className="button danger" type="button" onClick={() => remove(product._id)}>Delete</button>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
