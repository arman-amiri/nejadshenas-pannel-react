import { useState } from 'react'
import type { FormEvent } from 'react'
import { Button } from '../../components/ui/Button'
import { DatePicker } from '../../components/ui/DatePicker'
import { Input } from '../../components/ui/Input'
import { emptyChatFilterValues, formatChatPickerDate, parseChatPickerDate } from './chatFilterUtils'
import type { ChatFilterFormValues } from './chatFilterUtils'

interface ChatFiltersProps {
  initialValues: ChatFilterFormValues
  onApply: (values: ChatFilterFormValues) => void
  onReset: () => void
}

export function ChatFilters({ initialValues, onApply, onReset }: ChatFiltersProps) {
  const [values, setValues] = useState(initialValues)

  function updateFilter(field: keyof ChatFilterFormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onApply(values)
  }

  function handleReset() {
    setValues(emptyChatFilterValues)
    onReset()
  }

  return (
    <form onSubmit={handleSubmit} className="mb-6 rounded-2xl border border-border bg-surface p-4 md:p-6">
      <h2 className="mb-4 text-lg font-bold text-text">جستجو و فیلتر گفتگوها</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Input
          id="chat-filter-id"
          name="chatId"
          label="شناسه چت"
          value={values.chatId}
          onChange={(event) => updateFilter('chatId', event.target.value)}
          placeholder="شناسه ۲۴ کاراکتری"
        />
        <Input
          id="chat-filter-user-id"
          name="userId"
          label="شناسه کاربر"
          type="number"
          min={1}
          step={1}
          value={values.userId}
          onChange={(event) => updateFilter('userId', event.target.value)}
        />
        <Input
          id="chat-filter-mobile"
          name="mobile"
          label="شماره موبایل کاربر"
          type="search"
          maxLength={12}
          value={values.mobile}
          onChange={(event) => updateFilter('mobile', event.target.value)}
        />
        <DatePicker
          id="chat-filter-from-date"
          name="fromDate"
          label="از تاریخ آخرین فعالیت"
          value={parseChatPickerDate(values.fromDate)}
          onChange={(date) => updateFilter('fromDate', formatChatPickerDate(date))}
        />
        <DatePicker
          id="chat-filter-to-date"
          name="toDate"
          label="تا تاریخ آخرین فعالیت"
          value={parseChatPickerDate(values.toDate)}
          onChange={(date) => updateFilter('toDate', formatChatPickerDate(date))}
        />
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <Button type="submit">جستجو</Button>
        <Button type="button" variant="outline" onClick={handleReset}>پاک‌کردن فیلترها</Button>
      </div>
    </form>
  )
}
