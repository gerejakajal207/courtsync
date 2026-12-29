// These names must match the sports table in the database.
export const sports = [
  { name: 'Badminton', icon: 'badminton' },
  { name: 'Football', icon: 'football' },
  { name: 'Cricket', icon: 'cricket' },
  { name: 'Table Tennis', icon: 'tabletennis' },
  { name: 'Tennis', icon: 'tennis' },
  { name: 'Basketball', icon: 'basketball' },
  { name: 'Volleyball', icon: 'volleyball' },
  { name: 'Pickleball', icon: 'pickleball' },
]

// Exact file names in public/photos. Capital letters matter.
const PHOTOS = {
  Badminton: ['badminton-1.JPG', 'badminton-2.JPG'],
  Basketball: ['basketball-1.JPG', 'basketball-2.JPG'],
  Cricket: ['cricket-1.png', 'cricket-2.png'],
  Football: ['football-1.JPG', 'football-2.JPG'],
  Pickleball: ['pickle-ball-1.png', 'pickle-ball-2.png'],
  'Table Tennis': ['table-tennis-1.jpg', 'table-tennis-2.jpg'],
  Tennis: ['tennis-1.JPG', 'tennis-2.JPG'],
  Volleyball: ['volleyball-1.jpg', 'volleyball-2.png'],
}

// The owner's photo if there is one, otherwise the pictures for the venue's first sport.
export function photosOf(venue) {
  if (venue.photos?.length) return venue.photos
  const sport = venue.sport.split(',')[0].trim()
  const files = PHOTOS[sport] || PHOTOS.Badminton
  const first = (Number(venue.id) || 0) % files.length // so venues don't all start with the same picture
  return [...files.slice(first), ...files.slice(0, first)].map((file) => `/photos/${file}`)
}