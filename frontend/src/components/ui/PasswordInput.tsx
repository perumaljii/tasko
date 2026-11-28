import { useState } from 'react'
import { Eye, EyeOff, Lock } from 'lucide-react'
import { Button } from './Button'
import { Input, type InputProps } from './Input'

export type PasswordInputProps = Omit<InputProps, 'type' | 'leadingIcon' | 'trailing'>

export function PasswordInput(props: PasswordInputProps) {
  const [isVisible, setIsVisible] = useState(false)

  return (
    <Input
      {...props}
      type={isVisible ? 'text' : 'password'}
      leadingIcon={<Lock size={16} />}
      trailing={
        <Button
          variant="ghost"
          size="sm"
          iconOnly
          aria-label={isVisible ? 'Hide password' : 'Show password'}
          aria-pressed={isVisible}
          onClick={() => setIsVisible((visible) => !visible)}
        >
          {isVisible ? <EyeOff size={16} aria-hidden /> : <Eye size={16} aria-hidden />}
        </Button>
      }
    />
  )
}
