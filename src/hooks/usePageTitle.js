import { useEffect } from 'react'

// Gives each page its own browser tab title.
export default function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | Trip Tune` : 'Trip Tune | Discover Your Perfect Adventure'
  }, [title])
}
