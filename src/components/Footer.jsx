import { Link } from 'react-router-dom'
import { useLang } from '../i18n/useLang.js'

function Footer() {
  const { t } = useLang()
  return (
    <footer className="bg-gray-900 text-gray-300 mt-12">
      <div className="w-[90%] max-w-5xl m-auto py-8 flex flex-wrap items-start justify-between gap-6">
        <div>
          <p className="text-white text-xl font-bold mb-1">Trip Tune</p>
          <p className="text-sm max-w-xs">{t('footer.tagline')}</p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
          <Link to="/quiz" className="hover:text-white">{t('nav.quiz')}</Link>
          <Link to="/destination" className="hover:text-white">{t('nav.destinations')}</Link>
          <Link to="/hotels" className="hover:text-white">{t('nav.hotels')}</Link>
          <Link to="/plan" className="hover:text-white">{t('nav.plan')}</Link>
          <Link to="/contact" className="hover:text-white">{t('nav.contact')}</Link>
        </nav>
      </div>
      <p className="text-center text-xs text-gray-500 pb-6">{t('footer.rights', { year: new Date().getFullYear() })}</p>
    </footer>
  )
}

export default Footer
