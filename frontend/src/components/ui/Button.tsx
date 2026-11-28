import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { LoaderCircle } from 'lucide-react'
import { buttonClassName, buttonSpinnerClassName, type ButtonStyleOptions } from './buttonStyles'

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    Omit<ButtonStyleOptions, 'className'> {
  /** Shows a spinner and disables the button to prevent duplicate submissions. */
  isLoading?: boolean
  icon?: ReactNode
}

export function Button({
  variant,
  size,
  fullWidth,
  iconOnly,
  isLoading = false,
  icon,
  disabled,
  className,
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClassName({ variant, size, fullWidth, iconOnly, className })}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      {...rest}
    >
      {isLoading ? <LoaderCircle className={buttonSpinnerClassName} aria-hidden /> : icon}
      {children}
    </button>
  )
}
