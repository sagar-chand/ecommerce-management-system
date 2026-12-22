import { Link, NavLink, Outlet } from 'react-router-dom'
import useAuth from '../../hooks/useAuth'
import useCart from '../../hooks/useCart'

export default function StoreLayout() {
  const { isAuthenticated, user, logout } = useAuth()
  const { itemCount } = useCart()

  return (
    <div className="app-shell">
      <header className="site-header">
        <Link className="brand" to="/">ShopSphere</Link>
        <nav className="main-nav" aria-label="Main navigation">
          <NavLink to="/">Home</NavLink>
          <NavLink to="/products">Products</NavLink>
          {isAuthenticated ? (
            <>
              <NavLink to="/cart">Cart ({itemCount})</NavLink>
              <NavLink to="/orders">Orders</NavLink>
              <NavLink to="/profile">Profile</NavLink>
              {user?.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
              <button className="link-button" type="button" onClick={logout}>Logout</button>
            </>
          ) : (
            <>
              <NavLink to="/login">Login</NavLink>
              <NavLink to="/register">Register</NavLink>
            </>
          )}
        </nav>
        {user && <span className="welcome">Hi, {user.name}</span>}
      </header>
      <main className="main-content"><Outlet /></main>
      <footer className="site-footer">ShopSphere e-commerce management system</footer>
    </div>
  )
}
