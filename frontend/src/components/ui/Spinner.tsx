import { LoaderCircle } from 'lucide-react'
import styles from './States.module.css'

export interface SpinnerProps {
  size?: number
  /** Accessible label; the spinner is decorative when omitted. */
  label?: string
}

export function Spinner({ size = 20, label }: SpinnerProps) {
  return (
    <LoaderCircle
      size={size}
      className={styles.spinner}
      role={label ? 'status' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  )
}

export interface PageLoaderProps {
  label?: string
  fullscreen?: boolean
}

export function PageLoader({ label = 'Loading…', fullscreen = false }: PageLoaderProps) {
  return (
    <div
      className={[styles.loader, fullscreen && styles.fullscreen].filter(Boolean).join(' ')}
      role="status"
      aria-live="polite"
    >
      <Spinner size={28} />
      <span>{label}</span>
    </div>
  )
}
