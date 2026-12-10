// The language context and the hook the pages use. Kept out of the component file
// so that file only exports a component.
import { createContext, useContext } from 'react'
import { LANG_KEY } from './dictionary.js'

export const LangContext = createContext(null)

export const readLang = () => {
  try {
    return localStorage.getItem(LANG_KEY) === 'ar' ? 'ar' : 'en'
  } catch {
    return 'en'
  }
}

export function useLang() {
  const ctx = useContext(LangContext)
  if (!ctx) throw new Error('useLang must be used inside LangProvider')
  return ctx
}
