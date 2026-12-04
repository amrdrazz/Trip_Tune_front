import { Link } from 'react-router-dom'
import usePageTitle from '../hooks/usePageTitle'

function NotFound() {
  usePageTitle('Page not found')
  return (
    <div className="not-found flex flex-col items-center justify-center text-center gap-4 px-4 py-24 min-h-[60vh]">
      <p className="text-7xl font-bold text-amber-400">404</p>
      <h1 className="text-3xl font-bold">Page not found</h1>
      <p className="text-gray-600 max-w-md">The page you are looking for does not exist or was moved.</p>
      <div className="flex gap-3">
        <Link to="/" className="btn-primary">Back to home</Link>
        <Link to="/destination" className="btn-secondary">Browse destinations</Link>
      </div>
    </div>
  )
}

export default NotFound
