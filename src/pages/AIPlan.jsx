import { useState, useEffect } from 'react'
import Skeleton from 'react-loading-skeleton'
import 'react-loading-skeleton/dist/skeleton.css'
import { api, getToken } from '../api'
import usePageTitle from '../hooks/usePageTitle'
import { useLang } from '../i18n/useLang.js'
import { errorText } from '../i18n/errors.js'
import { localizePlan, localizePlace, cityName, areaName } from '../i18n/localize.js'

// Each interest chip sends a few tags that exist in the places data.
const interestOptions = [
  { value: 'history', labelKey: 'plan.interest.history', tags: ['History', 'Ancient Egypt'] },
  { value: 'culture', labelKey: 'plan.interest.culture', tags: ['Culture', 'Art'] },
  { value: 'leisure', labelKey: 'plan.interest.leisure', tags: ['Beach', 'Relaxation', 'Resort'] },
  { value: 'adventure', labelKey: 'plan.interest.adventure', tags: ['Desert', 'Hiking', 'Diving'] }
]

const budgetLabels = { low: 'plan.budgetLow', medium: 'plan.budgetMedium', high: 'plan.budgetHigh' }

const slotInfo = {
  morning: { labelKey: 'plan.morning', icon: '🌅' },
  afternoon: { labelKey: 'plan.afternoon', icon: '☀️' },
  evening: { labelKey: 'plan.evening', icon: '🌙' }
}

function Photo({ src, alt, className }) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) {
    return <div className={`${className} bg-gradient-to-br from-amber-200 to-amber-500`} />
  }
  return <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className={`${className} object-cover`} />
}

