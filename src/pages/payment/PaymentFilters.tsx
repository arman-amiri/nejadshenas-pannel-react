import { useState } from 'react'
import type { FormEvent } from 'react'
import { Button } from '../../components/ui/Button'
import { DatePicker } from '../../components/ui/DatePicker'
import { Input } from '../../components/ui/Input'
import { Select } from '../../components/ui/Select'
import { emptyPaymentFilterValues } from './paymentFilterUtils'
import type { PaymentFilterFormValues } from './paymentFilterUtils'

interface PaymentFiltersProps {
  initialValues: PaymentFilterFormValues
  onApply: (values: PaymentFilterFormValues) => void
  onReset: () => void
}

export function PaymentFilters({
  initialValues,
  onApply,
  onReset,
}: PaymentFiltersProps) {
  const [values, setValues] = useState(initialValues)

  function updateFilter(field: keyof PaymentFilterFormValues, value: string) {
    setValues((currentValues) => ({ ...currentValues, [field]: value }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onApply(values)
  }

  function handleReset() {
    setValues(emptyPaymentFilterValues)
    onReset()
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-6 rounded-2xl border border-border bg-surface p-4 md:p-6"
    >
      <h2 className="mb-4 text-lg font-bold text-text">جستجو و فیلتر پرداخت‌ها</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Select
          id="payment-filter-status"
          name="status"
          label="وضعیت پرداخت"
          value={values.status}
          placeholder="همه وضعیت‌ها"
          onChange={(event) => updateFilter('status', event.target.value)}
        >
          <option value="pending">در انتظار</option>
          <option value="paid">پرداخت‌شده</option>
          <option value="failed">ناموفق</option>
        </Select>
        <Input
          id="payment-filter-user-id"
          name="userId"
          label="شناسه کاربر"
          type="number"
          min={1}
          step={1}
          value={values.userId}
          onChange={(event) => updateFilter('userId', event.target.value)}
        />
        <Input
          id="payment-filter-ad-id"
          name="adId"
          label="شناسه آگهی"
          type="number"
          min={1}
          step={1}
          value={values.adId}
          onChange={(event) => updateFilter('adId', event.target.value)}
        />
        <Input
          id="payment-filter-mobile"
          name="mobile"
          label="شماره موبایل کاربر"
          type="search"
          value={values.mobile}
          onChange={(event) => updateFilter('mobile', event.target.value)}
        />
        <DatePicker
          id="payment-filter-from-date"
          name="fromDate"
          label="از تاریخ"
          value={parseDateFilterValue(values.fromDate)}
          onChange={(date) => updateFilter('fromDate', formatDateFilterValue(date))}
        />
        <DatePicker
          id="payment-filter-to-date"
          name="toDate"
          label="تا تاریخ"
          value={parseDateFilterValue(values.toDate)}
          onChange={(date) => updateFilter('toDate', formatDateFilterValue(date))}
        />
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <Button type="submit">جستجو</Button>
        <Button type="button" variant="outline" onClick={handleReset}>
          پاک‌کردن فیلترها
        </Button>
      </div>
    </form>
  )
}

function parseDateFilterValue(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return null

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(year, month - 1, day)
  if (
    date.getFullYear() !== year
    || date.getMonth() !== month - 1
    || date.getDate() !== day
  ) {
    return null
  }
  return date
}

function formatDateFilterValue(date: Date | null): string {
  if (!date) return ''
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
