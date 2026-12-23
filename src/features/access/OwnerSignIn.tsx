import { useId, useState, type FormEvent } from 'react'
import { Button, ButtonLink } from '@/components/common/Button.tsx'
import { Text } from '@/components/common/Text.tsx'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.ts'
import { routes } from '@/types/routes.ts'
import { formatDocumentTitle } from '@/utils/documentTitle.ts'
import { accessCopy } from './ownerAccess.ts'
import type { OwnerAuthApi } from './ownerAuth.ts'
import type { PasswordSignInResult } from './ownerSession.ts'
import styles from './OwnerAccessGate.module.scss'

type OwnerSignInProps = {
  auth: OwnerAuthApi
}

export function OwnerSignIn({ auth }: OwnerSignInProps) {
  const emailId = useId()
  const passwordId = useId()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<Exclude<PasswordSignInResult['status'], 'signed_in'> | null>(null)

  useDocumentTitle(formatDocumentTitle('Login'))

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) {
      return
    }
    setPending(true)
    const result = await auth.signInWithPassword(email, password)
    setPending(false)
    if (result.status !== 'signed_in') {
      setError(result.status)
    } else {
      setError(null)
    }
  }

  const emailInvalid = error === 'invalid_email'
  const passwordInvalid = error === 'invalid_password'
  const formError = error && !emailInvalid && !passwordInvalid ? messageForSignIn(error) : null

  return (
    <section className={styles.locked} aria-labelledby="owner-lock-title">
      <h1 id="owner-lock-title" className={styles.title}>
        {accessCopy.title}
      </h1>
      <form className={styles.form} onSubmit={onSubmit} noValidate aria-busy={pending}>
        <Text tone="muted">{accessCopy.body}</Text>
        <div className={styles.field}>
          <label htmlFor={emailId}>{accessCopy.emailLabel}</label>
          <input
            id={emailId}
            name="username"
            type="email"
            inputMode="email"
            autoComplete="username"
            maxLength={254}
            value={email}
            aria-invalid={emailInvalid ? true : undefined}
            aria-describedby={emailInvalid ? `${emailId}-error` : undefined}
            onChange={(event) => {
              setEmail(event.target.value)
              setError(null)
            }}
          />
          {emailInvalid ? (
            <p id={`${emailId}-error`} className={styles.error} role="alert">
              {accessCopy.invalidEmail}
            </p>
          ) : null}
        </div>
        <div className={styles.field}>
          <label htmlFor={passwordId}>{accessCopy.passwordLabel}</label>
          <input
            id={passwordId}
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            aria-invalid={passwordInvalid ? true : undefined}
            aria-describedby={passwordInvalid ? `${passwordId}-error` : undefined}
            onChange={(event) => {
              setPassword(event.target.value)
              setError(null)
            }}
          />
          {passwordInvalid ? (
            <p id={`${passwordId}-error`} className={styles.error} role="alert">
              {accessCopy.invalidPassword}
            </p>
          ) : null}
        </div>
        {formError ? (
          <p className={styles.error} role="alert">
            {formError}
          </p>
        ) : null}
        <div className={styles.actions}>
          <Button type="submit" disabled={pending}>
            {pending ? accessCopy.submitting : accessCopy.submit}
          </Button>
          <ButtonLink to={routes.entry} variant="quiet">
            {accessCopy.back}
          </ButtonLink>
        </div>
      </form>
    </section>
  )
}

function messageForSignIn(status: Exclude<PasswordSignInResult['status'], 'signed_in'>): string {
  switch (status) {
    case 'invalid_email':
      return accessCopy.invalidEmail
    case 'invalid_password':
      return accessCopy.invalidPassword
    case 'invalid_credentials':
      return accessCopy.invalidCredentials
    case 'email_not_confirmed':
      return accessCopy.emailNotConfirmed
    case 'rate_limited':
      return accessCopy.rateLimited
    case 'unavailable':
      return accessCopy.unavailable
    default:
      return accessCopy.failed
  }
}
