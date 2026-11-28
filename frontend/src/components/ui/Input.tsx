import type {
  InputHTMLAttributes,
  ReactNode,
  Ref,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react'
import styles from './Field.module.css'

interface ControlProps {
  /** Marks the control invalid and links it to the FormField error message. */
  invalid?: boolean
}

function describedBy(id: string | undefined, invalid: boolean | undefined) {
  return id && invalid ? `${id}-error` : undefined
}

export interface InputProps extends InputHTMLAttributes<HTMLInputElement>, ControlProps {
  ref?: Ref<HTMLInputElement>
  leadingIcon?: ReactNode
  trailing?: ReactNode
}

export function Input({ invalid, leadingIcon, trailing, className, id, ...rest }: InputProps) {
  const input = (
    <input
      id={id}
      className={[styles.control, className].filter(Boolean).join(' ')}
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy(id, invalid)}
      {...rest}
    />
  )

  if (!leadingIcon && !trailing) return input

  return (
    <div className={[styles.inputWrapper, trailing && styles.withTrailing].filter(Boolean).join(' ')}>
      {leadingIcon && (
        <span className={styles.leadingIcon} aria-hidden>
          {leadingIcon}
        </span>
      )}
      {input}
      {trailing && <span className={styles.trailing}>{trailing}</span>}
    </div>
  )
}

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement>, ControlProps {
  ref?: Ref<HTMLTextAreaElement>
}

export function Textarea({ invalid, className, id, ...rest }: TextareaProps) {
  return (
    <textarea
      id={id}
      className={[styles.control, styles.textarea, className].filter(Boolean).join(' ')}
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy(id, invalid)}
      {...rest}
    />
  )
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement>, ControlProps {
  ref?: Ref<HTMLSelectElement>
}

export function Select({ invalid, className, id, children, ...rest }: SelectProps) {
  return (
    <select
      id={id}
      className={[styles.control, styles.select, className].filter(Boolean).join(' ')}
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy(id, invalid)}
      {...rest}
    >
      {children}
    </select>
  )
}
