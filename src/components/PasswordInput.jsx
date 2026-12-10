import { useState } from 'react'
import { useLang } from '../i18n/useLang.js'

const inputClass = 'w-full border border-gray-300 rounded-lg py-2 pl-4 pr-20 focus:outline-none focus:ring-2 focus:ring-amber-400'

// Password field with a show/hide button.
function PasswordInput({ id, value, onChange, minLength, required = true }) {
  const { t } = useLang()
  const [show, setShow] = useState(false)
  return (
    <div className='relative'>
      <input type={show ? 'text' : 'password'} id={id} value={value} onChange={onChange} required={required} minLength={minLength} className={inputClass} />
      <button
        type="button"
        onClick={() => setShow(s => !s)}
        aria-label={show ? t('auth.hidePassword') : t('auth.showPassword')}
        className='absolute right-2 top-1/2 -translate-y-1/2 text-sm font-bold text-gray-600 hover:text-gray-900 px-2 py-1 cursor-pointer'
      >
        {show ? t('auth.hide') : t('auth.show')}
      </button>
    </div>
  )
}

export default PasswordInput
