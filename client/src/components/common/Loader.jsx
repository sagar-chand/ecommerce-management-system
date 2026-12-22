export default function Loader({ message = 'Loading...' }) {
  return <div className="loading" role="status">{message}</div>
}
