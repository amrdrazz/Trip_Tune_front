import SafeImage from './SafeImage'
import { IoLocation } from "react-icons/io5";
import Rating from './Rating';
import { useLang } from '../i18n/useLang.js';
import { localizeHotel } from '../i18n/localize.js'

function HotelCard({ hotel: rawHotel, onClick }) {
  const { t, lang } = useLang()
  const hotel = localizeHotel(rawHotel, lang)
  return (
    <div onClick={onClick} className='hotel_card rounded-2xl overflow-hidden shadow-lg'>
        <div className="hotel_card_img h-50 overflow-hidden flex items-center justify-center">
            <SafeImage src={hotel.images?.[0]} alt={hotel.name} className='w-full min-h-full hover:scale-105 transition-transform duration-300' />
        </div>

        <div className="content p-3 flex flex-col gap-3">
            <h3 className="text-xl font-bold" dir="auto">{hotel.name}</h3>
            <p className="text-gray-600" dir="auto"><IoLocation className="inline mr-2 fill-blue-600 text-2xl" />{hotel.location}</p>
            <p className="text-gray-700 description" dir="auto">{hotel.description}</p>

            <div className="rating">
                <Rating value={hotel.rating} />
                {/* <span>({hotel.reviews}) reviews</span> */}
            </div>
            
            <div className="price">
                <p className="text-gray-700"><strong>{t('hotel.price')}</strong> <span dir="auto">{hotel.price}</span></p>
            </div>
        </div>
    </div>
  )
}

export default HotelCard