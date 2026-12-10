import { useState, useEffect } from 'react'
import LOGO from '../assets/logo2.jpg'
import { Link } from 'react-router-dom'
import { getUser, logout } from '../api'
import personas from '../assets/data/personas'

function Navbar() {

  const [ isLinksOpen, setIsLinksOpen ] = useState(false);
  const [ user, setUser ] = useState(getUser());
  const personaName = Object.values(personas).find(p => p.vibe === user?.personality)?.name;

  useEffect(() => {
    const sync = () => setUser(getUser());
    window.addEventListener('tt-auth', sync);
    return () => window.removeEventListener('tt-auth', sync);
  }, []);

  return (
    <header  onMouseLeave={() => setIsLinksOpen(false)}>
      <nav className="navbar flex items-center justify-between gap-12 py-2 px-24 border-b max-[480px]:px-4">
        <Link to={'/'} className="logo">
          <img src={LOGO} alt="Logo" className="h-16 max-[480px]:h-10" />
        </Link>

        <ul className={`links flex items-center gap-6 text-xl whitespace-nowrap ${isLinksOpen ? 'active' : ''}`}>
          <li><Link to="/" onClick={() => setIsLinksOpen(false)}>Home</Link></li>
          <li><Link to="/quiz" onClick={() => setIsLinksOpen(false)}>Quiz</Link></li>
          <li><Link to="/destination" onClick={() => setIsLinksOpen(false)}>Destinations</Link></li>
          <li><Link to="/hotels" onClick={() => setIsLinksOpen(false)}>Hotels</Link></li>
          <li><Link to="/plan" onClick={() => setIsLinksOpen(false)}>AI Plan</Link></li>
          <li><Link to="/contact" onClick={() => setIsLinksOpen(false)}>Contact</Link></li>

          { 
            isLinksOpen && (
              <li className="flex items-center gap-4 text-2xl w-[80%] justify-evenly">
                {user ? (
                  <button onClick={() => { logout(); setIsLinksOpen(false); }} className="font-bold p-2 bg-gray-300 rounded-lg text-nowrap cursor-pointer">Log out ({user.username})</button>
                ) : (
                  <>
                    <Link to="/register" onClick={() => setIsLinksOpen(false)} className="register-button font-bold p-2 bg-gray-300 rounded-lg transition-all hover:scale-105 hover:-translate-y-0.5 text-nowrap">Sign up</Link>
                    <Link to="/login" onClick={() => setIsLinksOpen(false)} className="login-button font-bold  p-2 text-gray-700 bg-amber-300 rounded-lg transition-all hover:scale-105 hover:-translate-y-0.5 text-nowrap">Log in</Link>
                  </>
                )}
              </li>
            )
          }
        </ul>

        <div className="auth_buttons flex items-center gap-4 text-2xl">
          {user ? (
            <>
              <span className="font-bold text-gray-700">{user.username}</span>
              {personaName && <span className="hidden min-[1400px]:inline-block whitespace-nowrap text-xs font-bold px-2 py-1 rounded-full bg-amber-100 text-amber-800" title="Your traveler type from the quiz">{personaName}</span>}
              <button onClick={logout} className="font-bold p-2 bg-gray-300 rounded-lg transition-all hover:scale-105 hover:-translate-y-0.5 text-nowrap cursor-pointer">Log out</button>
            </>
          ) : (
            <>
              <Link to="/register" className="register-button font-bold p-2 bg-gray-300 rounded-lg transition-all hover:scale-105 hover:-translate-y-0.5 text-nowrap">Sign up</Link>
              <Link to="/login" className="login-button font-bold  p-2 text-gray-700 bg-amber-300 rounded-lg transition-all hover:scale-105 hover:-translate-y-0.5 text-nowrap">Log in</Link>
            </>
          )}
        </div>

        <div className="nav_togeler">
          <button
            className="p-2 bg-gray-300 rounded-lg transition-all hover:scale-105 hover:-translate-y-0.5"
            onClick={() => setIsLinksOpen(!isLinksOpen)}
          >
            {isLinksOpen ? 'Close' : 'Menu'}
          </button>
        </div>
      </nav>
    </header>
  )
}

export default Navbar