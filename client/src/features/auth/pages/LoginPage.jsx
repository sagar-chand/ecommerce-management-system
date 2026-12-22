import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { loginRequest } from '../../../api/authApi'
import useAuth from '../../../hooks/useAuth'
import ErrorMessage from '../../../components/common/ErrorMessage'

export default function LoginPage() {
  const { isAuthenticated, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (isAuthenticated) return <Navigate to="/" replace />

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const { data } = await loginRequest(form)
      login(data.data.token, data.data.user)
      navigate(location.state?.from || '/', { replace: true })
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="auth-layout">
      <form className="form-card" onSubmit={submit}>
        <h1>Welcome back</h1>
        <ErrorMessage message={error} />
        <label>Email<input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
        <label>Password<input type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
        <button className="button" disabled={submitting}>{submitting ? 'Signing in...' : 'Login'}</button>
        <p>New customer? <Link to="/register">Create an account</Link></p>
      </form>
    </section>
  )
}
