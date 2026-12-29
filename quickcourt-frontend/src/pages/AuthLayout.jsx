import CourtArt from '../components/CourtArt.jsx'
import { Brand } from '../components/ui.jsx'

// The court picture beside the login and sign up forms.
function AuthLayout({ title, subtitle, children }) {
  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="relative min-h-44 overflow-hidden lg:order-2">
        <CourtArt viewBox="-250 -230 500 460" className="absolute inset-0 size-full" />
      </div>
      <div className="flex flex-col px-6 py-8 sm:px-12">
        <Brand />
        <div className="rise mx-auto my-auto w-full max-w-md py-10">
          <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
          <p className="mt-2 text-muted">{subtitle}</p>
          {children}
        </div>
      </div>
    </main>
  )
}

export default AuthLayout
