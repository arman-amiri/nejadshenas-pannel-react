import { useState } from 'react'
import type { FormEvent } from 'react'
import { Button } from '../../../components/ui/Button'
import { Input } from '../../../components/ui/Input'
import { Select } from '../../../components/ui/Select'
import { emptyUserFilterValues } from './userFilterUtils'
import type { UserFilterFormValues } from './userFilterUtils'

interface UserFiltersProps {
  initialValues: UserFilterFormValues
  onApply: (values: UserFilterFormValues) => void
  onReset: () => void
}

export function UserFilters({ initialValues, onApply, onReset }: UserFiltersProps) {
  const [values, setValues] = useState(initialValues)

  function updateFilter(field: keyof UserFilterFormValues, value: string) {
    setValues((currentValues) => ({ ...currentValues, [field]: value }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onApply(values)
  }

  function handleReset() {
    setValues(emptyUserFilterValues)
    onReset()
  }

  return (
    <form onSubmit={handleSubmit} className="mb-6 rounded-2xl border border-border bg-surface p-4 md:p-6">
      <h2 className="mb-4 text-lg font-bold text-text">جستجو و فیلتر کاربران</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Input
          id="user-filter-id"
          name="id"
          label="شناسه کاربر"
          type="number"
          min={1}
          step={1}
          value={values.id}
          onChange={(event) => updateFilter('id', event.target.value)}
        />
        <Input
          id="user-filter-mobile"
          name="mobile"
          label="شماره موبایل"
          type="search"
          value={values.mobile}
          onChange={(event) => updateFilter('mobile', event.target.value)}
        />
        <Input
          id="user-filter-name"
          name="name"
          label="نام"
          value={values.name}
          onChange={(event) => updateFilter('name', event.target.value)}
        />
        <Input
          id="user-filter-family"
          name="family"
          label="نام خانوادگی"
          value={values.family}
          onChange={(event) => updateFilter('family', event.target.value)}
        />
        <Input
          id="user-filter-status"
          name="status"
          label="وضعیت"
          value={values.status}
          onChange={(event) => updateFilter('status', event.target.value)}
        />
        <Select
          id="user-filter-chat-enabled"
          name="chatEnabled"
          label="قابلیت گفتگو"
          value={values.chatEnabled}
          placeholder="همه"
          onChange={(event) => updateFilter('chatEnabled', event.target.value)}
        >
          <option value="true">فعال</option>
          <option value="false">غیرفعال</option>
        </Select>
        <Select
          id="user-filter-can-create-ad"
          name="canCreateAd"
          label="قابلیت ثبت آگهی"
          value={values.canCreateAd}
          placeholder="همه"
          onChange={(event) => updateFilter('canCreateAd', event.target.value)}
        >
          <option value="true">مجاز</option>
          <option value="false">غیرمجاز</option>
        </Select>
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <Button type="submit">جستجو</Button>
        <Button type="button" variant="outline" onClick={handleReset}>
          بازنشانی فیلترها
        </Button>
      </div>
    </form>
  )
}
