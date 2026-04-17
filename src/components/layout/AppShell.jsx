import Footer from './Footer'
import Navbar from './Navbar'

export default function AppShell({ children }) {
  return (
    <div className="min-h-screen bg-base-200">
      <Navbar />
      <main className="container-shell py-8">{children}</main>
      <Footer />
    </div>
  )
}
