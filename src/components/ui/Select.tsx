import { forwardRef } from 'react'
import type { ReactNode, SelectHTMLAttributes } from 'react'
import { cn } from '../../utils/cn'

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id'> {
  id: string
  label: string
  error?: string
  helperText?: string
  required?: boolean
  disabled?: boolean
  placeholder?: string
  children: ReactNode
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ id, name, label, error, helperText, required, disabled, placeholder, className, children, ...props }, ref) => {
    const descriptionId = error ? `${id}-error` : helperText ? `${id}-helper` : undefined

    return (
      <div className="w-full space-y-2 text-right">
        <label htmlFor={id} className="block text-sm font-medium text-text">
          {label}
          {required ? <span className="mr-1 text-error">*</span> : null}
        </label>
        <select
          ref={ref}
          id={id}
          name={name}
          required={required}
          disabled={disabled}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={descriptionId}
          className={cn(
            'h-12 w-full rounded-xl border border-border bg-surface px-4 text-base text-text outline-none transition',
            'focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:bg-surface-muted',
            error ? 'border-error focus:border-error focus:ring-error/20' : null,
            className,
          )}
          {...props}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {children}
        </select>
        {error ? (
          <p id={`${id}-error`} className="text-sm text-error">{error}</p>
        ) : helperText ? (
          <p id={`${id}-helper`} className="text-sm text-text-muted">{helperText}</p>
        ) : null}
      </div>
    )
  },
)

Select.displayName = 'Select'
