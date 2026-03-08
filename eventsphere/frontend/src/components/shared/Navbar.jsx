import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Bell, Calendar, Users, LayoutDashboard, LogOut, Menu, X, Moon, Sun, BarChart2, User } from 'lucide-react'
import { useState } from 'react'

export default function Navbar() {
  const { user, logout, darkMode, setDarkMode } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [open, setOpen] = useState(false)

  const isAdmin = user?.role === 'admin'

  const links = isAdmin
    ? [
        { to: '/admin', label: 'Dashboard', icon: LayoutDashboard },
        { to: '/admin/events', label: 'Events', icon: Calendar },
        { to: '/admin/users', label: 'Users', icon: Users },
        { to: '/admin/analytics', label: 'Analytics', icon: BarChart2 },
      ]
    : [
        { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { to: '/events', label: 'Events', icon: Calendar },
        { to: '/teams', label: 'My Teams', icon: Users },
        { to: '/notifications', label: 'Notifications', icon: Bell },
        { to: '/profile', label: 'Profile', icon: User },
      ]

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const isActive = (to) => location.pathname === to

  return (
    <nav className="bg-brand-900 dark:bg-gray-950 border-b border-brand-800 dark:border-gray-800 text-white shadow-lg sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-brand-400 to-brand-600 rounded-xl flex items-center justify-center font-black text-white text-sm shadow">
              ES
            </div>
            <span className="font-bold text-lg tracking-tight">EventSphere</span>
            {isAdmin && (
              <span className="ml-1 px-2 py-0.5 bg-brand-700 rounded-lg text-xs font-semibold text-brand-200 border border-brand-600">
                Admin
              </span>
            )}
          </div>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-0.5">
            {links.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${
                  isActive(to)
                    ? 'bg-white/15 text-white'
                    : 'text-brand-200 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon size={15} />
                {label}
              </Link>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-2">
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-lg text-brand-200 hover:bg-white/10 hover:text-white transition-all"
              title="Toggle dark mode"
            >
              {darkMode ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <div className="w-px h-5 bg-brand-700 mx-1" />
            <div className="w-8 h-8 bg-brand-600 rounded-full flex items-center justify-center text-xs font-bold uppercase">
              {user?.name?.[0] || '?'}
            </div>
            <span className="text-sm text-brand-200 font-medium">{user?.name}</span>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-brand-300 hover:text-white text-sm ml-1 px-2 py-1.5 rounded-lg hover:bg-white/10 transition-all"
            >
              <LogOut size={15} />
            </button>
          </div>

          {/* Mobile */}
          <div className="md:hidden flex items-center gap-2">
            <button onClick={() => setDarkMode(!darkMode)} className="p-2 text-brand-200">
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button className="p-2 text-brand-200" onClick={() => setOpen(!open)}>
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div className="md:hidden bg-brand-900 dark:bg-gray-950 border-t border-brand-800 px-4 pb-4 space-y-0.5">
          {links.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to} onClick={() => setOpen(false)}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm transition-all ${
                isActive(to) ? 'bg-white/15 text-white' : 'text-brand-200 hover:bg-white/10 hover:text-white'
              }`}>
              <Icon size={16} />{label}
            </Link>
          ))}
          <button onClick={handleLogout} className="flex items-center gap-2.5 px-3 py-2.5 text-sm text-brand-300 hover:text-white w-full rounded-lg hover:bg-white/10 transition-all">
            <LogOut size={16} /> Logout
          </button>
        </div>
      )}
    </nav>
  )
}
