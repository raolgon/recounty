import { Link, useLocation } from 'react-router-dom'
import { cn } from '../lib/utils'
import EventLogo from '../assets/eventracker.svg'
import ThemeSwitcher from './ThemeSwitcher'

interface HeaderProps {
  className?: string
}

export default function Header({ className }: HeaderProps) {
  const location = useLocation()

  const navItems = [
    { path: '/', label: 'Home' },
    { path: '/Counter', label: 'Counter' },
    // { path: '/teams', label: 'Team Dashboard' }
  ]

  return (
    <header className={cn(
      'navbar bg-base-200 shadow-sm',
      className
    )}>
      <div className="navbar-start">
        <Link
          to="/"
          className={cn(
            'btn btn-ghost text-xl flex items-center gap-2'
          )}
        >
          <img
            src={EventLogo}
            alt="Recounty Logo"
            className="size-10"
          />
          Recounty
        </Link>
      </div>

      <nav className="navbar-center hidden lg:flex">
        <ul className="menu menu-horizontal px-1">
          {navItems.map((item) => (
            <li key={item.path}>
              <Link
                to={item.path}
                className={cn(
                  'px-4 py-2 rounded-lg transition-colors',
                  location.pathname === item.path
                    ? 'bg-primary text-primary-content'
                    : 'hover:bg-base-200'
                )}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="navbar-end">
        <ThemeSwitcher className="mr-2" />
        <div className="dropdown dropdown-end">
          <button
            tabIndex={0}
            className="btn btn-ghost lg:hidden"
            aria-label="Open menu"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M4 6h16M4 12h8m-8 6h16"
              />
            </svg>
          </button>
          <ul
            tabIndex={0}
            className="menu menu-sm dropdown-content mt-3 z-[1] p-2 shadow bg-base-100 rounded-box w-52"
          >
            {navItems.map((item) => (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={cn(
                    location.pathname === item.path ? 'bg-primary text-primary-content' : ''
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        {/* <button className="btn btn-primary">Login</button> */}
      </div>
    </header>
  )
}