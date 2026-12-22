import useAuth from '../../../hooks/useAuth'

export default function ProfilePage() {
  const { user } = useAuth()
  return (
    <section className="profile-card">
      <h1>My profile</h1>
      {user ? (
        <dl>
          <div><dt>Name</dt><dd>{user.name}</dd></div>
          <div><dt>Email</dt><dd>{user.email}</dd></div>
          <div><dt>Role</dt><dd>{user.role}</dd></div>
        </dl>
      ) : <p>Profile information is unavailable.</p>}
    </section>
  )
}
