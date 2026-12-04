import { useState, useEffect } from 'react'
import { api } from '../api'
import HotelCard from '../components/HotelCard'
import HotelModal from '../components/HotelModal';

function Hotels() {

  const [hotels, setHotels] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.hotels()
      .then(setHotels)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const shown = hotels.filter(h => `${h.name} ${h.location}`.toLowerCase().includes(search.trim().toLowerCase()));

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedHotel, setSelectedHotel] = useState(null);

  const openModal = (hotel) => {
    setIsModalOpen(true);
    setSelectedHotel(hotel);
  };

  return (
    <div className='hotels'>
      <h1 className='text-3xl font-bold text-center mt-6 mb-6'>Recommended hotels</h1>

      <form onSubmit={(e) => e.preventDefault()} className='flex items-center justify-center gap-3 mb-6'>
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder='Search for a hotel...' className='border border-gray-400 rounded-lg p-2 text-lg' />
        <button type='submit' className='bg-amber-400 rounded-lg p-2 text-lg cursor-pointer'>Search</button>
      </form>

      {loading && <p className='text-center text-gray-600 mb-4'>Loading...</p>}
      {error && <p className='text-center text-red-600 mb-4'>{error}</p>}

      <div className="hotels-cards w-[90%] m-auto grid grid-cols-2 gap-5 max-[764px]:grid-cols-1 mb-2">
        {shown.map((hotel) => (
          <HotelCard key={hotel.id} hotel={hotel} onClick={() => openModal(hotel)} />
        ))}
      </div>

      {isModalOpen && selectedHotel && (<HotelModal hotel={selectedHotel} isOpen={isModalOpen} setIsOpen={setIsModalOpen} />)}
    </div>
  )
}

export default Hotels