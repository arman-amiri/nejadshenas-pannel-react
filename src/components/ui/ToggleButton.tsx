import { forwardRef, useId } from 'react'
import type { ButtonHTMLAttributes } from 'react'
import { cn } from '../../utils/cn'

export interface ToggleButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
  error?: string
  helperText?: string
  required?: boolean
}

export const ToggleButton = forwardRef<HTMLButtonElement, ToggleButtonProps>(
  ({ id, label, checked, onChange, error, helperText, required, disabled, className, ...props }, ref) => {
    const generatedId = useId()
    const toggleId = id ?? generatedId
    const descriptionId = error ? `${toggleId}-error` : helperText ? `${toggleId}-helper` : undefined

    return (
      <div className="space-y-2 text-right">
        <button
          {...props}
          ref={ref}
          id={toggleId}
          type="button"
          role="switch"
          aria-checked={checked}
          aria-required={required || undefined}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={descriptionId}
          disabled={disabled}
          onClick={() => onChange(!checked)}
          className={cn(
            'flex min-h-12 w-full items-center justify-between gap-4 rounded-xl border border-border bg-surface px-4 py-3 text-right text-sm! text-text transition md:text-sm',
            'focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:cursor-not-allowed disabled:opacity-60',
            className,
          )}
        >
          <span>
            {label}
            {required ? <span className="mr-1 text-error">*</span> : null}
          </span>
          <span
            aria-hidden="true"
            className={cn(
              'relative h-6 w-11 shrink-0 rounded-full transition',
              checked ? 'bg-primary' : 'bg-background-selected',
            )}
          >
            <span
              className={cn(
                'absolute top-1 h-4 w-4 rounded-full bg-white transition',
                checked ? 'right-1' : 'right-6',
              )}
            />
          </span>
        </button>
        {error ? (
          <p id={`${toggleId}-error`} className="text-xs text-error md:text-sm" role="alert">{error}</p>
        ) : helperText ? (
          <p id={`${toggleId}-helper`} className="text-xs text-text-muted md:text-sm">{helperText}</p>
        ) : null}
      </div>
    )
  },
)

ToggleButton.displayName = 'ToggleButton'
