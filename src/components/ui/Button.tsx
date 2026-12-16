import { forwardRef } from 'react'
import type { ButtonHTMLAttributes } from 'react'
import { cn } from '../../utils/cn'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean
  variant?: 'primary' | 'outline'
  label?: string
  error?: string
  helperText?: string
  required?: boolean
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ children, loading, disabled, className, type = 'button', variant = 'primary', label, error, helperText, ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-label={label}
      aria-invalid={error ? 'true' : undefined}
      aria-describedby={error ? `${props.id}-error` : helperText ? `${props.id}-helper` : undefined}
      className={cn(
        'inline-flex h-12 w-full items-center justify-center rounded-xl px-5 text-sm font-medium transition md:text-base',
        'focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60',
        variant === 'primary'
          ? 'bg-primary text-on-primary hover:bg-primary/90 focus:ring-primary/30'
          : 'border border-border bg-surface text-text-secondary hover:bg-surface-muted focus:ring-primary/20',
        className,
      )}
      {...props}
    >
      {loading ? 'لطفا منتظر بمانید...' : children}
    </button>
  ),
)

Button.displayName = 'Button'
