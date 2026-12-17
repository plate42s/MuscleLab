import type { ComponentType, SVGProps } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { ShellUiProvider, useShellUi } from '../context/ShellUiContext'
import {
  IconCoach,
  IconComida,
  IconEntrenar,
  IconHoy,
  IconPerfil,
  IconProgreso,
  IconUsuarios,
  LogoMark,
} from './icons'

type IconComp = ComponentType<{ size?: number; className?: string } & SVGProps<SVGSVGElement>>

type NavItem = { to: string; label: string; end?: boolean; Icon: IconComp }

const baseNav: NavItem[] = [
  { to: '/', label: 'Hoy', end: true, Icon: IconHoy },
  { to: '/entrenar', label: 'Entrenar', Icon: IconEntrenar },
  { to: '/progreso', label: 'Progreso', Icon: IconProgreso },
  { to: '/comida', label: 'Comida', Icon: IconComida },
  { to: '/coach', label: 'Coach', Icon: IconCoach },
  { to: '/perfil', label: 'Perfil', Icon: IconPerfil },
]

/** Bottom bar móvil: 4 acciones principales. Comida/Coach/Usuarios van en Perfil. */
const mobileNav: NavItem[] = [
  { to: '/', label: 'Hoy', end: true, Icon: IconHoy },
  { to: '/entrenar', label: 'Entrenar', Icon: IconEntrenar },
  { to: '/progreso', label: 'Progreso', Icon: IconProgreso },
  { to: '/perfil', label: 'Perfil', Icon: IconPerfil },
]

function shortDateLabel(date = new Date()) {
  const raw = date.toLocaleDateString('es-MX', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })
  return raw.replace(/\./g, '').replace(',', '')
}

function LayoutShell() {
  const { profile } = useAuth()
  const { sessionActive } = useShellUi()
  const isAdmin = profile?.role === 'admin'
  const dateLabel = shortDateLabel()

  const desktopNav: NavItem[] = isAdmin
    ? [
        ...baseNav.slice(0, 5),
        { to: '/usuarios', label: 'Usuarios', Icon: IconUsuarios },
        baseNav[5],
      ]
    : baseNav

  const showMobileNav = !sessionActive

  return (
    <div className="ml-shell min-h-screen">
      <div className="mx-auto flex min-h-screen w-full max-w-[1280px] flex-col px-4 pt-4 md:px-[26px] md:pt-5">
        {/* Cabecera móvil: sin caja */}
        <header className="flex items-center justify-between gap-3 md:hidden">
          <div className="flex min-w-0 items-center gap-2">
            <LogoMark size={36} />
            <p className="truncate font-display text-[22px] leading-none ml-title">MuscleLab</p>
          </div>
          <p className="shrink-0 text-[13px] ml-muted">{dateLabel}</p>
        </header>

        {/* Barra superior escritorio */}
        <header className="hidden items-center justify-between gap-4 md:flex">
          <div className="flex min-w-0 items-center gap-2">
            <LogoMark size={40} />
            <p className="font-display text-[28px] leading-none ml-title">MuscleLab</p>
          </div>

          <nav
            className="ml-top-nav flex min-w-0 items-center gap-1 overflow-x-auto px-1.5 py-1.5"
            aria-label="Navegación principal"
          >
            {desktopNav.map(({ to, label, end, Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                aria-label={label}
                title={label}
                className={({ isActive }) =>
                  [
                    'inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full px-3 text-sm font-semibold transition lg:px-4',
                    isActive ? 'ml-nav-active' : 'ml-nav-idle',
                  ].join(' ')
                }
              >
                <Icon className="h-5 w-5 shrink-0" size={20} />
                <span className="hidden lg:inline">{label}</span>
              </NavLink>
            ))}
          </nav>

          <p className="shrink-0 text-sm ml-muted">{dateLabel}</p>
        </header>

        <main
          className={[
            'min-w-0 flex-1 pt-3 md:pt-4',
            showMobileNav ? 'pb-[5.5rem] md:pb-6' : 'pb-6',
          ].join(' ')}
        >
          <Outlet />
        </main>
      </div>

      {/* Bottom nav móvil — pill flotante; oculta en sesión activa */}
      {showMobileNav && (
        <nav
          className="pointer-events-none fixed inset-x-0 bottom-0 z-20 px-3.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden"
          aria-label="Navegación móvil"
        >
          <div className="ml-bottom-nav pointer-events-auto mx-auto grid max-w-md grid-cols-4 gap-1 p-1.5">
            {mobileNav.map(({ to, label, end, Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                aria-label={label}
                className={({ isActive }) =>
                  [
                    'flex min-h-[3.25rem] flex-col items-center justify-center gap-1 rounded-[20px] px-1 py-2 text-center text-[11px] font-semibold transition',
                    isActive ? 'ml-nav-mobile-active' : 'ml-nav-idle',
                  ].join(' ')
                }
              >
                <Icon className="h-5 w-5" size={20} />
                <span className="truncate leading-none">{label}</span>
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </div>
  )
}

export function Layout() {
  return (
    <ShellUiProvider>
      <LayoutShell />
    </ShellUiProvider>
  )
}
