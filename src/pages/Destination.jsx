import { useState, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router-dom';
import personas from '../assets/data/personas';

import { api } from '../api';

import PlaceCard from '../components/PlaceCard';
import PlaceModal from '../components/PlaceModal';

function Destination() {

  const [searchParams] = useSearchParams();

  const vibes = {
    A: 'analytical',
    B: 'organized',
    C: 'social',
    D: 'creative'
  }

  const personaKey = vibes[searchParams.get('persona')] ? searchParams.get('persona') : null;
  const persona = personaKey ? vibes[personaKey] : undefined;

  const [destinations, setDestinations] = useState([]);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.places({ vibe: persona, search: query })
      .then(list => { setDestinations(list); setError(''); })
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
          <p className='font-bold'>Places for the {personas[personaKey].name} traveler (from your quiz result)</p>
          <p className='text-gray-700 text-sm mb-2'>{personas[personaKey].text}</p>
          <Link to='/destination' className='underline text-blue-700'>Show all places</Link>
          <span className='mx-2'>|</span>
          <Link to='/quiz' className='underline text-blue-700'>Retake quiz</Link>
        </div>
      )}

      <form onSubmit={(e) => { e.preventDefault(); setQuery(search.trim()); }} className='flex items-center justify-center gap-3 mb-6'>
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder='Search for a destination...' className='border border-gray-400 rounded-lg p-2 text-lg' />
        <button type='submit' className='bg-amber-400 rounded-lg p-2 text-lg cursor-pointer'>Search</button>
      </form>

      {loading && <p className='text-center text-gray-600 mb-4'>Loading...</p>}
      {error && <p className='text-center text-red-600 mb-4'>{error}</p>}
      {!loading && !error && destinations.length === 0 && <p className='text-center text-gray-600 mb-4'>No places found.</p>}

      <div className="places w-[90%] m-auto grid grid-cols-2 gap-5 max-[764px]:grid-cols-1 mb-2">
        {destinations.map((destination) => (
          <PlaceCard key={destination.id} place={destination} onClick={() => openModal(destination)} />
        ))}
      </div>

      <PlaceModal place={selectedPlace} isOpen={isModalOpen} setIsOpen={setIsModalOpen} />
    </div>
  )
}

export default Destination