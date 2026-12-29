import { StaffShell } from '../../components/Navigation.jsx'
import StatsCharts from '../../components/StatsCharts.jsx'
import { PageTitle } from '../../components/ui.jsx'
import { getOwnerStats } from '../../utils/api.js'
import Profile from '../Profile.jsx'
import OwnerBookings from './OwnerBookings.jsx'
import OwnerMaintenance from './OwnerMaintenance.jsx'
import OwnerVenues from './OwnerVenues.jsx'

const LINKS = [
  { id: 'owner/venues', label: 'Venues', icon: 'venue' },
  { id: 'owner/maintenance', label: 'Maintenance', icon: 'wrench' },
  { id: 'owner/bookings', label: 'Bookings', icon: 'ticket' },
  { id: 'owner/analytics', label: 'Analytics', icon: 'chart' },
  { id: 'owner/profile', label: 'Profile', icon: 'user' },
]

function OwnerApp({ page, onLogout }) {
  return (
    <StaffShell area="Owner" links={LINKS} page={page} onLogout={onLogout}>
      {page === 'owner/venues' && <OwnerVenues />}
      {page === 'owner/maintenance' && <OwnerMaintenance />}
      {page === 'owner/bookings' && <OwnerBookings />}
      {page === 'owner/profile' && <Profile />}
      {page === 'owner/analytics' && (
        <>
          <PageTitle title="Analytics" />
          <StatsCharts load={getOwnerStats} />
        </>
      )}
    </StaffShell>
  )
}

export default OwnerApp
