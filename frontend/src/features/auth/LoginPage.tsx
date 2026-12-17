import { Link, useLocation } from 'react-router'
import { ErrorMessage } from '../../components/common/ErrorMessage'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { PasswordInput } from '../../components/ui/PasswordInput'
import { useApiForm } from '../../hooks/useApiForm'
import { useAuth } from '../../hooks/useAuth'
import type { LoginValues } from './types'

const INITIAL_VALUES: LoginValues = { email: '', password: '' }

/** GuestRoute opens the right page once the user is logged in. */
export function LoginPage() {
  const { login, endedBy } = useAuth()
  const { state } = useLocation()
  const { formRef, field, handleSubmit, isSubmitting, formError } = useApiForm({
    initialValues: INITIAL_VALUES,
    onSubmit: login,
    clearOnError: ['password'],
  })

  return (
    <>
      <title>Log in | Task Manager</title>
      <h1 className="text-2xl font-semibold">Log in</h1>
      {endedBy === 'expiry' && (
        <p role="status" className="mt-4 rounded-md bg-canvas p-4 text-sm">
          Your session has ended. Log in again to continue.
        </p>
      )}

      <form ref={formRef} onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-5">
        {formError && <ErrorMessage message={formError} />}
        <Input label="Email" type="email" autoComplete="email" required {...field('email')} />
        <PasswordInput label="Password" autoComplete="current-password" required {...field('password')} />
        <Button type="submit" isLoading={isSubmitting}>
          Log in
        </Button>
      </form>

      <p className="mt-6 text-sm text-muted">
        No account yet?{' '}
        <Link to="/register" state={state} className="rounded-sm font-medium text-brand underline">
          Create an account
        </Link>
      </p>
    </>
  )
}
