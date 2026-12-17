import { Link, type LinkProps } from 'react-router'
import { buttonStyles, type ButtonVariant } from './buttonStyles'

interface ButtonLinkProps extends Omit<LinkProps, 'className'> {
  variant?: ButtonVariant
  className?: string
}

/** A link that looks like a button, for actions that open another page. */
export function ButtonLink({ variant = 'primary', className, ...props }: ButtonLinkProps) {
  return <Link className={buttonStyles(variant, className)} {...props} />
}
