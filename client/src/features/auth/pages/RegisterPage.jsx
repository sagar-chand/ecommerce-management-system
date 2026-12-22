import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { registerRequest } from '../../../api/authApi'
import useAuth from '../../../hooks/useAuth'
import ErrorMessage from '../../../components/common/ErrorMessage'

export default function RegisterPage() {
  const { isAuthenticated, login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (isAuthenticated) return <Navigate to="/" replace />

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters')
      return
    }
    setSubmitting(true)
    try {
      const { data } = await registerRequest(form)
      login(data.data.token, data.data.user)
      navigate('/', { replace: true })
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="auth-layout">
      <form className="form-card" onSubmit={submit}>
        <h1>Create account</h1>
        <ErrorMessage message={error} />
        <label>Name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
        <label>Email<input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
        <label>Password<input type="password" required minLength="8" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
        <button className="button" disabled={submitting}>{submitting ? 'Creating...' : 'Register'}</button>
        <p>Already registered? <Link to="/login">Login</Link></p>
      </form>
    </section>
  )
}
