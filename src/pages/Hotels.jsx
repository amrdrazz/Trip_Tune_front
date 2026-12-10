import { useState, useEffect } from 'react'
import { api } from '../api'
import HotelCard from '../components/HotelCard'
import HotelModal from '../components/HotelModal';
import { CardSkeletonGrid } from '../components/CardSkeleton';
import usePageTitle from '../hooks/usePageTitle';
import { useLang } from '../i18n/useLang.js'
import { errorText } from '../i18n/errors.js';
import { localizeHotel } from '../i18n/localize.js';

const PAGE_SIZE = 12;

function Hotels() {
  const { t, lang } = useLang();
  usePageTitle(t('hotels.title'));
  const [visible, setVisible] = useState(PAGE_SIZE);

  const [hotels, setHotels] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.hotels()
      .then(setHotels)
      .catch(e => setError(errorText(e, lang)))
      .finally(() => setLoading(false));
  }, [lang]);

  const term = search.trim().toLowerCase();
  const shown = hotels.filter((hotel) => {
    const ar = localizeHotel(hotel, lang);
    return `${hotel.name} ${hotel.location} ${ar.name} ${ar.location}`.toLowerCase().includes(term);
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedHotel, setSelectedHotel] = useState(null);

  const openModal = (hotel) => {
    setIsModalOpen(true);
    setSelectedHotel(hotel);
  };

  return (
    <div className='hotels'>
      <h1 className='text-3xl font-bold text-center mt-6 mb-6'>{t('hotels.title')}</h1>

      <form onSubmit={(e) => e.preventDefault()} className='flex items-center justify-center gap-3 mb-6'>
        <input type="text" value={search} onChange={(e) => { setSearch(e.target.value); setVisible(PAGE_SIZE); }} placeholder={t('hotels.searchPlaceholder')} className='border border-gray-400 rounded-lg p-2 text-lg' />
        <button type='submit' className='btn-primary'>{t('dest.search')}</button>
      </form>

      {error && <p className='text-center text-red-600 mb-4'>{error}</p>}

      <div className="hotels-cards w-[90%] m-auto grid grid-cols-2 gap-5 max-[764px]:grid-cols-1 mb-2">
        {loading && <CardSkeletonGrid count={6} />}
        {shown.slice(0, visible).map((hotel) => (
          <HotelCard key={hotel.id} hotel={hotel} onClick={() => openModal(hotel)} />
        ))}
      </div>

      {!loading && shown.length > 0 && (
        <div className='text-center my-6'>
          <p className='text-gray-600 mb-2'>{t('dest.showing', { shown: Math.min(visible, shown.length), total: shown.length })}</p>
          {visible < shown.length && <button onClick={() => setVisible(v => v + PAGE_SIZE)} className='btn-secondary'>{t('dest.loadMore')}</button>}
        </div>
      )}
      {!loading && !error && shown.length === 0 && <p className='text-center text-gray-600 mb-4'>{t('hotels.empty')}</p>}

      {isModalOpen && selectedHotel && (<HotelModal hotel={selectedHotel} isOpen={isModalOpen} setIsOpen={setIsModalOpen} />)}
    </div>
  )
}

export default Hotels