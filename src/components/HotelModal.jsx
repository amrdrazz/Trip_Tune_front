import SafeImage from './SafeImage'

function HotelModal({ hotel, isOpen, setIsOpen }) {
  return (
    isOpen && (
    <div onClick={() => setIsOpen(false)} className="hotel-modal fixed top-0 left-0 w-full h-full flex justify-center z-50">
        <div className="hotel-modal-content bg-white p-8 rounded-lg max-w-3xl w-full relative overflow-auto shadow-lg">
            <button
          type="button"
          onClick={() => setIsOpen(false)}
          aria-label="Close"
          className="absolute top-3 right-3 w-9 h-9 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 text-xl leading-none cursor-pointer z-10"
        >
          &times;
        </button>
            <div className="hotel-img">
                <SafeImage src={hotel.images?.[0]} alt={hotel.name} className="w-full h-auto rounded-lg mt-4" />
            </div>

            <div className="hotel-details mt-4">
                <p className="text-gray-700 mb-2">{hotel.description}</p>
                <p className="text-gray-700 mb-2"><strong>Location:</strong> {hotel.location}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 mt-4">
                <div className="hotel-rating mb-2 p-2 rounded-lg shadow-lg">
                    <p className="text-gray-700"><strong>Rating:</strong> {hotel.rating}</p>
                </div>

                <div className="hotel-facilities mb-2 p-2 rounded-lg shadow-lg">
                    <p className="text-gray-700"><strong>Facilities:</strong> {hotel.facilities}</p>
                </div>

                <div className="hotel-price mb-2 p-2 rounded-lg shadow-lg">
                    <p className="text-gray-700"><strong>Price:</strong> {hotel.price}</p>
                </div>
            </div>

            <div className="map-link w-auto p-auto mt-4 flex justify-center">
                <a href={hotel.mapLink} target="_blank" rel="noopener noreferrer" className="w-34 bg-blue-500 text-white hover:bg-blue-600 py-2 px-4 rounded-lg cursor-pointer">
                    View on Map
                </a>
            </div>
        </div>
    </div>
  )
  )
}

export default HotelModal