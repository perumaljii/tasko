import { UserRound } from 'lucide-react'
import { initials } from '../../utils/format'
import styles from './Avatar.module.css'

// Muted palette with enough contrast for white initials (WCAG AA for large text).
const PALETTE = ['#4054d6', '#0f7b6c', '#9a4a00', '#7a3fb8', '#b42318', '#1f6f9f', '#5a6b1f', '#a0306e']

function colorFor(seed: string) {
  let hash = 0
  for (const char of seed) hash = (hash * 31 + char.charCodeAt(0)) | 0
  return PALETTE[Math.abs(hash) % PALETTE.length]
}

export interface AvatarProps {
  /** Display name used for initials. Omit to render an "unassigned" placeholder. */
  name?: string | null
  /** Stable value (e.g. user id) used to pick a color; defaults to the name. */
  seed?: string
  size?: 'xs' | 'sm' | 'md' | 'lg'
  shape?: 'circle' | 'square'
  /** Decorative avatars sit next to a visible name, so they are hidden from screen readers. */
  decorative?: boolean
}

export function Avatar({ name, seed, size = 'md', shape = 'circle', decorative = true }: AvatarProps) {
  const className = [styles.avatar, styles[size], shape === 'square' && styles.square]
    .filter(Boolean)
    .join(' ')

  if (!name) {
    return (
      <span className={`${className} ${styles.empty}`} aria-hidden={decorative || undefined}>
        <UserRound size={size === 'lg' ? 18 : 12} aria-hidden />
      </span>
    )
  }

  return (
    <span
      className={className}
      style={{ background: colorFor(seed ?? name), color: '#fff' }}
      aria-hidden={decorative || undefined}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : name}
      title={decorative ? undefined : name}
    >
      {initials(name)}
    </span>
  )
}
