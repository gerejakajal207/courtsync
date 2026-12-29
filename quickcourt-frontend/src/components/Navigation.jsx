import Icon from './Icon.jsx'
import { Brand } from './ui.jsx'

// links: [{ id, label, short, icon }]. The id is the address, e.g. #home.

// Phones: a bar of tabs along the bottom of the screen.
function BottomTabs({ links, page }) {
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
      <ul className="mx-auto flex max-w-xl">
        {links.map((link) => (
          <li key={link.id} className="min-w-0 flex-1">
            <a href={`#${link.id}`} aria-current={page === link.id ? 'page' : undefined}
              className={`relative flex min-h-15 flex-col items-center justify-center gap-1 text-xs font-semibold ${
                page === link.id ? 'text-court-600' : 'text-muted'
              }`}>
              {page === link.id && <span className="absolute top-0 h-1 w-10 rounded-b bg-court-600" />}
              <Icon name={link.icon} className="size-5.5" />
              {link.short || link.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

function LogoutButton({ onLogout, className }) {
  return (
    <button type="button" onClick={onLogout}
      className={`flex min-h-11 items-center gap-2.5 rounded-lg px-3 text-sm font-semibold transition ${className}`}>
      <Icon name="logout" /> Log out
    </button>
  )
}

// Players: links across the top.
export function PlayerShell({ links, page, onLogout, children }) {
  return (
    <div className="min-h-screen pb-20 lg:pb-0">
      <header className="sticky top-0 z-30 border-b border-line bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
          <a href="#home" aria-label="CourtSync home"><Brand /></a>
          <nav aria-label="Main" className="hidden h-full lg:block">
            <ul className="flex h-full gap-1">
              {links.map((link) => (
                <li key={link.id} className="h-full">
                  <a href={`#${link.id}`} aria-current={page === link.id ? 'page' : undefined}
                    className={`flex h-full items-center gap-2 border-b-3 px-3 pt-0.5 text-sm font-semibold transition ${
                      page === link.id ? 'border-court-600 text-court-700' : 'border-transparent text-muted hover:text-ink'
                    }`}>
                    <Icon name={link.icon} /> {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <LogoutButton onLogout={onLogout} className="-mr-3 text-muted hover:bg-red-50 hover:text-red-700" />
        </div>
      </header>
      {children}
      <BottomTabs links={links} page={page} />
    </div>
  )
}

// Owners and admins: links down the side.
export function StaffShell({ area, links, page, onLogout, children }) {
  return (
    <div className="min-h-screen pb-20 lg:pb-0 lg:pl-60">
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col bg-court-800 p-4 lg:flex">
        <a href={`#${links[0].id}`} className="px-2 pt-2 pb-8"><Brand area={area} light /></a>
        <nav aria-label="Main">
          <ul className="space-y-1">
            {links.map((link) => (
              <li key={link.id}>
                <a href={`#${link.id}`} aria-current={page === link.id ? 'page' : undefined}
                  className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-semibold transition ${
                    page === link.id ? 'bg-white text-court-800' : 'text-court-100 hover:bg-white/10'
                  }`}>
                  <Icon name={link.icon} /> {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <LogoutButton onLogout={onLogout} className="mt-auto text-court-100 hover:bg-white/10" />
      </aside>
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between bg-court-800 px-4 lg:hidden">
        <Brand area={area} light />
        <LogoutButton onLogout={onLogout} className="-mr-3 text-court-100" />
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-8 lg:py-10">{children}</main>
      <BottomTabs links={links} page={page} />
    </div>
  )
}
