import { Link } from 'react-router-dom'

function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 mt-12">
      <div className="w-[90%] max-w-5xl m-auto py-8 flex flex-wrap items-start justify-between gap-6">
        <div>
          <p className="text-white text-xl font-bold mb-1">Trip Tune</p>
          <p className="text-sm max-w-xs">Find places and hotels in Egypt that match your travel style.</p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
          <Link to="/quiz" className="hover:text-white">Quiz</Link>
          <Link to="/destination" className="hover:text-white">Destinations</Link>
          <Link to="/hotels" className="hover:text-white">Hotels</Link>
          <Link to="/plan" className="hover:text-white">AI Plan</Link>
          <Link to="/contact" className="hover:text-white">Contact</Link>
        </nav>
      </div>
      <p className="text-center text-xs text-gray-500 pb-6">© {new Date().getFullYear()} Trip Tune</p>
    </footer>
  )
}

export default Footer
