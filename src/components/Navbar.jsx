import { useState, useEffect } from 'react'
import LOGO from '../assets/logo2.jpg'
import { Link } from 'react-router-dom'
import { api, getToken, getUser, logout, saveUser } from '../api'
import personas, { personaName } from '../assets/data/personas'
import { useLang } from '../i18n/useLang.js'

function Navbar() {

  const [ isLinksOpen, setIsLinksOpen ] = useState(false);
  const [ user, setUser ] = useState(getUser());
  const { lang, t, toggleLang } = useLang();
  const persona = Object.values(personas).find(p => p.vibe === user?.personality);

  useEffect(() => {
    const sync = () => setUser(getUser());
    window.addEventListener('tt-auth', sync);
    // The stored copy can be older than the account (a new role, a new username),
    // so refresh it once when there is a token.
    if (getToken()) api.me().then(({ user: fresh }) => saveUser(fresh)).catch(() => {});
    return () => window.removeEventListener('tt-auth', sync);
  }, []);

  return (
    <header  onMouseLeave={() => setIsLinksOpen(false)}>
      <nav className="navbar flex items-center justify-between gap-12 py-2 px-24 border-b max-[480px]:px-4">
        <Link to={'/'} className="logo">
          <img src={LOGO} alt="Logo" className="h-16 max-[480px]:h-10" />
        </Link>

        <ul className={`links flex items-center gap-6 text-xl whitespace-nowrap ${isLinksOpen ? 'active' : ''}`}>
          <li><Link to="/" onClick={() => setIsLinksOpen(false)}>{t('nav.home')}</Link></li>
          <li><Link to="/quiz" onClick={() => setIsLinksOpen(false)}>{t('nav.quiz')}</Link></li>
          <li><Link to="/destination" onClick={() => setIsLinksOpen(false)}>{t('nav.destinations')}</Link></li>
          <li><Link to="/hotels" onClick={() => setIsLinksOpen(false)}>{t('nav.hotels')}</Link></li>
          <li><Link to="/plan" onClick={() => setIsLinksOpen(false)}>{t('nav.plan')}</Link></li>
          <li><Link to="/contact" onClick={() => setIsLinksOpen(false)}>{t('nav.contact')}</Link></li>

          { 
            isLinksOpen && (
              <li className="flex items-center gap-4 text-2xl w-[80%] justify-evenly">
                <button onClick={() => { toggleLang(); setIsLinksOpen(false); }} className="lang-toggle font-bold p-2 bg-white border border-gray-400 rounded-lg text-nowrap cursor-pointer" title={t('nav.langTitle')}>{t('nav.lang')}</button>
                {user ? (
                  <>
                  {user.role === 'admin' && <Link to="/admin" onClick={() => setIsLinksOpen(false)} className="font-bold p-2 bg-amber-100 text-amber-900 rounded-lg text-nowrap">{t('nav.admin')}</Link>}
                  <button onClick={() => { logout(); setIsLinksOpen(false); }} className="font-bold p-2 bg-gray-300 rounded-lg text-nowrap cursor-pointer">{t('nav.logout')} ({user.username})</button>
                  </>
                ) : (
                  <>
                    <Link to="/register" onClick={() => setIsLinksOpen(false)} className="register-button font-bold p-2 bg-gray-300 rounded-lg transition-all hover:scale-105 hover:-translate-y-0.5 text-nowrap">{t('nav.signup')}</Link>
                    <Link to="/login" onClick={() => setIsLinksOpen(false)} className="login-button font-bold  p-2 text-gray-700 bg-amber-300 rounded-lg transition-all hover:scale-105 hover:-translate-y-0.5 text-nowrap">{t('nav.login')}</Link>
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
              {user.role === 'admin' && (
                <Link to="/admin" className="admin-link font-bold p-2 bg-amber-100 text-amber-900 rounded-lg text-nowrap">{t('nav.admin')}</Link>
              )}
              <button onClick={toggleLang} className="lang-toggle font-bold p-2 bg-white border border-gray-400 rounded-lg transition-all hover:scale-105 hover:-translate-y-0.5 text-nowrap cursor-pointer" title={t('nav.langTitle')}>{t('nav.lang')}</button>
              {persona && <span className="hidden min-[1400px]:inline-block whitespace-nowrap text-xs font-bold px-2 py-1 rounded-full bg-amber-100 text-amber-800" title="Your traveler type from the quiz">{personaName(persona, lang)}</span>}
              <button onClick={logout} className="font-bold p-2 bg-gray-300 rounded-lg transition-all hover:scale-105 hover:-translate-y-0.5 text-nowrap cursor-pointer">{t('nav.logout')}</button>
            </>
          ) : (
            <>
              <button onClick={toggleLang} className="lang-toggle font-bold p-2 bg-white border border-gray-400 rounded-lg transition-all hover:scale-105 hover:-translate-y-0.5 text-nowrap cursor-pointer" title={t('nav.langTitle')}>{t('nav.lang')}</button>
              <Link to="/register" className="register-button font-bold p-2 bg-gray-300 rounded-lg transition-all hover:scale-105 hover:-translate-y-0.5 text-nowrap">{t('nav.signup')}</Link>
              <Link to="/login" className="login-button font-bold  p-2 text-gray-700 bg-amber-300 rounded-lg transition-all hover:scale-105 hover:-translate-y-0.5 text-nowrap">{t('nav.login')}</Link>
            </>
          )}
        </div>

        <div className="nav_togeler">
          <button
            className="p-2 bg-gray-300 rounded-lg transition-all hover:scale-105 hover:-translate-y-0.5"
            onClick={() => setIsLinksOpen(!isLinksOpen)}
          >
            {isLinksOpen ? t('nav.close') : t('nav.menu')}
          </button>
        </div>
      </nav>
    </header>
  )
}

export default Navbar