import { useEffect, useState } from 'react'
import Icon from './components/Icon.jsx'
import Navbar from './components/Navbar.jsx'
import { Loader } from './components/ui.jsx'
import ForgotPassword from './pages/ForgotPassword.jsx'
import Help from './pages/Help.jsx'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import MyBookings from './pages/MyBookings.jsx'
import Profile from './pages/Profile.jsx'
import SavedVenues from './pages/SavedVenues.jsx'
import Signup from './pages/SignUp.jsx'
import { NotAuthorized, NotFound } from './pages/StatusPage.jsx'
import VenueDetails from './pages/VenueDetails.jsx'
import AdminApp from './pages/admin/AdminApp.jsx'
import OwnerApp from './pages/owner/OwnerApp.jsx'
import { getMe, getSavedIds, logout, onAccessError, saveVenue, unsaveVenue } from './utils/api.js'
import { NO_FILTERS } from './utils/filters.js'
import { firstPageOf, isKnownPath, roleFor } from './utils/routes.js'
import { useHashPage } from './utils/useHashPage.js'

function App() {
  const page = useHashPage()
  // undefined = still checking, null = not logged in
  const [user, setUser] = useState(undefined)
  const [entry, setEntry] = useState('login') // logged out: login, signup or forgot
  const [loginNote, setLoginNote] = useState('')
  const [toast, setToast] = useState('') // a short error at the bottom of the screen
  // Kept here so your search is still there after visiting a venue.
  const [filters, setFilters] = useState(NO_FILTERS)
  // Kept here because Home, Saved Venues and Venue Details all need it.
  const [savedIds, setSavedIds] = useState([])

  // When the app opens, ask the backend who is logged in.
  useEffect(() => {
    getMe().then(setUser).catch(() => setUser(null))
  }, [])

  // The backend refused a request. 401: the login ended. 403: the account
  // changed, for example in another tab, so ask again who is logged in.
  useEffect(() => onAccessError((status) => {
    if (status === 403) {
      getMe()
        .then((me) => setUser((old) => (old?.role === me.role ? old : me)))
        .catch(() => setUser(null))
      return
    }
    setLoginNote('Your session has ended. Please log in again.')
    setSavedIds([])
    setUser(null)
  }), [])

  // Logged in with no page in the address, or still on login: open the first page.
  const firstPage = user ? firstPageOf(user.role) : undefined
  const needsPage = page === '' || page === 'login'
  useEffect(() => {
    if (firstPage && needsPage) window.location.replace(`#${firstPage}`)
  }, [firstPage, needsPage])

  // A player logged in: load their saved venues.
  useEffect(() => {
    if (user?.role !== 'user') return
    getSavedIds().then(setSavedIds).catch(() => setSavedIds([]))
  }, [user])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(''), 5000)
    return () => clearTimeout(timer)
  }, [toast])

  function handleLogin(role) {
    setEntry('login')
    setLoginNote('')
    setUser({ role })
  }

  async function handleLogout() {
    try {
      await logout()
      setSavedIds([])
      setFilters(NO_FILTERS)
      setUser(null)
      window.location.hash = 'login'
    } catch (err) {
      setToast(err.message)
    }
  }

  // Change the heart straight away, and undo it if the backend fails.
  async function toggleSave(id) {
    const wasSaved = savedIds.includes(id)
    const add = (ids) => [...ids, id]
    const remove = (ids) => ids.filter((x) => x !== id)
    setSavedIds(wasSaved ? remove : add)
    try {
      await (wasSaved ? unsaveVenue(id) : saveVenue(id))
    } catch (err) {
      setSavedIds(wasSaved ? add : remove)
      setToast(err.message)
    }
  }

  function screen() {
    if (user === undefined) return <Loader />

    const needed = roleFor(page)
    if (!isKnownPath(window.location.pathname) || (!needed && !needsPage)) {
      return <NotFound home={firstPage || 'login'} />
    }
    if (user === null) {
      const onBack = () => setEntry('login')
      if (entry === 'signup') return <Signup onLogin={handleLogin} onBack={onBack} />
      if (entry === 'forgot') return <ForgotPassword onBack={onBack} />
      return <Login onLogin={handleLogin} onSignup={() => setEntry('signup')} onForgot={() => setEntry('forgot')} note={loginNote} />
    }
    if (firstPage && needsPage) return <Loader />
    if (needed !== user.role || !firstPage) {
      return <NotAuthorized role={user.role} needed={needed} home={firstPage} onLogout={handleLogout} />
    }

    if (user.role === 'owner') return <OwnerApp page={page} onLogout={handleLogout} />
    if (user.role === 'admin') return <AdminApp page={page} onLogout={handleLogout} />

    const saveProps = { savedIds, onToggleSave: toggleSave }
    return (
      <Navbar page={page.startsWith('venue/') ? 'home' : page} onLogout={handleLogout}>
        {page === 'home' && <Home {...saveProps} filters={filters} setFilters={setFilters} />}
        {page.startsWith('venue/') && <VenueDetails key={page} id={page.split('/')[1]} {...saveProps} />}
        {page === 'saved' && <SavedVenues {...saveProps} />}
        {page === 'bookings' && <MyBookings />}
        {page === 'profile' && <main className="px-4 py-10"><Profile /></main>}
        {page === 'help' && <Help />}
      </Navbar>
    )
  }

  return (
    <>
      {screen()}
      {toast && (
        <p role="alert" className="rise fixed inset-x-4 bottom-24 z-40 mx-auto flex max-w-sm items-center gap-3 rounded-xl bg-ink px-4 py-3 text-sm font-medium text-white shadow-lift lg:bottom-6">
          <Icon name="alert" /> {toast}
        </p>
      )}
    </>
  )
}

export default App
