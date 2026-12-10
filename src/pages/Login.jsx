import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import PasswordInput from '../components/PasswordInput'
import usePageTitle from '../hooks/usePageTitle'
import { api, saveSession, saveUser, getPendingPersona, clearPendingPersona } from '../api'
import { useLang } from '../i18n/useLang.js'
import { errorText } from '../i18n/errors.js'

function Login() {
  const { t, lang } = useLang()
  usePageTitle(t('login.title'))
  const navigate = useNavigate()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { token, user } = await api.login({ identifier, password })
      saveSession(token, user)
      // A quiz taken before logging in: keep it on this account.
      const pending = getPendingPersona()
      if (pending && user.personality !== pending) {
        try {
          const { user: updated } = await api.updateMe({ personality: pending })
          saveUser(updated)
        } catch {
          // The login itself worked; the quiz result can be retaken.
        }
      }
      clearPendingPersona()
      navigate(pending ? `/destination?persona=${pending}` : '/')
    } catch (err) {
      setError(errorText(err, lang))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='login bg-gray-50 flex items-center justify-center h-[calc(100vh-81px)] max-[1090px]:h-[calc(100vh-125px)]'>
      <form onSubmit={handleSubmit} className='bg-white p-8 rounded-lg shadow-lg w-150 max-[764px]:w-[90%]'>
        <h2 className='text-2xl font-bold mb-4'>{t('login.title')}</h2>
        <div className='mb-4'>
          <label htmlFor="identifier" className='block text-gray-700 font-medium mb-2'>{t('login.identifier')}</label>
          <input type="text" id="identifier" value={identifier} onChange={(e) => setIdentifier(e.target.value)} required className='w-full border border-gray-300 rounded-lg py-2 px-4 focus:outline-none focus:ring-2 focus:ring-amber-400' />
        </div>
        <div className='mb-4'>
          <label htmlFor="password" className='block text-gray-700 font-medium mb-2'>{t('login.password')}</label>
          <PasswordInput id="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        {error && <p className='text-red-600 mb-3'>{error}</p>}
        <button type="submit" disabled={loading} className='btn-primary'>{loading ? t('login.loading') : t('login.title')}</button>
        <p className='mt-3'><Link to='/forgot-password' className='text-sm underline text-blue-700'>{t('login.forgot')}</Link></p>
        <p className='mt-4 text-gray-600'>{t('login.noAccount')} <Link to='/register' className='font-bold underline'>{t('nav.signup')}</Link></p>
      </form>
    </div>
  )
}

export default Login
