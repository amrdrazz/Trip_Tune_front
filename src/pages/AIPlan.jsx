import { useState, useEffect } from 'react'
import Skeleton from 'react-loading-skeleton'
import 'react-loading-skeleton/dist/skeleton.css'
import { api, getToken } from '../api'
import usePageTitle from '../hooks/usePageTitle'

// Each interest chip sends a few tags that exist in the places data.
const interestOptions = [
  { value: 'history', label: 'History', tags: ['History', 'Ancient Egypt'] },
  { value: 'culture', label: 'Culture', tags: ['Culture', 'Art'] },
  { value: 'leisure', label: 'Relaxing', tags: ['Beach', 'Relaxation', 'Resort'] },
  { value: 'adventure', label: 'Adventure', tags: ['Desert', 'Hiking', 'Diving'] }
]

const budgetLabels = { low: 'Low', medium: 'Medium', high: 'High' }

const slotInfo = {
  morning: { label: 'Morning', icon: '🌅' },
  afternoon: { label: 'Afternoon', icon: '☀️' },
  evening: { label: 'Evening', icon: '🌙' }
}

function Photo({ src, alt, className }) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) {
    return <div className={`${className} bg-gradient-to-br from-amber-200 to-amber-500`} />
  }
  return <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className={`${className} object-cover`} />
}