function AIPlan() {
  const { t, lang } = useLang()
  usePageTitle(t('plan.title'))

  // 1 day / 2 days / 3 days, and the Arabic forms يوم واحد / يومان / 3 أيام.
  const dayLabel = (n) => (n === 1 ? t('plan.dayOne') : n === 2 ? t('plan.dayTwo') : t('plan.dayMany', { n }))
  const [citiesLoading, setCitiesLoading] = useState(true)
  const [cities, setCities] = useState([])
  const [city, setCity] = useState('')
  const [days, setDays] = useState(3)
  const [budget, setBudget] = useState('medium')
  const [interests, setInterests] = useState([])
  const [rawPlan, setPlan] = useState(null)
  const plan = localizePlan(rawPlan, lang)
  const [loading, setLoading] = useState(false)
  const [regenerating, setRegenerating] = useState(false)
  const [seed, setSeed] = useState(null)
  // Editing the plan by hand: swap a stop, remove it, or add one.
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(null)
  const [dirty, setDirty] = useState(false)
  const [previewing, setPreviewing] = useState(false)
  const [swapPlaces, setSwapPlaces] = useState([])
  const [addForm, setAddForm] = useState({})
  const [error, setError] = useState('')
  const [saveMsg, setSaveMsg] = useState('')

  useEffect(() => {
    api.planCities()
      .then(list => { setCities(list); if (list.length) setCity(list[0]) })
      .catch(e => setError(errorText(e, lang)))
      .finally(() => setCitiesLoading(false))
  }, [lang])

  const toggleInterest = (value) => {
    setInterests(prev => prev.includes(value) ? prev.filter(v => v !== value) : [...prev, value])
  }

  // A new seed each time is what makes every generation a different plan.
  const newSeed = () => Math.floor(Math.random() * 2147483647)

  const body = (s = seed) => ({
    city,
    days,
    budget,
    interests: interestOptions.filter(o => interests.includes(o.value)).flatMap(o => o.tags),
    ...(s == null ? {} : { seed: s })
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSaveMsg('')
    setLoading(true)
    const s = newSeed()
    try {
      const { plan } = await api.generatePlan(body(s))
      setPlan(plan)
      setSeed(s)
      window.scrollTo({ top: 0 })
    } catch (err) {
      setError(errorText(err, lang))
    } finally {
      setLoading(false)
    }
  }

  const handleRegenerate = async () => {
    setError('')
    setSaveMsg('')
    setRegenerating(true)
    const s = newSeed()
    try {
      const { plan } = await api.generatePlan(body(s))
      setPlan(plan)
      setSeed(s)
      window.scrollTo({ top: 0 })
    } catch (err) {
      setError(errorText(err, lang))
    } finally {
      setRegenerating(false)
    }
  }

  // The same payload shape the preview, the save and the update all take.
  const planPayload = (days) => ({
    city: plan.city,
    days: days.length,
    budget: plan.budget,
    interests: plan.interests || [],
    hotelId: plan.hotel?.id || null,
    itinerary: days.map(d => ({ slots: d.slots.map(s => ({ slot: s.slot, placeId: s.place.id })) }))
  })

  const startEdit = async () => {
    setError('')
    setSaveMsg('')
    setDraft(plan.itinerary.map(d => ({ slots: d.slots.map(s => ({ slot: s.slot, place: { ...s.place } })) })))
    setAddForm({})
    setDirty(false)
    setEditing(true)
    if (!swapPlaces.length) {
      try {
        const all = await api.places({})
        const inCity = all.filter(p => p.city === plan.city)
        setSwapPlaces(inCity.length > 1 ? inCity : all)
      } catch (err) {
        setError(errorText(err, lang))
      }
    }
  }

  const cancelEdit = () => {
    setEditing(false)
    setDraft(null)
    setDirty(false)
    setError('')
    setSaveMsg('')
    handleRegenerate()
  }

  // Every change goes through the server so the cost and the areas stay exact.
  const applyDraft = async (next) => {
    setDraft(next)
    setDirty(true)
    setError('')
    setPreviewing(true)
    try {
      const { plan: fresh } = await api.previewPlan(planPayload(next))
      setPlan(fresh)
    } catch (err) {
      setError(errorText(err, lang))
    } finally {
      setPreviewing(false)
    }
  }

  const usedIds = new Set((draft || []).flatMap(d => d.slots.map(s => s.place.id)))
  const optionsFor = (currentId) => swapPlaces.filter(p => p.id === currentId || !usedIds.has(p.id))
  const freeSlots = (day) => ['morning', 'afternoon', 'evening'].filter(sl => !day.slots.some(s => s.slot === sl))

  const swapStop = (dayIdx, slotIdx, placeId) => {
    const place = swapPlaces.find(p => p.id === placeId)
    if (!place) return
    applyDraft(draft.map((d, di) => di !== dayIdx ? d : { slots: d.slots.map((s, si) => si !== slotIdx ? s : { slot: s.slot, place: { ...place } }) }))
  }

  const removeStop = (dayIdx, slotIdx) => {
    applyDraft(draft.map((d, di) => di !== dayIdx ? d : { slots: d.slots.filter((_, si) => si !== slotIdx) }))
  }

  const addStop = (dayIdx) => {
    const form = addForm[dayIdx] || {}
    const place = swapPlaces.find(p => p.id === form.placeId)
    const slot = form.slot || freeSlots(draft[dayIdx])[0]
    if (!place || !slot) return
    applyDraft(draft.map((d, di) => di !== dayIdx ? d : { slots: [...d.slots, { slot, place: { ...place } }] }))
    setAddForm(prev => ({ ...prev, [dayIdx]: { slot: '', placeId: '' } }))
  }

  const saveChanges = async () => {
    setSaveMsg('')
    setError('')
    try {
      const payload = planPayload(draft)
      const { plan: saved } = plan._id ? await api.updatePlan(plan._id, payload) : await api.savePlan(payload)
      setPlan(saved)
      setDraft(saved.itinerary.map(d => ({ slots: d.slots.map(s => ({ slot: s.slot, place: { ...s.place } })) })))
      setDirty(false)
      setSaveMsg(t('plan.savedChanges'))
    } catch (err) {
      setSaveMsg(err.message)
    }
  }

  const handleSave = async () => {
    setSaveMsg('')
    try {
      await api.savePlan(body(seed))
      setSaveMsg(t('plan.savedPlan'))
    } catch (err) {
      setSaveMsg(err.message)
    }
  }

  // The form is shown alone. After it is filled it disappears and the plan page replaces it.
  if (!plan) {
    return (
      <div className="ai-plan w-[90%] max-w-3xl m-auto mb-10">
        <h1 className="text-3xl font-bold text-center mt-6 mb-2">{t('plan.title')}</h1>
        <p className="text-center text-gray-600 mb-6">{t('plan.intro')}</p>

        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-lg p-5 grid gap-4">
          <label className="grid gap-1">
            <span className="font-bold">{t('plan.destination')}</span>
            {citiesLoading ? (
              <div aria-busy="true" aria-label="Loading destinations"><Skeleton height={46} borderRadius={8} /></div>
            ) : (
              <select value={city} onChange={e => setCity(e.target.value)} className="border border-gray-400 rounded-lg p-2 text-lg">
                {cities.map(c => <option key={c} value={c}>{cityName(c, lang)}</option>)}
              </select>
            )}
          </label>

          <label className="grid gap-1">
            <span className="font-bold">{t('plan.days')}</span>
            <select value={days} onChange={e => setDays(Number(e.target.value))} className="border border-gray-400 rounded-lg p-2 text-lg">
              {[1, 2, 3, 4].map(n => <option key={n} value={n}>{dayLabel(n)}</option>)}
            </select>
          </label>

          <label className="grid gap-1">
            <span className="font-bold">{t('plan.budget')}</span>
            <select value={budget} onChange={e => setBudget(e.target.value)} className="border border-gray-400 rounded-lg p-2 text-lg">
              <option value="low">{t('plan.budgetLow')}</option>
              <option value="medium">{t('plan.budgetMedium')}</option>
              <option value="high">{t('plan.budgetHigh')}</option>
            </select>
          </label>

          <fieldset className="grid gap-2">
            <legend className="font-bold mb-1">{t('plan.interests')}</legend>
            <div className="flex flex-wrap gap-2">
              {interestOptions.map(opt => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => toggleInterest(opt.value)}
                  aria-pressed={interests.includes(opt.value)}
                  className={`px-3 py-1 rounded-lg border cursor-pointer ${interests.includes(opt.value) ? 'bg-amber-400 border-amber-500' : 'bg-white border-gray-400'}`}
                >
                  {t(opt.labelKey)}
                </button>
              ))}
            </div>
          </fieldset>

          {error && <p className="text-red-600">{error}</p>}

          <button type="submit" disabled={citiesLoading || loading || !city} className="btn-primary text-lg">
            {citiesLoading ? t('plan.loadingCities') : loading ? t('plan.creating') : t('plan.create')}
          </button>
        </form>
      </div>
    )
  }

  const cover = (plan.itinerary[0]?.slots[0]?.place.image) || plan.hotel?.image
  const total = plan.cost.total

  return (
    <div className="plan-page mb-10">
      <div className="relative h-64 md:h-80 w-full overflow-hidden">
        <Photo src={cover} alt={plan.city} className="absolute inset-0 w-full h-full" />
        <div className="absolute inset-0 bg-black/50" />
        <div className="relative h-full flex flex-col items-center justify-center text-center text-white px-4">
          <p className="uppercase tracking-widest text-amber-300 text-sm mb-2">{t('plan.eyebrow')}</p>
          <h1 className="text-3xl md:text-5xl font-bold mb-3">{t('plan.headline', { dayCount: dayLabel(plan.days), city: cityName(plan.city, lang) })}</h1>
          <div className="flex flex-wrap justify-center gap-2 text-sm">
            <span className="bg-white/20 rounded-full px-3 py-1">💰 {t('plan.budgetChip', { label: t(budgetLabels[plan.budget]) })}</span>
            <span className="bg-white/20 rounded-full px-3 py-1">{t('plan.perDay', { value: plan.cost.perDay })}</span>
            <span className="bg-white/20 rounded-full px-3 py-1">{t('plan.total', { value: total })}</span>
            {interests.map(i => (
              <span key={i} className="bg-amber-400 text-black rounded-full px-3 py-1">{t(interestOptions.find(o => o.value === i)?.labelKey)}</span>
            ))}
          </div>
          <div className="flex flex-wrap justify-center gap-3 mt-5">
            {editing ? (
              <>
                <button onClick={saveChanges} disabled={!dirty || previewing || !getToken()} className="btn-primary">
                  💾 {t('plan.saveChanges')}
                </button>
                <button onClick={cancelEdit} className="btn-secondary">{t('plan.cancelEdits')}</button>
              </>
            ) : (
              <>
                <button onClick={handleRegenerate} disabled={regenerating} className="btn-secondary">
                  {regenerating ? t('plan.regenerating') : `🔄 ${t('plan.regenerate')}`}
                </button>
                <button onClick={startEdit} className="btn-secondary">🛠️ {t('plan.editPlan')}</button>
                <button onClick={() => setPlan(null)} className="btn-primary">
                  ✏️ {t('plan.editForm')}
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="w-[90%] max-w-4xl m-auto">
        <p className="text-gray-500 text-sm text-center mt-3">{plan.hotel ? t('plan.costNoteHotel') : t('plan.costNoteNoHotel')}</p>
        {error && <p className="text-red-600 text-center">{error}</p>}
        {(editing || saveMsg) && (
          <p className="text-center text-amber-700 font-bold">
            {previewing ? t('plan.updating') : saveMsg || (dirty ? t('plan.unsaved') : t('plan.editHint'))}
          </p>
        )}

        {plan.hotel && (
          <div className="bg-white rounded-xl shadow-lg overflow-hidden mt-6 md:flex">
            <Photo src={plan.hotel.image} alt={plan.hotel.name} className="w-full md:w-64 h-48 md:h-auto" />
            <div className="p-5">
              <p className="text-amber-600 font-bold text-sm uppercase">{t('plan.whereToStay')}</p>
              <h2 className="text-2xl font-bold mb-1" dir="auto">{plan.hotel.name}</h2>
              <p className="text-gray-600 mb-2">📍 <span dir="auto">{plan.hotel.location}</span></p>
              <p className="text-gray-700 mb-2" dir="auto">{plan.hotel.priceText}</p>
              {plan.hotel.rating && <p className="font-bold">⭐ {plan.hotel.rating}/5</p>}
            </div>
          </div>
        )}

        {!plan.hotel && (
          <p className="bg-amber-100 border border-amber-300 rounded-lg p-3 mt-6 text-gray-800">{t('plan.noHotel', { city: plan.city })}</p>
        )}

        {plan.itinerary.map((d, dayIdx) => (
          <section key={d.day} className="bg-white rounded-xl shadow-lg overflow-hidden mt-8">
            <div className="relative h-44 md:h-56">
              <Photo src={d.slots[0]?.place.image} alt={`Day ${d.day}`} className="absolute inset-0 w-full h-full" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              <div className="absolute bottom-0 p-5 text-white">
                <span className="inline-block bg-amber-400 text-black font-bold rounded-full px-3 py-1 text-sm whitespace-nowrap">{t('plan.day', { n: d.day })}</span>
                {d.area && <span className="ml-2 text-sm" dir="auto">{areaName(d.area, lang)}</span>}
              </div>
            </div>

            <div className="p-5 grid gap-5">
              {d.slots.map((s, i) => (
                <div key={i} className="flex gap-3">
                  <div className="text-2xl">{slotInfo[s.slot].icon}</div>
                  <div className="flex-1">
                    {editing ? (
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span className="font-bold">{t(slotInfo[s.slot].labelKey)}:</span>
                        <select
                          aria-label={`${t(slotInfo[s.slot].labelKey)} stop`}
                          value={s.place.id}
                          onChange={e => swapStop(dayIdx, i, e.target.value)}
                          className="border border-gray-400 rounded-lg p-2 flex-1 min-w-52"
                        >
                          <option value={s.place.id}>{s.place.title}</option>
                          {optionsFor(s.place.id).map(p => <option key={p.id} value={p.id}>{localizePlace(p, lang).name}</option>)}
                        </select>
                        <button
                          onClick={() => removeStop(dayIdx, i)}
                          disabled={d.slots.length === 1}
                          className="btn-secondary"
                        >
                          {t('plan.remove')}
                        </button>
                      </div>
                    ) : (
                      <h3 className="font-bold">{t(slotInfo[s.slot].labelKey)}: <span dir="auto">{s.place.title}</span></h3>
                    )}
                    <p className="text-gray-700 mb-2" dir="auto">{s.place.about}</p>
                    <div className="relative h-32 w-full md:w-64 rounded-lg overflow-hidden shadow">
                      <Photo src={s.place.image} alt={s.place.title} className="absolute inset-0 w-full h-full" />
                    </div>
                  </div>
                </div>
              ))}

              {editing && freeSlots(d).length > 0 && (
                <div className="flex flex-wrap items-center gap-2 border-t border-gray-200 pt-4">
                  <span className="font-bold text-gray-700">{t('plan.addStop')}</span>
                  <select
                    aria-label="Slot for the new stop"
                    value={addForm[dayIdx]?.slot || freeSlots(d)[0]}
                    onChange={e => setAddForm(prev => ({ ...prev, [dayIdx]: { ...prev[dayIdx], slot: e.target.value } }))}
                    className="border border-gray-400 rounded-lg p-2"
                  >
                    {freeSlots(d).map(sl => <option key={sl} value={sl}>{t(slotInfo[sl].labelKey)}</option>)}
                  </select>
                  <select
                    aria-label="Place for the new stop"
                    value={addForm[dayIdx]?.placeId || ''}
                    onChange={e => setAddForm(prev => ({ ...prev, [dayIdx]: { ...prev[dayIdx], placeId: e.target.value } }))}
                    className="border border-gray-400 rounded-lg p-2 flex-1 min-w-52"
                  >
                    <option value="">{t('plan.pickPlace')}</option>
                    {swapPlaces.filter(p => !usedIds.has(p.id)).map(p => <option key={p.id} value={p.id}>{localizePlace(p, lang).name}</option>)}
                  </select>
                  <button onClick={() => addStop(dayIdx)} disabled={!addForm[dayIdx]?.placeId} className="btn-secondary">{t('plan.add')}</button>
                </div>
              )}
            </div>
          </section>
        ))}

        <div className="text-center mt-8">
          {editing ? (
            <p className="text-gray-600">{t('plan.saveHint')}</p>
          ) : (
            <>
              <button onClick={() => setPlan(null)} className="btn-primary text-lg">✏️ {t('plan.editForm')}</button>
              {getToken() ? (
                <button onClick={handleSave} className="btn-secondary ml-3 text-lg">{t('plan.savePlan')}</button>
              ) : (
                <p className="text-gray-500 text-sm mt-3">{t('plan.loginToSave')}</p>
              )}
            </>
          )}
          {saveMsg && <p className="mt-2 text-gray-700">{saveMsg}</p>}
        </div>
      </div>
    </div>
  )
}

export default AIPlan
