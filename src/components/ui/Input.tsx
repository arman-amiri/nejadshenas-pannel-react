import { forwardRef } from 'react'
import type { InputHTMLAttributes } from 'react'
import { cn } from '../../utils/cn'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
  helperText?: string
  required?: boolean
  disabled?: boolean
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ id, name, label, error, helperText, required, disabled, className, ...props }, ref) => {
    const descriptionId = error ? `${id}-error` : helperText ? `${id}-helper` : undefined

    return (
      <div className="w-full space-y-2 text-right">
        <label htmlFor={id} className="block text-xs font-medium text-text md:text-sm">
          {label}
          {required ? <span className="mr-1 text-error">*</span> : null}
        </label>
        <input
          ref={ref}
          id={id}
          name={name}
          required={required}
          disabled={disabled}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={descriptionId}
          className={cn(
            'h-12 w-full rounded-xl border border-border bg-surface px-4 text-base text-text outline-none transition',
            'placeholder:text-text-subtle focus:border-primary focus:ring-2 focus:ring-primary/20',
            'disabled:cursor-not-allowed disabled:bg-surface-muted',
            error ? 'border-error focus:border-error focus:ring-error/20' : null,
            className,
          )}
          {...props}
        />
        {error ? (
          <p id={`${id}-error`} className="text-xs text-error md:text-sm">{error}</p>
        ) : helperText ? (
          <p id={`${id}-helper`} className="text-xs text-text-muted md:text-sm">{helperText}</p>
        ) : null}
      </div>
    )
  },
)

Input.displayName = 'Input'
