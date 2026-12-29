// Which role may open which page. This is the one place that decides it.
// The backend checks every request too; this keeps the screens in step with it.
const PAGES = {
  home: 'user',
  saved: 'user',
  bookings: 'user',
  profile: 'user',
  help: 'user',
  'owner/venues': 'owner',
  'owner/maintenance': 'owner',
  'owner/bookings': 'owner',
  'owner/analytics': 'owner',
  'owner/profile': 'owner',
  'admin/approvals': 'admin',
  'admin/analytics': 'admin',
  'admin/profile': 'admin',
}

const FIRST_PAGE = { user: 'home', owner: 'owner/venues', admin: 'admin/approvals' }

// The role a page needs, or undefined when there is no such page.
export function roleFor(page) {
  if (/^venue\/[^/]+$/.test(page)) return 'user'
  return Object.hasOwn(PAGES, page) ? PAGES[page] : undefined
}

// Where a role lands after logging in, or undefined for a role we don't know.
export const firstPageOf = (role) => (Object.hasOwn(FIRST_PAGE, role) ? FIRST_PAGE[role] : undefined)

// All pages live after the "#". Anything typed before it is not a real address.
export function isKnownPath(pathname) {
  const base = import.meta.env.BASE_URL
  return pathname === base || pathname === `${base}index.html`
}
