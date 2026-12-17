import { Link, useLocation } from 'react-router'
import { ErrorMessage } from '../../components/common/ErrorMessage'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { PasswordInput } from '../../components/ui/PasswordInput'
import { useApiForm } from '../../hooks/useApiForm'
import { useAuth } from '../../hooks/useAuth'
import type { RegisterValues } from './types'

const INITIAL_VALUES: RegisterValues = {
  name: '',
  email: '',
  phone: '',
  password: '',
  password_confirmation: '',
}

/** GuestRoute opens the right page once the user is registered, because that also logs them in. */
export function RegisterPage() {
  const { register } = useAuth()
  const { state } = useLocation()
  const { formRef, field, handleSubmit, isSubmitting, formError } = useApiForm({
    initialValues: INITIAL_VALUES,
    onSubmit: register,
    clearOnError: ['password', 'password_confirmation'],
  })

  return (
    <>
      <title>Create an account | Task Manager</title>
      <h1 className="text-2xl font-semibold">Create an account</h1>

      <form ref={formRef} onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-5">
        {formError && <ErrorMessage message={formError} />}
        <Input label="Name" autoComplete="name" required {...field('name')} />
        <Input label="Email" type="email" autoComplete="email" required {...field('email')} />
        <Input
          label="Phone (optional)"
          type="tel"
          autoComplete="tel-national"
          hint="UAE mobile number, such as 0501234567"
          {...field('phone')}
        />
        <PasswordInput
          label="Password"
          autoComplete="new-password"
          hint="At least 8 characters"
          required
          {...field('password')}
        />
        <PasswordInput
          label="Confirm password"
          autoComplete="new-password"
          required
          {...field('password_confirmation')}
        />
        <Button type="submit" isLoading={isSubmitting}>
          Create account
        </Button>
      </form>

      <p className="mt-6 text-sm text-muted">
        Already have an account?{' '}
        <Link to="/login" state={state} className="rounded-sm font-medium text-brand underline">
          Log in
        </Link>
      </p>
    </>
  )
}
