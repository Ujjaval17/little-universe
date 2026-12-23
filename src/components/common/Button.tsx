import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import styles from './Button.module.scss'

type ButtonVariant = 'primary' | 'quiet'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
}

type ButtonLinkProps = {
  to: string
  variant?: ButtonVariant
  children: ReactNode
}

function classNameFor(variant: ButtonVariant): string {
  return `${styles.button} ${variant === 'primary' ? styles.primary : styles.quiet}`
}

export function Button({ variant = 'primary', className, type = 'button', ...props }: ButtonProps) {
  const classes = [classNameFor(variant), className].filter(Boolean).join(' ')
  return <button type={type} className={classes} {...props} />
}

export function ButtonLink({ to, variant = 'primary', children }: ButtonLinkProps) {
  return (
    <Link to={to} className={classNameFor(variant)}>
      {children}
    </Link>
  )
}
