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
import { signupSchema, type SignupValues } from './schemas'
import styles from './AuthForm.module.css'

const FIELDS = ['first_name', 'last_name', 'email', 'password'] as const

export function SignupPage() {
  useDocumentTitle('Sign up')
  const { register: registerAccount } = useAuth()
  const location = useLocation()
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: { first_name: '', last_name: '', email: '', password: '' },
  })

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null)
    try {
      // Registration returns a token, so the user is signed in immediately.
      await registerAccount(values)
    } catch (error) {
      setFormError(applyApiErrors(error, setError, FIELDS))
    }
  })

  return (
    <>
      <div className={styles.header}>
        <h1 className={styles.title}>Create your account</h1>
        <p className={styles.subtitle}>Start organizing your team&apos;s work in minutes.</p>
      </div>

      <form className={styles.form} onSubmit={onSubmit} noValidate>
        {formError && <Alert tone="error">{formError}</Alert>}

        <div className={styles.row}>
          <FormField
            label="First name"
            htmlFor="signup-first-name"
            error={errors.first_name?.message}
            required
          >
            <Input
              id="signup-first-name"
              autoComplete="given-name"
              invalid={Boolean(errors.first_name)}
              autoFocus
              {...register('first_name')}
            />
          </FormField>
          <FormField
            label="Last name"
            htmlFor="signup-last-name"
            error={errors.last_name?.message}
            required
          >
            <Input
              id="signup-last-name"
              autoComplete="family-name"
              invalid={Boolean(errors.last_name)}
              {...register('last_name')}
            />
          </FormField>
        </div>

        <FormField label="Email" htmlFor="signup-email" error={errors.email?.message} required>
          <Input
            id="signup-email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            leadingIcon={<Mail size={16} />}
            invalid={Boolean(errors.email)}
            {...register('email')}
          />
        </FormField>

        <FormField
          label="Password"
          htmlFor="signup-password"
          error={errors.password?.message}
          required
        >
          <PasswordInput
            id="signup-password"
            autoComplete="new-password"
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
          {isSubmitting ? 'Creating account…' : 'Create account'}
        </Button>
      </form>

      <p className={styles.switch}>
        Already have an account?{' '}
        <Link to={paths.login} state={location.state}>
          Log in
        </Link>
      </p>
    </>
  )
}
