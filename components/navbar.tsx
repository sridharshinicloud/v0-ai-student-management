'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Brain, BookOpen, Smile, Zap, Music, BarChart3, Settings, LogOut } from 'lucide-react'

interface NavbarProps {
  userName: string
  onLogout: () => void
}

export function Navbar({ userName, onLogout }: NavbarProps) {
  const pathname = usePathname()

  const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: Brain },
    { href: '/assignments', label: 'Assignments', icon: BookOpen },
    { href: '/mood', label: 'Mood', icon: Smile },
    { href: '/focus', label: 'Focus', icon: Zap },
    { href: '/schedule', label: 'Schedule', icon: BarChart3 },
    { href: '/breaks', label: 'Breaks', icon: Music },
  ]

  return (
    <nav className="sticky top-0 z-50 border-b border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/dashboard" className="flex items-center gap-2 mr-8">
            <Brain className="w-7 h-7 text-blue-600" />
            <span className="text-xl font-bold text-slate-900 dark:text-white hidden sm:inline">
              Calm Guide
            </span>
          </Link>

          {/* Nav Links */}
          <div className="hidden md:flex items-center gap-1 flex-1">
            {navItems.map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href}>
                <Button
                  variant={pathname === href ? 'default' : 'ghost'}
                  size="sm"
                  className={pathname === href ? 'bg-blue-600' : ''}
                >
                  <Icon className="w-4 h-4 mr-2" />
                  {label}
                </Button>
              </Link>
            ))}
          </div>

          {/* Right Section */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-600 dark:text-slate-400 hidden sm:inline">
              {userName}
            </span>
            <Link href="/settings">
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <Settings className="w-4 h-4" />
              </Button>
            </Link>
            <Button
              variant="ghost"
              size="sm"
              onClick={onLogout}
              className="h-8 w-8 p-0"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </nav>
  )
}
