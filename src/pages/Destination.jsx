import { useState, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router-dom';
import personas from '../assets/data/personas';

import { api, getUser } from '../api';

import PlaceCard from '../components/PlaceCard';
import PlaceModal from '../components/PlaceModal';
import { CardSkeletonGrid } from '../components/CardSkeleton';
import usePageTitle from '../hooks/usePageTitle';

const PAGE_SIZE = 12;

function Destination() {
  usePageTitle('Destinations');
  const [visible, setVisible] = useState(PAGE_SIZE);

  const [searchParams] = useSearchParams();

  const vibes = {
    A: 'analytical',
    B: 'organized',
    C: 'social',
    D: 'creative'
  }

  const [user] = useState(getUser());
  // ?persona=A..D from a quiz result, ?persona=none to show everything,
  // otherwise fall back to the type saved on the account.
  const urlPersona = searchParams.get('persona');
  const accountPersona = Object.keys(vibes).find(key => vibes[key] === user?.personality) || null;
  const personaKey = urlPersona === 'none'
    ? null
    : (vibes[urlPersona] ? urlPersona : accountPersona);
  const persona = personaKey ? vibes[personaKey] : undefined;

  const [destinations, setDestinations] = useState([]);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.places({ vibe: persona, search: query })
      .then(list => { setDestinations(list); setVisible(PAGE_SIZE); setError(''); })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [persona, query]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPlace, setSelectedPlace] = useState(null);

  const openModal = (destination) => {
    setIsModalOpen(true);
    setSelectedPlace(destination);
  };

  return (
    <div className='destination'>
      <h1 className='text-3xl font-bold text-center mt-6 mb-6'>Destinations</h1>

      {personaKey && (
        <div className='w-[90%] m-auto mb-6 bg-amber-100 border border-amber-300 rounded-lg p-4 text-center'>
          <p className='font-bold'>
            Places for the {personas[personaKey].name} traveler {urlPersona === personaKey ? '(from your quiz result)' : '(saved on your account)'}
          </p>
          <p className='text-gray-700 text-sm mb-2'>{personas[personaKey].text}</p>
          <Link to='/destination?persona=none' className='underline text-blue-700'>Show all places</Link>
          <span className='mx-2'>|</span>
          <Link to='/quiz' className='underline text-blue-700'>Retake quiz</Link>
        </div>
      )}

      <form onSubmit={(e) => { e.preventDefault(); setQuery(search.trim()); }} className='flex items-center justify-center gap-3 mb-6'>
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder='Search for a destination...' className='border border-gray-400 rounded-lg p-2 text-lg' />
        <button type='submit' className='btn-primary'>Search</button>
      </form>

      {error && <p className='text-center text-red-600 mb-4'>{error}</p>}
      {!loading && !error && destinations.length === 0 && <p className='text-center text-gray-600 mb-4'>No places found.</p>}

      <div className="places w-[90%] m-auto grid grid-cols-2 gap-5 max-[764px]:grid-cols-1 mb-2">
        {loading && <CardSkeletonGrid count={6} />}
        {destinations.slice(0, visible).map((destination) => (
          <PlaceCard key={destination.id} place={destination} onClick={() => openModal(destination)} />
        ))}
      </div>

      {!loading && destinations.length > 0 && (
        <div className='text-center my-6'>
          <p className='text-gray-600 mb-2'>Showing {Math.min(visible, destinations.length)} of {destinations.length}</p>
          {visible < destinations.length && <button onClick={() => setVisible(v => v + PAGE_SIZE)} className='btn-secondary'>Load more</button>}
        </div>
      )}

      <PlaceModal place={selectedPlace} isOpen={isModalOpen} setIsOpen={setIsModalOpen} />
    </div>
  )
}

export default Destination