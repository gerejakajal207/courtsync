import { useEffect, useState } from 'react'

// Reads the page name from the address, e.g. ".../#bookings" gives "bookings".
// Empty when there is no page name; App then opens the first page for the role.
const readPage = () => window.location.hash.slice(1)

export function useHashPage() {
  const [page, setPage] = useState(readPage)

  useEffect(() => {
    const onChange = () => {
      setPage(readPage())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  return page
}
