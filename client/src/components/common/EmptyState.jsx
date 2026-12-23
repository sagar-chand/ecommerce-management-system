import { Link } from 'react-router-dom'

export default function EmptyState({
  title,
  description,
  actionLabel = 'Browse products',
  actionTo = '/products',
  onAction,
}) {
  if (onAction) {
    return (
      <div className="empty-state">
        <h2>{title}</h2>
        {description && <p>{description}</p>}
        <button className="button" type="button" onClick={onAction}>{actionLabel}</button>
      </div>
    )
  }

  return (
    <div className="empty-state">
      <h2>{title}</h2>
      {description && <p>{description}</p>}
      <Link className="button" to={actionTo}>{actionLabel}</Link>
    </div>
  )
}
