import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import PasswordInput from '../components/PasswordInput'
import usePageTitle from '../hooks/usePageTitle'
import { api, saveSession, getPendingPersona, clearPendingPersona } from '../api'
import personas from '../assets/data/personas'

function Register() {
  usePageTitle('Sign up')
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', email: '', password: '' })
  const [step, setStep] = useState('form') // form -> code
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [loading, setLoading] = useState(false)
  // A quiz result taken as a guest, saved to the new account.
  const [pendingPersona] = useState(getPendingPersona())
  const pendingName = Object.values(personas).find(p => p.vibe === pendingPersona)?.name

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  const run = async (fn) => {
    setError('')
    setInfo('')
    setLoading(true)
    try {
      await fn()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = (e) => {
    e.preventDefault()
    run(async () => {
      await api.register({ ...form, ...(pendingPersona ? { personality: pendingPersona } : {}) })
      setStep('code')
      setInfo('We sent a 6 digit code to your email. It expires in 10 minutes.')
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
    await api.resendCode({ email: form.email })
    setInfo('A new code was sent.')
  })

  const box = 'register bg-gray-50 flex items-center justify-center h-[calc(100vh-81px)] max-[1090px]:h-[calc(100vh-125px)]'

  if (step === 'code') {
    return (
      <div className={box}>
        <form onSubmit={handleVerify} className='bg-white p-8 rounded-lg shadow-lg w-150 max-[764px]:w-[90%]'>
          <h2 className='text-2xl font-bold mb-4'>Verify your email</h2>
          {info && <p className='text-gray-700 mb-3'>{info}</p>}
          <div className='mb-4'>
            <label htmlFor="code" className='block text-gray-700 font-medium mb-2'>Code</label>
            <input type="text" id="code" inputMode="numeric" maxLength={6} value={code} onChange={(e) => setCode(e.target.value)} required className='w-full border border-gray-300 rounded-lg py-2 px-4 focus:outline-none focus:ring-2 focus:ring-amber-400' />
          </div>
          {error && <p className='text-red-600 mb-3'>{error}</p>}
          <div className='flex gap-3'>
            <button type="submit" disabled={loading} className='btn-primary'>Verify</button>
            <button type="button" onClick={resend} disabled={loading} className='btn-secondary'>Resend code</button>
          </div>
        </form>
      </div>
    )
  }

  return (
    <div className={box}>
      <form onSubmit={handleRegister} className='bg-white p-8 rounded-lg shadow-lg w-150 max-[764px]:w-[90%]'>
        <h2 className='text-2xl font-bold mb-4'>Sign up</h2>
        {pendingName && (
          <p className='mb-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-gray-700'>
            We will save your <strong>{pendingName}</strong> traveler result from the quiz to this account.
          </p>
        )}
        <div className='mb-4'>
          <label htmlFor="username" className='block text-gray-700 font-medium mb-2'>Username</label>
          <input type="text" id="username" value={form.username} onChange={update('username')} required minLength={3} className='w-full border border-gray-300 rounded-lg py-2 px-4 focus:outline-none focus:ring-2 focus:ring-amber-400' />
        </div>
        <div className='mb-4'>
          <label htmlFor="email" className='block text-gray-700 font-medium mb-2'>Email</label>
          <input type="email" id="email" value={form.email} onChange={update('email')} required className='w-full border border-gray-300 rounded-lg py-2 px-4 focus:outline-none focus:ring-2 focus:ring-amber-400' />
        </div>
        <div className='mb-4'>
          <label htmlFor="password" className='block text-gray-700 font-medium mb-2'>Password (8+ characters)</label>
          <PasswordInput id="password" value={form.password} onChange={update('password')} minLength={8} />
        </div>
        {error && <p className='text-red-600 mb-3'>{error}</p>}
        <button type="submit" disabled={loading} className='btn-primary'>{loading ? 'Please wait...' : 'Sign up'}</button>
        <p className='mt-4 text-gray-600'>Already have an account? <Link to='/login' className='font-bold underline'>Log in</Link></p>
      </form>
    </div>
  )
}

export default Register
