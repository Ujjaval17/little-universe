import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { Button } from '@/components/common/Button.tsx'
import { Text } from '@/components/common/Text.tsx'
import { submitWish, type WishSubmission } from '../submitWish.ts'
import { isHoneypotFilled, validateWish, type WishDraft, type WishFieldErrors } from '../wishRules.ts'
import styles from './WishForm.module.scss'

const emptyDraft: WishDraft = {
  name: '',
  message: '',
  website: '',
}

type WishFormProps = {
  submit?: (draft: WishDraft) => Promise<WishSubmission>
}

export function WishForm({ submit = submitWish }: WishFormProps) {
  const nameId = useId()
  const messageId = useId()
  const websiteId = useId()
  const confirmationRef = useRef<HTMLHeadingElement>(null)
  const [draft, setDraft] = useState<WishDraft>(emptyDraft)
  const [errors, setErrors] = useState<WishFieldErrors>({})
  const [submission, setSubmission] = useState<WishSubmission | null>(null)
  const [pending, setPending] = useState(false)

  useEffect(() => {
    if (submission?.status === 'sent') {
      confirmationRef.current?.focus()
    }
  }, [submission])

  if (submission?.status === 'sent') {
    return (
      <section className={styles.confirmation} aria-live="polite">
        <h2 ref={confirmationRef} tabIndex={-1} className={styles.confirmationTitle}>
          The wish is received.
        </h2>
        <Text>Thank you. It will be read before it is shared.</Text>
      </section>
    )
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) {
      return
    }

    if (!isHoneypotFilled(draft)) {
      const nextErrors = validateWish(draft)
      setErrors(nextErrors)
      if (Object.keys(nextErrors).length > 0) {
        setSubmission(null)
        return
      }
    }

    setPending(true)
    const result = await submit(draft)
    setPending(false)
    setSubmission(result)
  }

  function update(field: keyof WishDraft, value: string) {
    setDraft((current) => ({ ...current, [field]: value }))
    setSubmission(null)
  }

  const formMessage = submission ? messageFor(submission.status) : ''

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate aria-busy={pending}>
      <Text>Leave a wish. It is held until it is read.</Text>
      <div className={styles.field}>
        <label htmlFor={nameId}>Your name</label>
        <input
          id={nameId}
          name="name"
          autoComplete="name"
          maxLength={80}
          value={draft.name}
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? `${nameId}-error` : undefined}
          onChange={(event) => {
            update('name', event.target.value)
          }}
        />
        {errors.name ? (
          <p id={`${nameId}-error`} className={styles.error} role="alert">
            {errors.name}
          </p>
        ) : null}
      </div>
      <div className={styles.field}>
        <label htmlFor={messageId}>Your wish</label>
        <textarea
          id={messageId}
          name="message"
          rows={6}
          maxLength={800}
          value={draft.message}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={errors.message ? `${messageId}-error` : undefined}
          onChange={(event) => {
            update('message', event.target.value)
          }}
        />
        {errors.message ? (
          <p id={`${messageId}-error`} className={styles.error} role="alert">
            {errors.message}
          </p>
        ) : null}
      </div>
      <div className={styles.honey} aria-hidden="true">
        <label htmlFor={websiteId}>Website</label>
        <input
          id={websiteId}
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={draft.website}
          onChange={(event) => {
            update('website', event.target.value)
          }}
        />
      </div>
      {formMessage ? (
        <p className={styles.error} role="alert">
          {formMessage}
        </p>
      ) : null}
      <Button type="submit" disabled={pending}>
        {pending ? 'Sending' : 'Send the wish'}
      </Button>
    </form>
  )
}

function messageFor(status: Exclude<WishSubmission['status'], 'sent'>): string {
  if (status === 'unavailable') {
    return 'Wishes cannot be sent until this space is connected.'
  }
  if (status === 'rate_limited') {
    return 'Please wait a little while before sending another wish.'
  }
  if (status === 'invalid') {
    return 'Check the wish and try again.'
  }
  return 'The wish could not be sent. Please try again.'
}
