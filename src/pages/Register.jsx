import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import PasswordInput from '../components/PasswordInput'
import usePageTitle from '../hooks/usePageTitle'
import { api, saveSession, getPendingPersona, clearPendingPersona } from '../api'
import personas, { personaName } from '../assets/data/personas'
import { useLang } from '../i18n/useLang.js'
import { errorText } from '../i18n/errors.js'

function Register() {
  const { lang, t } = useLang()
  usePageTitle(t('register.title'))
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', email: '', password: '' })
  const [step, setStep] = useState('form') // form -> code
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(false)
  // A quiz result taken as a guest, saved to the new account.
  const [pendingPersona] = useState(getPendingPersona())
  const pendingPersonaData = Object.values(personas).find(p => p.vibe === pendingPersona)
  const pendingName = pendingPersonaData && personaName(pendingPersonaData, lang)

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  const run = async (fn) => {
    setError('')
    setInfo('')
    setLoading(true)
    try {
      await fn()
    } catch (err) {
      setError(errorText(err, lang))
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = (e) => {
    e.preventDefault()
    run(async () => {
      const res = await api.register({ ...form, ...(pendingPersona ? { personality: pendingPersona } : {}) })
      setStep('code')
      setInfo(t('register.sentInfo'))
      setNote(res.code ? t('register.debugCode', { code: res.code }) : res.emailSent === false ? t('register.mailFailed') : '')
    })
  }

  const handleVerify = (e) => {
    e.preventDefault()
    run(async () => {
      const { token, user } = await api.verify({ email: form.email, code })
      saveSession(token, user)
      clearPendingPersona()
      navigate(pendingPersona ? `/destination?persona=${pendingPersona}` : '/')
    })
  }

  const resend = () => run(async () => {
    const res = await api.resendCode({ email: form.email })
    setInfo(t('register.resentInfo'))
    setNote(res.code ? t('register.debugCode', { code: res.code }) : res.emailSent === false ? t('register.mailFailed') : '')
  })

  const box = 'register bg-gray-50 flex items-center justify-center h-[calc(100vh-81px)] max-[1090px]:h-[calc(100vh-125px)]'

  if (step === 'code') {
    return (
      <div className={box}>
        <form onSubmit={handleVerify} className='bg-white p-8 rounded-lg shadow-lg w-150 max-[764px]:w-[90%]'>
          <h2 className='text-2xl font-bold mb-4'>{t('register.verifyTitle')}</h2>
          {info && <p className='text-gray-700 mb-3'>{info}</p>}
          {note && <p className='mb-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-gray-700'>{note}</p>}
          <div className='mb-4'>
            <label htmlFor="code" className='block text-gray-700 font-medium mb-2'>{t('register.code')}</label>
            <input type="text" id="code" inputMode="numeric" maxLength={6} value={code} onChange={(e) => setCode(e.target.value)} required className='w-full border border-gray-300 rounded-lg py-2 px-4 focus:outline-none focus:ring-2 focus:ring-amber-400' />
          </div>
          {error && <p className='text-red-600 mb-3'>{error}</p>}
          <div className='flex gap-3'>
            <button type="submit" disabled={loading} className='btn-primary'>{t('register.verify')}</button>
            <button type="button" onClick={resend} disabled={loading} className='btn-secondary'>{t('register.resend')}</button>
          </div>
        </form>
      </div>
    )
  }

  return (
    <div className={box}>
      <form onSubmit={handleRegister} className='bg-white p-8 rounded-lg shadow-lg w-150 max-[764px]:w-[90%]'>
        <h2 className='text-2xl font-bold mb-4'>{t('register.title')}</h2>
        {pendingName && (
          <p className='mb-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-gray-700'>
            {t('register.pendingPersona', { name: pendingName })}
          </p>
        )}
        <div className='mb-4'>
          <label htmlFor="username" className='block text-gray-700 font-medium mb-2'>{t('register.username')}</label>
          <input type="text" id="username" value={form.username} onChange={update('username')} required minLength={3} className='w-full border border-gray-300 rounded-lg py-2 px-4 focus:outline-none focus:ring-2 focus:ring-amber-400' />
        </div>
        <div className='mb-4'>
          <label htmlFor="email" className='block text-gray-700 font-medium mb-2'>{t('register.email')}</label>
          <input type="email" id="email" value={form.email} onChange={update('email')} required className='w-full border border-gray-300 rounded-lg py-2 px-4 focus:outline-none focus:ring-2 focus:ring-amber-400' />
        </div>
        <div className='mb-4'>
          <label htmlFor="password" className='block text-gray-700 font-medium mb-2'>{t('register.password')}</label>
          <PasswordInput id="password" value={form.password} onChange={update('password')} minLength={8} />
        </div>
        {error && <p className='text-red-600 mb-3'>{error}</p>}
        <button type="submit" disabled={loading} className='btn-primary'>{loading ? t('register.loading') : t('nav.signup')}</button>
        <p className='mt-4 text-gray-600'>{t('register.haveAccount')} <Link to='/login' className='font-bold underline'>{t('login.title')}</Link></p>
      </form>
    </div>
  )
}

export default Register
