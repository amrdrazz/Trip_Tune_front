// Arabic (MSA) support for the shell and the quiz.
// Two languages, one dictionary, and the page direction follows the chosen language.
import { createContext, useContext, useEffect, useMemo, useState } from 'react'

export const LANG_KEY = 'tt_lang'

const en = {
  'nav.home': 'Home',
  'nav.quiz': 'Quiz',
  'nav.destinations': 'Destinations',
  'nav.hotels': 'Hotels',
  'nav.plan': 'AI Plan',
  'nav.contact': 'Contact',
  'nav.signup': 'Sign up',
  'nav.login': 'Log in',
  'nav.logout': 'Log out',
  'nav.menu': 'Menu',
  'nav.close': 'Close',
  'nav.lang': 'العربية',
  'nav.langTitle': 'Switch to Arabic',

  'footer.tagline': 'Find places and hotels in Egypt that match your travel style.',
  'footer.rights': '© {year} Trip Tune',

  'title.quiz': 'Quiz',

  'quiz.progress': 'You answered {answered} out of {total} questions',
  'quiz.previous': 'Previous',
  'quiz.next': 'Next',
  'quiz.finish': 'Finish',
  'quiz.answerAll': 'Please answer all questions before proceeding.',

  'result.eyebrow': 'Your quiz result',
  'result.single': 'You are a {name} traveler',
  'result.mix': 'You are a mix: {names}',
  'result.saving': 'Saving your result to your account...',
  'result.saved': 'Saved to your account, so your places and plans match it from now on.',
  'result.saveError': 'We could not save your result this time. It still works for this visit.',
  'result.keepTitle': 'Keep your result',
  'result.keepText': 'Sign up and we save your {name} traveler type to your account, so your places and plans match it next time.',
  'result.seePlaces': 'See {name} places',
  'result.retake': 'Retake quiz',
}

const ar = {
  'nav.home': 'الرئيسية',
  'nav.quiz': 'الاختبار',
  'nav.destinations': 'الأماكن',
  'nav.hotels': 'الفنادق',
  'nav.plan': 'خطة الرحلة',
  'nav.contact': 'اتصل بنا',
  'nav.signup': 'إنشاء حساب',
  'nav.login': 'تسجيل الدخول',
  'nav.logout': 'تسجيل الخروج',
  'nav.menu': 'القائمة',
  'nav.close': 'إغلاق',
  'nav.lang': 'English',
  'nav.langTitle': 'التبديل إلى الإنجليزية',

  'footer.tagline': 'اكتشف أماكن وفنادق في مصر تناسب أسلوب سفرك.',
  'footer.rights': '© {year} تريب تيون',

  'title.quiz': 'الاختبار',

  'quiz.progress': 'أجبت عن {answered} من {total} سؤالًا',
  'quiz.previous': 'السابق',
  'quiz.next': 'التالي',
  'quiz.finish': 'إنهاء',
  'quiz.answerAll': 'من فضلك أجب عن كل الأسئلة قبل المتابعة.',

  'result.eyebrow': 'نتيجة الاختبار',
  'result.single': 'أنت مسافر من النوع {name}',
  'result.mix': 'أنت مزيج من: {names}',
  'result.saving': 'جارٍ حفظ نتيجتك في حسابك...',
  'result.saved': 'تم الحفظ في حسابك، فأصبحت الأماكن والخطط مطابقة له من الآن.',
  'result.saveError': 'لم نتمكن من حفظ نتيجتك هذه المرة، لكنها تعمل في هذه الزيارة.',
  'result.keepTitle': 'احتفظ بنتيجتك',
  'result.keepText': 'أنشئ حسابًا لنحفظ نوعك {name} في حسابك، فتصبح الأماكن والخطط مطابقة له في المرة القادمة.',
  'result.seePlaces': 'شاهد أماكن {name}',
  'result.retake': 'أعد الاختبار',
}

const dictionaries = { en, ar }

const LangContext = createContext(null)

const readLang = () => {
  try {
    const saved = localStorage.getItem(LANG_KEY)
    return saved === 'ar' ? 'ar' : 'en'
  } catch {
    return 'en'
  }
}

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
      const text = dict[key] ?? en[key] ?? key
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

export function useLang() {
  const ctx = useContext(LangContext)
  if (!ctx) throw new Error('useLang must be used inside LangProvider')
  return ctx
}

export default LangProvider
