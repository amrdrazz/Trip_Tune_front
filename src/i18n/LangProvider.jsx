import { useEffect, useMemo, useState } from 'react'
import { LANG_KEY, dictionaries } from './dictionary.js'
import { LangContext, readLang } from './useLang.js'

// Holds the chosen language, sets <html lang> and <html dir>, and gives pages a t() function.
export function LangProvider({ children }) {
  const [lang, setLangState] = useState(readLang)

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try {
      localStorage.setItem(LANG_KEY, lang)
    } catch {
      // Private mode: the language just will not be remembered.
    }
  }, [lang])

  const value = useMemo(() => {
    const dict = dictionaries[lang]
    const t = (key, vars) => {
      const text = dict[key] ?? dictionaries.en[key] ?? key
      return vars ? text.replace(/\{(\w+)\}/g, (_, name) => (vars[name] ?? '')) : text
    }
    return {
      lang,
      dir: lang === 'ar' ? 'rtl' : 'ltr',
      setLang: (next) => setLangState(next === 'ar' ? 'ar' : 'en'),
      toggleLang: () => setLangState((prev) => (prev === 'ar' ? 'en' : 'ar')),
      t,
    }
  }, [lang])

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

export default LangProvider
