import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api, getToken, saveUser } from '../api'
import usePageTitle from '../hooks/usePageTitle'
import { useLang } from '../i18n/useLang.js'
import { errorText } from '../i18n/errors.js'
import personas, { personaName } from '../assets/data/personas'

const VIBES = Object.values(personas)
const inputCls = 'border border-gray-400 rounded-lg p-2 text-base font-normal'
const blankPlace = { title: '', titleAr: '', about: '', aboutAr: '', city: '', images: [''], tags: '', rating: '', vibe: '' }
const MAX_PHOTOS = 6
const blankHotel = { name: '', nameAr: '', about: '', aboutAr: '', city: '', image: '', priceText: '', rating: '' }

const toNumber = (v) => (v === '' || v === null || v === undefined ? undefined : Number(v))
const toList = (v) => v.split(',').map((s) => s.trim()).filter(Boolean)

function Field({ label, children }) {
  return (
    <label className="flex flex-col gap-1 text-sm font-bold text-gray-700">
      <span>{label}</span>
      {children}
    </label>
  )
}

function Admin() {
  const { t, lang } = useLang()
  usePageTitle(t('admin.title'))
  const navigate = useNavigate()
  const [gate, setGate] = useState('checking')
  const [tab, setTab] = useState('overview')
  const [stats, setStats] = useState(null)
  const [newest, setNewest] = useState([])
  const [places, setPlaces] = useState([])
  const [hotels, setHotels] = useState([])
  const [cities, setCities] = useState([])
  const [placeForm, setPlaceForm] = useState(blankPlace)
  const [hotelForm, setHotelForm] = useState(blankHotel)
  const [editingPlace, setEditingPlace] = useState(null)
  const [editingHotel, setEditingHotel] = useState(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!getToken()) { navigate('/login'); return }
    api.me()
      .then(({ user }) => {
        saveUser(user)
        setGate(user.role === 'admin' ? 'ok' : 'denied')
      })
      .catch(() => navigate('/login'))
  }, [navigate])

  const refresh = async () => {
    const [s, p, h, c] = await Promise.all([api.admin.stats(), api.places(), api.hotels(), api.planCities()])
    setStats(s.stats)
    setNewest(s.newestUsers || [])
    setPlaces(p)
    setHotels(h)
    setCities(c || [])
  }

  useEffect(() => {
    if (gate !== 'ok') return
    refresh().catch((e) => setError(errorText(e, lang)))
  }, [gate])

  const done = (msg) => { setMessage(msg); setError(''); refresh().catch(() => {}) }

  const submitPlace = async (e) => {
    e.preventDefault()
    setBusy(true); setError(''); setMessage('')
    const body = {
      title: placeForm.title.trim(),
      titleAr: placeForm.titleAr.trim() || undefined,
      about: placeForm.about.trim() || undefined,
      aboutAr: placeForm.aboutAr.trim() || undefined,
      city: placeForm.city.trim(),
      images: placeForm.images.map((u) => u.trim()).filter(Boolean),
      rating: toNumber(placeForm.rating),
      tags: toList(placeForm.tags),
      vibe: placeForm.vibe || undefined,
    }
    try {
      if (editingPlace) { await api.admin.updatePlace(editingPlace, body); setEditingPlace(null); setPlaceForm(blankPlace); done(t('admin.placeUpdated')) }
      else { await api.admin.createPlace(body); setPlaceForm(blankPlace); done(t('admin.placeAdded')) }
    } catch (err) { setError(errorText(err, lang)) } finally { setBusy(false) }
  }

  const submitHotel = async (e) => {
    e.preventDefault()
    setBusy(true); setError(''); setMessage('')
    const body = {
      name: hotelForm.name.trim(),
      nameAr: hotelForm.nameAr.trim() || undefined,
      about: hotelForm.about.trim() || undefined,
      aboutAr: hotelForm.aboutAr.trim() || undefined,
      city: hotelForm.city.trim(),
      image: hotelForm.image.trim(),
      priceText: hotelForm.priceText.trim() || undefined,
      rating: toNumber(hotelForm.rating),
    }
    try {
      if (editingHotel) { await api.admin.updateHotel(editingHotel, body); setEditingHotel(null); setHotelForm(blankHotel); done(t('admin.hotelUpdated')) }
      else { await api.admin.createHotel(body); setHotelForm(blankHotel); done(t('admin.hotelAdded')) }
    } catch (err) { setError(errorText(err, lang)) } finally { setBusy(false) }
  }

  const startEditPlace = (p) => {
    setEditingPlace(p.id)
    setPlaceForm({
      title: p.title || '', titleAr: p.titleAr || '', about: p.about || '', aboutAr: p.aboutAr || '',
      city: p.city || '', images: p.images && p.images.length ? p.images : [''], tags: (p.tags || []).join(', '),
      rating: p.rating ?? '', vibe: p.vibe || '',
    })
    setTab('places'); setMessage(''); setError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const startEditHotel = (h) => {
    setEditingHotel(h.id)
    setHotelForm({
      name: h.name || '', nameAr: h.nameAr || '', about: h.about || '', aboutAr: h.aboutAr || '',
      city: h.city || '', image: (h.images && h.images[0]) || '', priceText: h.priceText || '',
      rating: h.rating ?? '',
    })
    setTab('hotels'); setMessage(''); setError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const removePlace = async (p) => {
    if (!window.confirm(t('admin.confirmDelete', { name: p.title }))) return
    try { await api.admin.deletePlace(p.id); if (editingPlace === p.id) { setEditingPlace(null); setPlaceForm(blankPlace) } done(t('admin.placeDeleted')) }
    catch (err) { setError(errorText(err, lang)) }
  }

  const removeHotel = async (h) => {
    if (!window.confirm(t('admin.confirmDelete', { name: h.name }))) return
    try { await api.admin.deleteHotel(h.id); if (editingHotel === h.id) { setEditingHotel(null); setHotelForm(blankHotel) } done(t('admin.hotelDeleted')) }
    catch (err) { setError(errorText(err, lang)) }
  }

  if (gate === 'checking') return <p className="text-center my-12 text-lg">{t('admin.checking')}</p>

  if (gate === 'denied') {
    return (
      <div className="max-w-xl mx-auto my-12 px-4 text-center">
        <h1 className="text-3xl font-bold mb-3">{t('admin.only')}</h1>
        <Link to="/" className="btn-primary inline-block">{t('admin.backHome')}</Link>
      </div>
    )
  }

  const statCards = stats
    ? [
        [t('admin.stat.users'), stats.users],
        [t('admin.stat.verified'), stats.verifiedUsers],
        [t('admin.stat.places'), stats.places],
        [t('admin.stat.hotels'), stats.hotels],
        [t('admin.stat.plans'), stats.plans],
        [t('admin.stat.plansWeek'), stats.plansThisWeek],
      ]
    : []

  const tabs = [
    ['overview', t('admin.tab.overview')],
    ['places', t('admin.tab.places')],
    ['hotels', t('admin.tab.hotels')],
  ]

  return (
    <div className="admin max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">{t('admin.title')}</h1>

      <div className="flex flex-wrap gap-3 mb-6">
        {tabs.map(([key, label]) => (
          <button
            key={key}
            onClick={() => { setTab(key); setMessage(''); setError('') }}
            className={key === tab ? 'btn-primary' : 'btn-secondary'}
          >
            {label}
          </button>
        ))}
      </div>

      {message && <p className="mb-4 p-3 rounded-lg bg-green-100 text-green-900 font-bold">{message}</p>}
      {error && <p className="mb-4 p-3 rounded-lg bg-red-100 text-red-900 font-bold">{error}</p>}

      {tab === 'overview' && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
            {statCards.map(([label, value]) => (
              <div key={label} className="border border-gray-300 rounded-xl p-4 bg-white shadow-sm">
                <p className="text-sm font-bold text-gray-500">{label}</p>
                <p className="text-3xl font-bold">{value}</p>
              </div>
            ))}
          </div>
          <h2 className="text-xl font-bold mb-3">{t('admin.newest')}</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-start border border-gray-300 rounded-lg">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-2 text-start">{t('admin.col.user')}</th>
                  <th className="p-2 text-start">{t('admin.col.email')}</th>
                  <th className="p-2 text-start">{t('admin.col.joined')}</th>
                </tr>
              </thead>
              <tbody>
                {newest.map((u) => (
                  <tr key={u._id} className="border-t border-gray-200">
                    <td className="p-2 font-bold">{u.username}</td>
                    <td className="p-2 break-all">{u.email}</td>
                    <td className="p-2 whitespace-nowrap">{new Date(u.createdAt).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === 'places' && (
        <>
          <form onSubmit={submitPlace} className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8 border border-gray-300 rounded-xl p-4 bg-white">
            <h2 className="md:col-span-2 text-xl font-bold">{editingPlace ? t('admin.editPlace') : t('admin.addPlace')}</h2>
            <Field label={t('admin.titleEn')}><input required className={inputCls} value={placeForm.title} onChange={(e) => setPlaceForm({ ...placeForm, title: e.target.value })} /></Field>
            <Field label={t('admin.titleAr')}><input dir="rtl" className={inputCls} value={placeForm.titleAr} onChange={(e) => setPlaceForm({ ...placeForm, titleAr: e.target.value })} /></Field>
            <Field label={t('admin.aboutEn')}><textarea rows={3} className={inputCls} value={placeForm.about} onChange={(e) => setPlaceForm({ ...placeForm, about: e.target.value })} /></Field>
            <Field label={t('admin.aboutAr')}><textarea rows={3} dir="rtl" className={inputCls} value={placeForm.aboutAr} onChange={(e) => setPlaceForm({ ...placeForm, aboutAr: e.target.value })} /></Field>
            <Field label={t('admin.city')}>
              <input required list="admin-cities" className={inputCls} value={placeForm.city} onChange={(e) => setPlaceForm({ ...placeForm, city: e.target.value })} />
            </Field>
            <div className="flex flex-col gap-1 text-sm font-bold text-gray-700 md:col-span-2">
              <span>{t('admin.images')}</span>
              <div className="flex flex-col gap-2">
                {placeForm.images.map((url, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <input
                      type="url"
                      className={`${inputCls} flex-1`}
                      value={url}
                      placeholder="https://"
                      onChange={(e) => setPlaceForm({ ...placeForm, images: placeForm.images.map((u, j) => (j === i ? e.target.value : u)) })}
                    />
                    {i > 0 && (
                      <button type="button" className="btn-secondary" onClick={() => setPlaceForm({ ...placeForm, images: placeForm.images.filter((_, j) => j !== i) })}>
                        {t('admin.removeImage')}
                      </button>
                    )}
                  </div>
                ))}
                {placeForm.images.length < MAX_PHOTOS && (
                  <button type="button" className="btn-secondary self-start" onClick={() => setPlaceForm({ ...placeForm, images: [...placeForm.images, ''] })}>
                    {t('admin.addImage')}
                  </button>
                )}
                <span className="text-xs font-normal text-gray-500">{t('admin.imagesHint')}</span>
              </div>
            </div>
            <Field label={t('admin.tags')}><input className={inputCls} value={placeForm.tags} onChange={(e) => setPlaceForm({ ...placeForm, tags: e.target.value })} /></Field>
            <Field label={t('admin.rating')}><input type="number" min="0" max="5" step="any" className={inputCls} value={placeForm.rating} onChange={(e) => setPlaceForm({ ...placeForm, rating: e.target.value })} /></Field>
            <Field label={t('admin.vibe')}>
              <select className={inputCls} value={placeForm.vibe} onChange={(e) => setPlaceForm({ ...placeForm, vibe: e.target.value })}>
                <option value="">{t('admin.none')}</option>
                {VIBES.map((p) => <option key={p.vibe} value={p.vibe}>{personaName(p, lang)}</option>)}
              </select>
            </Field>
            <div className="flex items-end gap-3">
              <button type="submit" disabled={busy} className="btn-primary">{busy ? t('admin.saving') : t('admin.save')}</button>
              {editingPlace && (
                <button type="button" className="btn-secondary" onClick={() => { setEditingPlace(null); setPlaceForm(blankPlace) }}>{t('admin.cancel')}</button>
              )}
            </div>
          </form>

          <div className="overflow-x-auto">
            <table className="w-full text-start border border-gray-300 rounded-lg">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-2 text-start">{t('admin.col.name')}</th>
                  <th className="p-2 text-start">{t('admin.col.city')}</th>
                  <th className="p-2 text-start">{t('admin.col.rating')}</th>
                  <th className="p-2 text-start">{t('admin.col.tags')}</th>
                  <th className="p-2 text-start">{t('admin.images')}</th>
                  <th className="p-2 text-start">{t('admin.col.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {places.map((p) => (
                  <tr key={p.id} className="border-t border-gray-200 align-top">
                    <td className="p-2">
                      <p className="font-bold">{p.title}</p>
                      {p.titleAr && <p dir="rtl" className="text-gray-600">{p.titleAr}</p>}
                    </td>
                    <td className="p-2 whitespace-nowrap">{p.city}</td>
                    <td className="p-2">{p.rating ?? '-'}</td>
                    <td className="p-2 text-sm">{(p.tags || []).join(', ')}</td>
                    <td className="p-2 whitespace-nowrap">{(p.images || []).length}</td>
                    <td className="p-2 whitespace-nowrap">
                      <button className="btn-secondary me-2" onClick={() => startEditPlace(p)}>{t('admin.edit')}</button>
                      <button className="btn-secondary" onClick={() => removePlace(p)}>{t('admin.delete')}</button>
                    </td>
                  </tr>
                ))}
                {!places.length && <tr><td className="p-3" colSpan={6}>{t('admin.empty')}</td></tr>}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === 'hotels' && (
        <>
          <form onSubmit={submitHotel} className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8 border border-gray-300 rounded-xl p-4 bg-white">
            <h2 className="md:col-span-2 text-xl font-bold">{editingHotel ? t('admin.editHotel') : t('admin.addHotel')}</h2>
            <Field label={t('admin.titleEn')}><input required className={inputCls} value={hotelForm.name} onChange={(e) => setHotelForm({ ...hotelForm, name: e.target.value })} /></Field>
            <Field label={t('admin.titleAr')}><input dir="rtl" className={inputCls} value={hotelForm.nameAr} onChange={(e) => setHotelForm({ ...hotelForm, nameAr: e.target.value })} /></Field>
            <Field label={t('admin.aboutEn')}><textarea rows={3} className={inputCls} value={hotelForm.about} onChange={(e) => setHotelForm({ ...hotelForm, about: e.target.value })} /></Field>
            <Field label={t('admin.aboutAr')}><textarea rows={3} dir="rtl" className={inputCls} value={hotelForm.aboutAr} onChange={(e) => setHotelForm({ ...hotelForm, aboutAr: e.target.value })} /></Field>
            <Field label={t('admin.city')}>
              <input required list="admin-cities" className={inputCls} value={hotelForm.city} onChange={(e) => setHotelForm({ ...hotelForm, city: e.target.value })} />
            </Field>
            <Field label={t('admin.image')}><input type="url" className={inputCls} value={hotelForm.image} onChange={(e) => setHotelForm({ ...hotelForm, image: e.target.value })} placeholder="https://" /></Field>
            <Field label={t('admin.price')}><input className={inputCls} value={hotelForm.priceText} onChange={(e) => setHotelForm({ ...hotelForm, priceText: e.target.value })} /></Field>
            <Field label={t('admin.rating')}><input type="number" min="0" max="5" step="any" className={inputCls} value={hotelForm.rating} onChange={(e) => setHotelForm({ ...hotelForm, rating: e.target.value })} /></Field>
            <div className="flex items-end gap-3">
              <button type="submit" disabled={busy} className="btn-primary">{busy ? t('admin.saving') : t('admin.save')}</button>
              {editingHotel && (
                <button type="button" className="btn-secondary" onClick={() => { setEditingHotel(null); setHotelForm(blankHotel) }}>{t('admin.cancel')}</button>
              )}
            </div>
          </form>

          <div className="overflow-x-auto">
            <table className="w-full text-start border border-gray-300 rounded-lg">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-2 text-start">{t('admin.col.name')}</th>
                  <th className="p-2 text-start">{t('admin.col.city')}</th>
                  <th className="p-2 text-start">{t('admin.col.rating')}</th>
                  <th className="p-2 text-start">{t('admin.price')}</th>
                  <th className="p-2 text-start">{t('admin.col.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {hotels.map((h) => (
                  <tr key={h.id} className="border-t border-gray-200 align-top">
                    <td className="p-2">
                      <p className="font-bold">{h.name}</p>
                      {h.nameAr && <p dir="rtl" className="text-gray-600">{h.nameAr}</p>}
                    </td>
                    <td className="p-2 whitespace-nowrap">{h.city}</td>
                    <td className="p-2">{h.rating ?? '-'}</td>
                    <td className="p-2 whitespace-nowrap">{h.priceText || '-'}</td>
                    <td className="p-2 whitespace-nowrap">
                      <button className="btn-secondary me-2" onClick={() => startEditHotel(h)}>{t('admin.edit')}</button>
                      <button className="btn-secondary" onClick={() => removeHotel(h)}>{t('admin.delete')}</button>
                    </td>
                  </tr>
                ))}
                {!hotels.length && <tr><td className="p-3" colSpan={5}>{t('admin.empty')}</td></tr>}
              </tbody>
            </table>
          </div>
        </>
      )}

      <datalist id="admin-cities">
        {cities.map((c) => <option key={c} value={c} />)}
      </datalist>
    </div>
  )
}

export default Admin
