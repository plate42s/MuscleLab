import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement> & {
  size?: number
}

function baseProps({ size = 24, ...props }: IconProps) {
  return {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none' as const,
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const,
    ...props,
  }
}

export function IconHoy(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 2.5V7M16 2.5V7" />
      <rect x="7" y="13.5" width="4" height="4" fill="currentColor" />
    </svg>
  )
}

export function IconEntrenar(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M6.5 2v10M17.5 2v10" />
      <circle cx="6.5" cy="16.5" r="4.5" />
      <circle cx="17.5" cy="16.5" r="4.5" />
    </svg>
  )
}

export function IconProgreso(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M3 20h5v-5h5v-5h5V5h3" />
    </svg>
  )
}

export function IconComida(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M3 12h18a9 9 0 0 1-18 0ZM9 3c-1.5 2 1.5 3 0 5.5M15 3c-1.5 2 1.5 3 0 5.5" />
    </svg>
  )
}

export function IconCoach(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <circle cx="9" cy="15" r="6" />
      <circle cx="9" cy="15" r="1.5" />
      <path d="M9 9h12v4.5h-6.5M12 2.5V6M6.5 3.5 8 6" />
    </svg>
  )
}

export function IconPerfil(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <circle cx="12" cy="8" r="4.5" />
      <path d="M4 21.5c0-4.5 3.6-7 8-7s8 2.5 8 7" />
    </svg>
  )
}

export function IconUsuarios(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <circle cx="9" cy="8" r="3.8" />
      <path d="M2 20.5c0-4 3-6 7-6s7 2 7 6M16 4.8a3.5 3.5 0 0 1 0 6.6M18 14.8c2.5.8 4 2.8 4 5.7" />
    </svg>
  )
}

export function IconDescanso(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <circle cx="12" cy="14" r="8" />
      <path d="M12 14V9.5M9 2h6M12 2v4" />
    </svg>
  )
}

export function LogoMark({
  size = 36,
  className,
  title = 'MuscleLab',
}: {
  size?: number
  className?: string
  title?: string
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      role="img"
      aria-label={title}
      className={className}
    >
      <rect x="3" y="11" width="4.6" height="22" rx="2.3" fill="#121211" />
      <rect x="9.2" y="3" width="4.6" height="30" rx="2.3" fill="#121211" />
      <rect x="15.4" y="12" width="4.6" height="21" rx="2.3" fill="#121211" />
      <rect x="21.6" y="21" width="4.6" height="12" rx="2.3" fill="#E9B800" />
      <rect x="27.8" y="12" width="4.6" height="21" rx="2.3" fill="#121211" />
      <rect x="34" y="3" width="4.6" height="30" rx="2.3" fill="#121211" />
      <rect x="40.2" y="11" width="4.6" height="22" rx="2.3" fill="#121211" />
      <rect x="3" y="36.5" width="42" height="2" rx="1" fill="#121211" />
      <rect x="3.3" y="40" width="1.5" height="6" fill="#121211" />
      <rect x="7.4" y="40" width="1.5" height="3" fill="#121211" />
      <rect x="11.4" y="40" width="1.5" height="3" fill="#121211" />
      <rect x="15.5" y="40" width="1.5" height="3" fill="#121211" />
      <rect x="19.6" y="40" width="1.5" height="3" fill="#121211" />
      <rect x="23.7" y="40" width="1.5" height="6" fill="#121211" />
      <rect x="27.7" y="40" width="1.5" height="3" fill="#121211" />
      <rect x="31.8" y="40" width="1.5" height="3" fill="#121211" />
      <rect x="35.9" y="40" width="1.5" height="3" fill="#121211" />
      <rect x="39.9" y="40" width="1.5" height="3" fill="#121211" />
      <rect x="44" y="40" width="1.5" height="6" fill="#121211" />
    </svg>
  )
}
