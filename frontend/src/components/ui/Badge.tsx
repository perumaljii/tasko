import type { HTMLAttributes, ReactNode } from 'react'
import styles from './Badge.module.css'

export type BadgeTone = 'neutral' | 'blue' | 'green' | 'orange' | 'red' | 'purple'

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone
  icon?: ReactNode
  uppercase?: boolean
  mono?: boolean
}

export function Badge({
  tone = 'neutral',
  icon,
  uppercase = false,
  mono = false,
  className,
  children,
  ...rest
}: BadgeProps) {
  return (
    <span
      className={[
        styles.badge,
        styles[tone],
        uppercase && styles.uppercase,
        mono && styles.mono,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {icon}
      {children}
    </span>
  )
}
