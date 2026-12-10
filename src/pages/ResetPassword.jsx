import { useState } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import PasswordInput from '../components/PasswordInput'
import usePageTitle from '../hooks/usePageTitle'
import { api, saveSession, clearPendingPersona } from '../api'
import { useLang } from '../i18n/useLang.js'
import { errorText } from '../i18n/errors.js'

const box = 'bg-gray-50 flex items-center justify-center min-h-[calc(100vh-81px)] max-[1090px]:min-h-[calc(100vh-125px)]'

function ResetPassword() {
  const { lang, t } = useLang()
  usePageTitle(t('reset.title'))
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const token = params.get('token') || ''
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (password !== confirm) {
      setError(t('reset.mismatch'))
      return
    }
    setLoading(true)
    try {
      const { token: jwt, user } = await api.resetPassword({ token, password })
      saveSession(jwt, user)
      clearPendingPersona()
      navigate('/')
    } catch (err) {
      setError(errorText(err, lang))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={box}>
      <form onSubmit={handleSubmit} className='bg-white p-8 rounded-lg shadow-lg w-150 max-[764px]:w-[90%]'>
        <h2 className='text-2xl font-bold mb-2'>{t('reset.title')}</h2>
        <p className='text-gray-600 mb-4'>{t('reset.intro')}</p>

        {!token && <p className='mb-3 rounded-lg border border-red-300 bg-red-50 p-3 text-gray-700'>{t('reset.missingToken')}</p>}

        <div className='mb-4'>
          <label htmlFor="password" className='block text-gray-700 font-medium mb-2'>{t('reset.password')}</label>
          <PasswordInput id="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} />
        </div>
        <div className='mb-4'>
          <label htmlFor="confirm" className='block text-gray-700 font-medium mb-2'>{t('reset.confirm')}</label>
          <PasswordInput id="confirm" value={confirm} onChange={(e) => setConfirm(e.target.value)} minLength={8} />
        </div>
        {error && <p className='text-red-600 mb-3'>{error}</p>}
        <button type="submit" disabled={loading || !token} className='btn-primary'>{loading ? t('reset.saving') : t('reset.save')}</button>
        <p className='mt-4 text-gray-600'>
          <Link to='/forgot-password' className='font-bold underline'>{t('forgot.title')}</Link>
        </p>
      </form>
    </div>
  )
}

export default ResetPassword