function AIPlan() {
  usePageTitle('AI Plan')
  const [citiesLoading, setCitiesLoading] = useState(true)
  const [cities, setCities] = useState([])
  const [city, setCity] = useState('')
  const [days, setDays] = useState(3)
  const [budget, setBudget] = useState('medium')
  const [interests, setInterests] = useState([])
  const [plan, setPlan] = useState(null)
  const [loading, setLoading] = useState(false)
  const [regenerating, setRegenerating] = useState(false)
  const [seed, setSeed] = useState(null)
  const [error, setError] = useState('')
  const [saveMsg, setSaveMsg] = useState('')

  useEffect(() => {
    api.planCities()
      .then(list => { setCities(list); if (list.length) setCity(list[0]) })
      .catch(e => setError(e.message))
      .finally(() => setCitiesLoading(false))
  }, [])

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
      setError(err.message)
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
      setError(err.message)
    } finally {
      setRegenerating(false)
    }
  }

  const handleSave = async () => {
    setSaveMsg('')
    try {
      await api.savePlan(body(seed))
      setSaveMsg('Plan saved to your account.')
    } catch (err) {
      setSaveMsg(err.message)
    }
  }

  // The form is shown alone. After it is filled it disappears and the plan page replaces it.
  if (!plan) {
    return (
      <div className="ai-plan w-[90%] max-w-3xl m-auto mb-10">
        <h1 className="text-3xl font-bold text-center mt-6 mb-2">AI Plan</h1>
        <p className="text-center text-gray-600 mb-6">Pick your trip details and get a full day by day plan.</p>

        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-lg p-5 grid gap-4">
          <label className="grid gap-1">
            <span className="font-bold">Destination</span>
            {citiesLoading ? (
              <div aria-busy="true" aria-label="Loading destinations"><Skeleton height={46} borderRadius={8} /></div>
            ) : (
              <select value={city} onChange={e => setCity(e.target.value)} className="border border-gray-400 rounded-lg p-2 text-lg">
                {cities.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            )}
          </label>

          <label className="grid gap-1">
            <span className="font-bold">Days</span>
            <select value={days} onChange={e => setDays(Number(e.target.value))} className="border border-gray-400 rounded-lg p-2 text-lg">
              {[1, 2, 3, 4].map(n => <option key={n} value={n}>{n} {n === 1 ? 'day' : 'days'}</option>)}
            </select>
          </label>

          <label className="grid gap-1">
            <span className="font-bold">Budget</span>
            <select value={budget} onChange={e => setBudget(e.target.value)} className="border border-gray-400 rounded-lg p-2 text-lg">
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </label>

          <fieldset className="grid gap-2">
            <legend className="font-bold mb-1">Interests</legend>
            <div className="flex flex-wrap gap-2">
              {interestOptions.map(opt => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => toggleInterest(opt.value)}
                  aria-pressed={interests.includes(opt.value)}
                  className={`px-3 py-1 rounded-lg border cursor-pointer ${interests.includes(opt.value) ? 'bg-amber-400 border-amber-500' : 'bg-white border-gray-400'}`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </fieldset>

          {error && <p className="text-red-600">{error}</p>}

          <button type="submit" disabled={citiesLoading || loading || !city} className="btn-primary text-lg">
            {citiesLoading ? 'Loading destinations...' : loading ? 'Planning your trip...' : 'Create my plan'}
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
          <p className="uppercase tracking-widest text-amber-300 text-sm mb-2">Your AI trip plan</p>
          <h1 className="text-3xl md:text-5xl font-bold mb-3">{plan.days} {plan.days === 1 ? 'day' : 'days'} in {plan.city}</h1>
          <div className="flex flex-wrap justify-center gap-2 text-sm">
            <span className="bg-white/20 rounded-full px-3 py-1">💰 {budgetLabels[plan.budget]} budget</span>
            <span className="bg-white/20 rounded-full px-3 py-1">~${plan.cost.perDay} per day</span>
            <span className="bg-white/20 rounded-full px-3 py-1">~${total} total</span>
            {interests.map(i => (
              <span key={i} className="bg-amber-400 text-black rounded-full px-3 py-1">{interestOptions.find(o => o.value === i)?.label}</span>
            ))}
          </div>
          <div className="flex flex-wrap justify-center gap-3 mt-5">
            <button onClick={handleRegenerate} disabled={regenerating} className="btn-secondary">
              {regenerating ? 'Building a new plan...' : '🔄 Regenerate'}
            </button>
            <button onClick={() => setPlan(null)} className="btn-primary">
              ✏️ Edit form
            </button>
          </div>
        </div>
      </div>

      <div className="w-[90%] max-w-4xl m-auto">
        <p className="text-gray-500 text-sm text-center mt-3">{plan.cost.note}</p>
        {error && <p className="text-red-600 text-center">{error}</p>}

        {plan.hotel && (
          <div className="bg-white rounded-xl shadow-lg overflow-hidden mt-6 md:flex">
            <Photo src={plan.hotel.image} alt={plan.hotel.name} className="w-full md:w-64 h-48 md:h-auto" />
            <div className="p-5">
              <p className="text-amber-600 font-bold text-sm uppercase">Where to stay</p>
              <h2 className="text-2xl font-bold mb-1">{plan.hotel.name}</h2>
              <p className="text-gray-600 mb-2">📍 {plan.hotel.location}</p>
              <p className="text-gray-700 mb-2">{plan.hotel.priceText}</p>
              {plan.hotel.rating && <p className="font-bold">⭐ {plan.hotel.rating}/5</p>}
            </div>
          </div>
        )}

        {!plan.hotel && (
          <p className="bg-amber-100 border border-amber-300 rounded-lg p-3 mt-6 text-gray-800">There are no hotels listed for {plan.city} yet, so this plan has no hotel and the cost covers food, transport and tickets only.</p>
        )}

        {plan.itinerary.map((d) => (
          <section key={d.day} className="bg-white rounded-xl shadow-lg overflow-hidden mt-8">
            <div className="relative h-44 md:h-56">
              <Photo src={d.slots[0]?.place.image} alt={`Day ${d.day}`} className="absolute inset-0 w-full h-full" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              <div className="absolute bottom-0 p-5 text-white">
                <span className="bg-amber-400 text-black font-bold rounded-full px-3 py-1 text-sm">Day {d.day}</span>
                {d.area && <span className="ml-2 text-sm">{d.area}</span>}
              </div>
            </div>

            <div className="p-5 grid gap-5">
              {d.slots.map((s, i) => (
                <div key={i} className="flex gap-3">
                  <div className="text-2xl">{slotInfo[s.slot].icon}</div>
                  <div className="flex-1">
                    <h3 className="font-bold">{slotInfo[s.slot].label}: {s.place.title}</h3>
                    <p className="text-gray-700 mb-2">{s.place.about}</p>
                    <div className="relative h-32 w-full md:w-64 rounded-lg overflow-hidden shadow">
                      <Photo src={s.place.image} alt={s.place.title} className="absolute inset-0 w-full h-full" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}

        <div className="text-center mt-8">
          <button onClick={() => setPlan(null)} className="btn-primary text-lg">✏️ Edit form</button>
          {getToken() ? (
            <button onClick={handleSave} className="btn-secondary ml-3 text-lg">Save plan</button>
          ) : (
            <p className="text-gray-500 text-sm mt-3">Log in to save this plan.</p>
          )}
          {saveMsg && <p className="mt-2 text-gray-700">{saveMsg}</p>}
        </div>
      </div>
    </div>
  )
}

export default AIPlan
