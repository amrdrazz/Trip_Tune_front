import SafeImage from './SafeImage'
import { IoLocation } from "react-icons/io5";
import Rating from './Rating';

function PlaceCard({ place, onClick }) {
  return (
    <div className='place_card rounded-2xl overflow-hidden shadow-lg' onClick={onClick}>
        <div className="place_card_img h-50 overflow-hidden flex items-center justify-center">
            <SafeImage src={place.images?.[0]} alt={place.name} className='w-full min-h-full hover:scale-105 transition-transform duration-300' />
        </div>

        <div className="content p-3 flex flex-col gap-3">
            <h3 className="text-xl font-bold" dir="ltr">{place.name}</h3>
            <p className="text-gray-600" dir="ltr"><IoLocation className="inline mr-2 fill-blue-600 text-2xl" />{place.location}</p>
            <p className="text-gray-700 description" dir="ltr">{place.description}</p>

            <div className="rating">
                <Rating value={place.rating} />
                {/* <span>({place.reviews}) reviews</span> */}
            </div>

            <div className="tags flex flex-wrap gap-2">
                {place.tags && place.tags.map((tag, index) => (
                    <span key={index} className="tag bg-gray-200 text-gray-800 shadow-md px-2 py-1 rounded-full text-sm">
                        {tag}
                    </span>
                ))}
            </div>
        </div>

    </div>
  )
}

export default PlaceCard