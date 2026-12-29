import CourtArt from '../components/CourtArt.jsx'
import Icon from '../components/Icon.jsx'
import { Brand } from '../components/ui.jsx'

// The full-screen page shared by "not found" and "not authorized".
function StatusPage({ code, title, ball, children, actions }) {
  return (
    <main className="grid min-h-screen bg-white md:grid-cols-2">
      <div className="relative min-h-56 overflow-hidden md:order-2">
        <CourtArt ball={ball} viewBox={ball === 'out' ? '40 -190 340 340' : '-190 -150 340 340'} className="absolute inset-0 size-full" />
      </div>
      <div className="flex flex-col px-6 py-8 sm:px-12">
        <Brand />
        <div className="rise my-auto max-w-md py-10">
          <p className="display text-7xl font-extrabold text-court-600">{code}</p>
          <h1 className="mt-4 text-3xl font-bold sm:text-4xl">{title}</h1>
          <p className="mt-3 text-muted">{children}</p>
          <div className="mt-7 flex flex-wrap gap-3">{actions}</div>
        </div>
      </div>
    </main>
  )
}

export function NotFound({ home, message }) {
  return (
    <StatusPage code="404" title="Page not found" ball="out"
      actions={<a href={`${import.meta.env.BASE_URL}#${home}`} className="btn btn-primary">
        {home === 'login' ? 'Go to log in' : 'Back to home'} <Icon name="arrow" />
      </a>}>
      {message || 'That one landed out. The page may have moved, or the address may be mistyped.'}
    </StatusPage>
  )
}

const ACCOUNT = { user: 'a player', owner: 'a facility owner', admin: 'an admin' }

export function NotAuthorized({ role, needed, home, onLogout }) {
  return (
    <StatusPage code="403" title="Not authorized" ball="net"
      actions={<>
        {home && <a href={`#${home}`} className="btn btn-primary">Back to home <Icon name="arrow" /></a>}
        <button type="button" onClick={onLogout} className="btn btn-quiet"><Icon name="logout" /> Log out</button>
      </>}>
      {home
        ? `This page is for ${ACCOUNT[needed]} account, and you are logged in as ${ACCOUNT[role]}.`
        : 'Your account does not have access to CourtSync.'}
    </StatusPage>
  )
}
