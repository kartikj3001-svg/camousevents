import { Routes, Route } from 'react-router-dom'
import { Navbar } from './components/Navbar'
import { Footer } from './components/Footer'
import { Home } from './pages/Home'
import { Explore } from './pages/Explore'
import { EventDetail } from './pages/EventDetail'
import { Login } from './pages/Login'
import { Signup } from './pages/Signup'
import { Dashboard } from './pages/Dashboard'
import { Admin } from './pages/Admin'

function App() {
  return (
    <div className="flex flex-col min-h-screen bg-ivory">
      <Navbar />
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/events/:id" element={<EventDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
              <span className="text-5xl">404</span>
              <p className="font-heading text-xl text-charcoal">Page not found</p>
              <a href="/" className="text-vermilion hover:underline font-body text-sm">Go home</a>
            </div>
          } />
        </Routes>
      </div>
      <Footer />
    </div>
  )
}

export default App
