import SafeImage from './SafeImage'
import { formatRating } from './Rating'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Autoplay, Navigation, Pagination } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'
import { useLang } from '../i18n/useLang.js'
import { localizePlace } from '../i18n/localize.js'

// Each place carries its own video link; YouTube links are turned into embed links.
function embedUrl(video) {
  if (!video) return ''
  const id = video.match(/(?:youtu\.be\/|[?&]v=|embed\/|shorts\/)([A-Za-z0-9_-]{11})/)
  return id ? `https://www.youtube.com/embed/${id[1]}` : video
}

function PlaceModal({ place: rawPlace, isOpen, setIsOpen }) {
  const { t, lang } = useLang()
  const place = localizePlace(rawPlace, lang)
  if (!isOpen) return null

  return (
    <div
      onClick={() => setIsOpen(false)}
      className="place-modal fixed top-0 left-0 w-full h-full flex justify-center z-50"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="place-modal-content bg-white p-8 rounded-lg max-w-3xl w-full relative overflow-auto shadow-lg"
      >
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          aria-label="Close"
          className="absolute top-3 right-3 w-9 h-9 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 text-xl leading-none cursor-pointer z-10"
        >
          &times;
        </button>
        {embedUrl(place.video) && (
          <div className="place-video">
            <iframe
              className="rounded-lg mt-4 w-full aspect-video"
              src={embedUrl(place.video)}
              title={`${place.name} video`}
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            ></iframe>
          </div>
        )}

        {place.images?.length > 0 && (
          <div className="place-img mt-4">
            <Swiper
              modules={[Navigation, Pagination, Autoplay]}
              navigation
              pagination={{ clickable: true }}
              spaceBetween={10}
              slidesPerView={1}
              className="rounded-lg"
              loop={true}
              autoplay={{ delay: 3000, disableOnInteraction: false }}
            >
              {place.images.map((img, i) => (
                <SwiperSlide key={i}>
                  <SafeImage
                    src={img}
                    alt={`${place.name} ${i + 1}`}
                    className="w-full h-auto rounded-lg"
                  />
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        )}

        <div className="place-details mt-4">
          <p className="text-gray-700 mb-2" dir="auto">{place.description}</p>
          <p className="text-gray-700 mb-2"><strong>{t('modal.location')}</strong> <span dir="auto">{place.location}</span></p>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-4">
          <div className="place-best-time mb-2 p-2 rounded-lg shadow-lg">
            <p className="text-gray-700"><strong>{t('modal.bestTime')}</strong> <span dir="auto">{place.bestTime}</span></p>
          </div>
          <div className="place-crowded-time mb-2 p-2 rounded-lg shadow-lg">
            <p className="text-gray-700"><strong>{t('modal.crowded')}</strong> {place.crowdedTime}</p>
          </div>
          <div className="place-ticket mb-2 p-2 rounded-lg shadow-lg">
            <p className="text-gray-700"><strong>{t('modal.ticket')}</strong> {place.ticket}</p>
          </div>
          <div className="place-kids mb-2 p-2 rounded-lg shadow-lg">
            <p className="text-gray-700"><strong>{t('modal.kids')}</strong> {place.kids}</p>
          </div>
          <div className="place-facilities mb-2 p-2 rounded-lg shadow-lg">
            <p className="text-gray-700"><strong>{t('modal.facilities')}</strong> <span dir="auto">{place.facilities}</span></p>
          </div>
          <div className="place-rating mb-2 p-2 rounded-lg shadow-lg">
            <p className="text-gray-700"><strong>{t('modal.rating')}</strong> {formatRating(place.rating)}</p>
          </div>
          <div className="place-tags mb-2 p-2 rounded-lg shadow-lg">
            <p className="text-gray-700"><strong>{t('modal.tags')}</strong> {place.tags.join(', ')}</p>
          </div>
          <div className="place-tips mb-2 p-2 rounded-lg shadow-lg">
            <p className="text-gray-700"><strong>{t('modal.tips')}</strong> {place.tips}</p>
          </div>
          <div className="place-warnings mb-2 p-2 rounded-lg shadow-lg">
            <p className="text-gray-700"><strong>{t('modal.warnings')}</strong> {place.warnings}</p>
          </div>
          <div className="place-value mb-2 p-2 rounded-lg shadow-lg">
            <p className="text-gray-700"><strong>{t('modal.value')}</strong> {place.value}</p>
          </div>
        </div>
        <div className="map-link w-auto p-auto mt-4 flex justify-center">
          <a
            href={place.map}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary text-center"
          >
            {t('modal.map')}
          </a>
        </div>
      </div>
    </div>
  )
}

export default PlaceModal