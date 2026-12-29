import { PlayerShell } from './Navigation.jsx'

// Each link has an address (id) and the text shown (label).
const LINKS = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'saved', label: 'Saved Venues', short: 'Saved', icon: 'heart' },
  { id: 'bookings', label: 'My Bookings', short: 'Bookings', icon: 'ticket' },
  { id: 'profile', label: 'Profile', icon: 'user' },
  { id: 'help', label: 'Contact Us / Help', short: 'Help', icon: 'help' },
]

// The player's menu, wrapped around the page.
function Navbar(props) {
  return <PlayerShell links={LINKS} {...props} />
}

export default Navbar
