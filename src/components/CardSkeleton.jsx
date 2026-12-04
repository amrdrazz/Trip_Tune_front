import Skeleton from 'react-loading-skeleton'
import 'react-loading-skeleton/dist/skeleton.css'

// Placeholder shaped like a place or hotel card while the list loads.
function CardSkeleton() {
  return (
    <div className='rounded-2xl overflow-hidden shadow-lg bg-white' aria-hidden="true">
      <Skeleton height={200} borderRadius={0} className='block' />
      <div className='p-3'>
        <Skeleton height={26} width="60%" />
        <Skeleton height={18} width="40%" className='mt-2' />
        <Skeleton count={3} className='mt-2' />
      </div>
    </div>
  )
}

export function CardSkeletonGrid({ count = 6 }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => <CardSkeleton key={i} />)}
    </>
  )
}

export default CardSkeleton
