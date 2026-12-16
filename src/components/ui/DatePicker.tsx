import { forwardRef, useId } from 'react'
import type { ChangeEvent } from 'react'
import DatePickerPackage from 'react-multi-date-picker'
import type { DateObject, CustomComponentProps } from 'react-multi-date-picker'
import persian from 'react-date-object/calendars/persian'
import persianFa from 'react-date-object/locales/persian_fa'
import { Input } from './Input'
import 'react-multi-date-picker/styles/colors/purple.css'

type MultiDatePickerComponent = typeof DatePickerPackage

function isMultiDatePickerComponent(value: unknown): value is MultiDatePickerComponent {
  return typeof value === 'object'
    && value !== null
    && '$$typeof' in value
    && value.$$typeof === Symbol.for('react.forward_ref')
    && 'render' in value
    && typeof value.render === 'function'
}

function resolveMultiDatePicker(moduleValue: unknown): MultiDatePickerComponent {
  if (isMultiDatePickerComponent(moduleValue)) return moduleValue

  if (
    typeof moduleValue === 'object'
    && moduleValue !== null
    && 'default' in moduleValue
    && isMultiDatePickerComponent(moduleValue.default)
  ) {
    return moduleValue.default
  }

  throw new Error('React Multi Date Picker did not provide a valid React component.')
}

const MultiDatePicker = resolveMultiDatePicker(DatePickerPackage)

interface DatePickerInputProps extends CustomComponentProps {
  id: string
  label: string
  name?: string
  error?: string
  helperText?: string
  required?: boolean
  disabled?: boolean
}

function DatePickerInputField({
  id,
  label,
  name,
  value,
  handleValueChange,
  openCalendar,
  error,
  helperText,
  required,
  disabled,
}: DatePickerInputProps) {
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    handleValueChange?.(event)
  }

  return (
    <Input
      id={id}
      name={name}
      label={label}
      value={value ?? ''}
      onChange={handleChange}
      onClick={openCalendar}
      onFocus={openCalendar}
      error={error}
      helperText={helperText}
      required={required}
      disabled={disabled}
      readOnly
      placeholder="انتخاب تاریخ"
    />
  )
}

export interface DatePickerProps {
  id?: string
  name?: string
  label: string
  value: Date | null
  onChange: (date: Date | null) => void
  error?: string
  helperText?: string
  required?: boolean
  disabled?: boolean
  minDate?: Date
}

export const DatePicker = forwardRef<HTMLDivElement, DatePickerProps>(
  ({ id, name, label, value, onChange, error, helperText, required, disabled, minDate }, ref) => {
    const generatedId = useId()
    const inputId = id ?? generatedId

    function handleDateChange(date: DateObject | null) {
      onChange(date?.toDate() ?? null)
    }

    return (
      <div ref={ref} dir="rtl">
        <MultiDatePicker
          id={inputId}
          name={name}
          value={value}
          onChange={handleDateChange}
          calendar={persian}
          locale={persianFa}
          minDate={minDate}
          disabled={disabled}
          calendarPosition="bottom-right"
          className="purple"
          render={(inputValue, openCalendar, handleValueChange) => (
            <DatePickerInputField
              id={inputId}
              name={name}
              label={label}
              value={inputValue}
              openCalendar={openCalendar}
              handleValueChange={handleValueChange}
              error={error}
              helperText={helperText}
              required={required}
              disabled={disabled}
            />
          )}
        />
      </div>
    )
  },
)

DatePicker.displayName = 'DatePicker'
