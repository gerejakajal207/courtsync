export const NO_FILTERS = { search: '', sport: '', maxPrice: 2000, location: '' }

// Keeps only the venues that match the search box and all the filters.
export function filterVenues(venues, filters) {
  const search = filters.search.trim().toLowerCase()
  const location = filters.location.trim().toLowerCase()
  return venues.filter(
    (v) =>
      v.name.toLowerCase().includes(search) &&
      (filters.sport === '' || v.sport === filters.sport) &&
      v.price <= filters.maxPrice &&
      v.location.toLowerCase().includes(location),
  )
}
