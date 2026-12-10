import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Skeleton from 'react-loading-skeleton';
import { api } from '../api';
import usePageTitle from '../hooks/usePageTitle';
import PlaceCard from '../components/PlaceCard';
import PlaceModal from '../components/PlaceModal';
import HotelCard from '../components/HotelCard';
import HotelModal from '../components/HotelModal';
import { CardSkeletonGrid } from '../components/CardSkeleton';
import { useLang } from '../i18n/useLang.js'

const steps = [
  { n: 1, title: 'home.step1.title', text: 'home.step1.text' },
  { n: 2, title: 'home.step2.title', text: 'home.step2.text' },
  { n: 3, title: 'home.step3.title', text: 'home.step3.text' }
];

function Home() {
  const { t } = useLang()
  usePageTitle('');
  const [counts, setCounts] = useState(null);
  const [places, setPlaces] = useState(null);
  const [hotels, setHotels] = useState(null);
  const [place, setPlace] = useState(null);
  const [hotel, setHotel] = useState(null);

  useEffect(() => {
    api.counts().then(setCounts).catch(() => setCounts({}));
    api.places({ limit: 4 }).then(setPlaces).catch(() => setPlaces([]));
    api.hotels({ limit: 4 }).then(setHotels).catch(() => setHotels([]));
  }, []);

  const stat = (value, label) => (
    <li className='flex items-center gap-2'>
      <span className='text-2xl font-bold'>{counts === null ? <Skeleton width={36} inline baseColor="#ffffff33" highlightColor="#ffffff55" /> : value}</span> {label}
    </li>
  );

  return (
    <>
      <section className="home">
        <div className="texture h-full w-full bg-[#003b639c] flex flex-col items-center justify-center">

          <div className="content h-full max-w-187.5 p-1 flex flex-col items-center justify-center gap-7.5 text-center text-white max-[800px]:w-full">
            <h1 className="text-[52px] font-bold max-[800px]:text-[40px]">{t('home.hero.title')}</h1>
            <p className="text-lg max-[800px]:text-base max-[800px]:text-wrap">{t('home.hero.sub')}</p>
            <Link to="/quiz" className="btn-primary text-3xl py-4 px-8 rounded-full shadow-2xl max-[800px]:text-xl">{t('home.hero.cta')}</Link>
            {counts && !counts.places ? null : (
              <ul className="mt-4 max-w-[95%] flex flex-wrap items-center justify-center gap-x-7.5 gap-y-2 text-lg max-[800px]:gap-x-4 max-[800px]:text-base">
                {stat(counts?.places, t('home.stat.places'))}
                {stat(counts?.hotels, t('home.stat.hotels'))}
                {stat(counts?.cities, t('home.stat.cities'))}
              </ul>
            )}
          </div>
        </div>
      </section>

      <section className="w-[90%] max-w-5xl m-auto py-12">
        <h2 className="text-3xl font-bold text-center mb-8">{t('home.how.title')}</h2>
        <ol className="grid grid-cols-3 gap-6 max-[764px]:grid-cols-1">
          {steps.map(s => (
            <li key={s.n} className="bg-white rounded-xl shadow-lg p-5 text-center">
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-amber-400 font-bold mb-3">{s.n}</span>
              <h3 className="font-bold text-lg mb-1">{t(s.title)}</h3>
              <p className="text-gray-600">{t(s.text)}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="featured-destinations w-[90%] max-w-5xl m-auto pb-10">
        <div className="flex items-end justify-between mb-5">
          <h2 className="text-3xl font-bold">{t('home.featured.places')}</h2>
          <Link to="/destination" className="font-bold underline">{t('home.seeAll')}</Link>
        </div>
        <div className="grid grid-cols-2 gap-5 max-[764px]:grid-cols-1">
          {places === null ? <CardSkeletonGrid count={2} /> : places.slice(0, 2).map(p => <PlaceCard key={p.id} place={p} onClick={() => setPlace(p)} />)}
        </div>
      </section>

      <section className="featured-hotels w-[90%] max-w-5xl m-auto pb-4">
        <div className="flex items-end justify-between mb-5">
          <h2 className="text-3xl font-bold">{t('home.featured.hotels')}</h2>
          <Link to="/hotels" className="font-bold underline">{t('home.seeAll')}</Link>
        </div>
        <div className="grid grid-cols-2 gap-5 max-[764px]:grid-cols-1">
          {hotels === null ? <CardSkeletonGrid count={2} /> : hotels.slice(0, 2).map(h => <HotelCard key={h.id} hotel={h} onClick={() => setHotel(h)} />)}
        </div>
      </section>

      <PlaceModal place={place} isOpen={!!place} setIsOpen={(v) => { if (!v) setPlace(null); }} />
      {hotel && <HotelModal hotel={hotel} isOpen={!!hotel} setIsOpen={(v) => { if (!v) setHotel(null); }} />}
    </>
  )
}

export default Home
