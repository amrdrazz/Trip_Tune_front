import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, saveSession } from '../api'

function Login() {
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
      navigate('/')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='login bg-gray-50 flex items-center justify-center h-[calc(100vh-81px)] max-[1090px]:h-[calc(100vh-125px)]'>
      <form onSubmit={handleSubmit} className='bg-white p-8 rounded-lg shadow-lg w-150 max-[764px]:w-[90%]'>
        <h2 className='text-2xl font-bold mb-4'>Login Page</h2>
        <div className='mb-4'>
          <label htmlFor="identifier" className='block text-gray-700 font-medium mb-2'>Email or username</label>
          <input type="text" id="identifier" value={identifier} onChange={(e) => setIdentifier(e.target.value)} required className='w-full border border-gray-300 rounded-lg py-2 px-4 focus:outline-none focus:ring-2 focus:ring-blue-500' />
        </div>
        <div className='mb-4'>
          <label htmlFor="password" className='block text-gray-700 font-medium mb-2'>Password</label>
          <input type="password" id="password" value={password} onChange={(e) => setPassword(e.target.value)} required className='w-full border border-gray-300 rounded-lg py-2 px-4 focus:outline-none focus:ring-2 focus:ring-blue-500' />
        </div>
        {error && <p className='text-red-600 mb-3'>{error}</p>}
        <button type="submit" disabled={loading} className='bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg transition-all disabled:opacity-60'>{loading ? 'Logging in...' : 'Login'}</button>
      </form>
    </div>
  )
}

export default Login
