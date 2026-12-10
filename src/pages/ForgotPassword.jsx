import { useState } from 'react'
import { Link } from 'react-router-dom'
import usePageTitle from '../hooks/usePageTitle'
import { api } from '../api'
import { useLang } from '../i18n/useLang.js'
import { errorText } from '../i18n/errors.js'

const box = 'bg-gray-50 flex items-center justify-center min-h-[calc(100vh-81px)] max-[1090px]:min-h-[calc(100vh-125px)]'

function ForgotPassword() {
  const { lang, t } = useLang()
  usePageTitle(t('forgot.title'))
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      setResult(await api.forgotPassword({ email }))
    } catch (err) {
      setError(errorText(err, lang))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={box}>
      <form onSubmit={handleSubmit} className='bg-white p-8 rounded-lg shadow-lg w-150 max-[764px]:w-[90%]'>
        <h2 className='text-2xl font-bold mb-2'>{t('forgot.title')}</h2>
        <p className='text-gray-600 mb-4'>{t('forgot.intro')}</p>

        {!result && (
          <>
            <div className='mb-4'>
              <label htmlFor="email" className='block text-gray-700 font-medium mb-2'>{t('register.email')}</label>
              <input type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} required dir="ltr" className='w-full border border-gray-300 rounded-lg py-2 px-4 focus:outline-none focus:ring-2 focus:ring-amber-400' />
            </div>
            {error && <p className='text-red-600 mb-3'>{error}</p>}
            <button type="submit" disabled={loading} className='btn-primary'>{loading ? t('forgot.sending') : t('forgot.send')}</button>
          </>
        )}

        {result && (
          <>
            <p className='text-gray-700 mb-3'>{t('forgot.sent')}</p>
            {result.emailSent === false && !result.resetUrl && (
              <p className='mb-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-gray-700'>{t('forgot.mailFailed')}</p>
            )}
            {result.resetUrl && (
              <p className='mb-3'>
                <Link to={result.resetUrl.replace(/^https?:\/\/[^/]+/, '')} className='font-bold underline'>{t('forgot.openLink')}</Link>
              </p>
            )}
          </>
        )}

        <p className='mt-4 text-gray-600'>
          <Link to='/login' className='font-bold underline'>{t('forgot.backToLogin')}</Link>
        </p>
      </form>
    </div>
  )
}

export default ForgotPassword
