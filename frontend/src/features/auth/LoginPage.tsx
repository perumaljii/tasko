import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useLocation } from 'react-router'
import { Mail } from 'lucide-react'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { FormField } from '../../components/ui/FormField'
import { Input } from '../../components/ui/Input'
import { PasswordInput } from '../../components/ui/PasswordInput'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { paths } from '../../routes/paths'
import { applyApiErrors } from '../../utils/forms'
import { useAuth } from './authContext'
import { loginSchema, type LoginValues } from './schemas'
import styles from './AuthForm.module.css'

export function LoginPage() {
  useDocumentTitle('Log in')
  const { login, sessionEndReason } = useAuth()
  const location = useLocation()
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null)
    try {
      // On success the public-route guard redirects to the original destination.
      await login(values)
    } catch (error) {
      setFormError(applyApiErrors(error, setError, ['email', 'password']))
    }
  })

  return (
    <>
      <div className={styles.header}>
        <h1 className={styles.title}>Welcome back</h1>
        <p className={styles.subtitle}>Log in to continue to your workspaces.</p>
      </div>

      <form className={styles.form} onSubmit={onSubmit} noValidate>
        {sessionEndReason === 'expired' && !formError && (
          <Alert tone="warning">Your session has expired. Please log in again.</Alert>
        )}
        {formError && <Alert tone="error">{formError}</Alert>}

        <FormField label="Email" htmlFor="login-email" error={errors.email?.message} required>
          <Input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            leadingIcon={<Mail size={16} />}
            invalid={Boolean(errors.email)}
            autoFocus
            {...register('email')}
          />
        </FormField>

        <FormField
          label="Password"
          htmlFor="login-password"
          error={errors.password?.message}
          required
        >
          <PasswordInput
            id="login-password"
            autoComplete="current-password"
            placeholder="Enter your password"
            invalid={Boolean(errors.password)}
            {...register('password')}
          />
        </FormField>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          isLoading={isSubmitting}
          className={styles.submit}
        >
          {isSubmitting ? 'Logging in…' : 'Log in'}
        </Button>
      </form>

      <p className={styles.switch}>
        Don&apos;t have an account?{' '}
        <Link to={paths.signup} state={location.state}>
          Sign up
        </Link>
      </p>
    </>
  )
}
