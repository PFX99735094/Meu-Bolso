import { useState, useEffect } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { LayoutDashboard, Calendar, User, Monitor, TrendingUp, TrendingDown } from 'lucide-react'

function HeaderBar({ isDesktop, onToggleDesktop }) {
  const location = useLocation()
  const [isVisible, setIsVisible] = useState(true)
  const [lastScrollY, setLastScrollY] = useState(0)

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY
      if (currentScrollY > lastScrollY && currentScrollY > 100) {
        setIsVisible(false)
      } else {
        setIsVisible(true)
      }
      setLastScrollY(currentScrollY)
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [lastScrollY])

  const navItems = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/recebiveis', icon: TrendingUp, label: 'Recebíveis' },
    { path: '/despesas', icon: TrendingDown, label: 'Despesas' },
    { path: '/perfil', icon: User, label: 'Perfil' },
  ]

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 bg-white shadow-sm transition-transform duration-300 ${isVisible ? 'translate-y-0' : '-translate-y-full'}`}>
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary-500 rounded-xl flex items-center justify-center">
            <span className="text-white font-bold text-sm">GF</span>
          </div>
          <span className="font-semibold text-gray-800 text-sm md:text-base">Gestão Financeira</span>
        </div>

        <button
          onClick={onToggleDesktop}
          className="flex items-center gap-2 px-3 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 transition-colors text-gray-600 text-xs"
        >
          <Monitor size={16} />
          <span className="hidden sm:inline">{isDesktop ? 'Mobile' : 'Desktop'}</span>
        </button>
      </div>

      <nav className="flex justify-around border-t border-gray-100 pb-safe">
        {navItems.map(({ path, icon: Icon, label }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 py-2 px-4 transition-colors relative ${
                isActive ? 'text-primary-500' : 'text-gray-400 hover:text-gray-600'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={20} />
                <span className="text-xs font-medium">{label}</span>
                {isActive && (
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-primary-500 rounded-full" />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </header>
  )
}

export default HeaderBar