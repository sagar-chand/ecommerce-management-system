import { useEffect, useState } from 'react'

export default function ApiStatusBanner() {
  const [slow, setSlow] = useState(false)

  useEffect(() => {
    const handleStatus = (event) => setSlow(Boolean(event.detail?.slow))
    window.addEventListener('api-status', handleStatus)
    return () => window.removeEventListener('api-status', handleStatus)
  }, [])

  if (!slow) return null

  return (
    <div className="api-status-banner" role="status">
      <span>The server may be waking up. This can take a moment.</span>
      <button type="button" onClick={() => window.location.reload()}>Retry</button>
    </div>
  )
}
