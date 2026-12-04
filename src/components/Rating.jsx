import { IoIosStar } from "react-icons/io";

export const formatRating = (r) => (r === undefined || r === null || r === '' ? '' : `${Number(r).toFixed(1)} / 5`)

function Rating({ value }) {
  if (!value) return null
  return (
    <span className='flex items-center gap-2'><IoIosStar className="fill-yellow-400 text-2xl" />{formatRating(value)}</span>
  )
}

export default Rating
