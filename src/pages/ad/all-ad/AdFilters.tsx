import { useState } from 'react'
import type { FormEvent } from 'react'
import { AdStatus } from '../../../types/ad'
import { getAdStatusLabel } from '../../../utils/adStatus'
import { Button } from '../../../components/ui/Button'
import { Input } from '../../../components/ui/Input'
import { Select } from '../../../components/ui/Select'
import { emptyAdFilterValues } from './adFilterUtils'
import type { AdFilterFormValues } from './adFilterUtils'

interface AdFiltersProps {
  initialValues: AdFilterFormValues
  onApply: (values: AdFilterFormValues) => void
  onReset: () => void
}

const numericFilters = [
  { name: 'id', label: 'شناسه آگهی' },
  { name: 'categoryId', label: 'شناسه دسته‌بندی' },
  { name: 'locationId', label: 'شناسه موقعیت' },
  { name: 'creatorId', label: 'شناسه ایجادکننده' },
  { name: 'publishByUserId', label: 'شناسه منتشرکننده' },
  { name: 'price', label: 'قیمت', decimal: true },
] as const

const booleanFilters = [
  { name: 'showMobile', label: 'نمایش شماره موبایل' },
  { name: 'activeChat', label: 'گفتگوی فعال' },
  { name: 'isPremium', label: 'آگهی ویژه' },
  { name: 'isPremiumRequested', label: 'درخواست ویژه' },
] as const

export function AdFilters({ initialValues, onApply, onReset }: AdFiltersProps) {
  const [values, setValues] = useState(initialValues)

  function updateFilter(field: keyof AdFilterFormValues, value: string) {
    setValues((currentValues) => ({ ...currentValues, [field]: value }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onApply(values)
  }

  function handleReset() {
    setValues(emptyAdFilterValues)
    onReset()
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-6 rounded-2xl border border-border bg-surface p-4 md:p-6"
    >
      <h2 className="mb-4 text-lg font-bold text-text">جستجو و فیلتر آگهی‌ها</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Input
          id="filter-title"
          name="title"
          label="عنوان آگهی"
          value={values.title}
          onChange={(event) => updateFilter('title', event.target.value)}
        />
        <Input
          id="filter-description"
          name="description"
          label="توضیحات شامل"
          value={values.description}
          onChange={(event) => updateFilter('description', event.target.value)}
        />
        {numericFilters.map((filter) => (
          <Input
            key={filter.name}
            id={`filter-${filter.name}`}
            name={filter.name}
            label={filter.label}
            type="number"
            min={filter.name === 'price' ? undefined : 1}
            step={'decimal' in filter ? 0.01 : 1}
            value={values[filter.name]}
            onChange={(event) => updateFilter(filter.name, event.target.value)}
          />
        ))}
        <Select
          id="filter-status"
          name="status"
          label="وضعیت"
          value={values.status}
          placeholder="همه وضعیت‌ها"
          onChange={(event) => updateFilter('status', event.target.value)}
        >
          {Object.values(AdStatus).map((status) => (
            <option key={status} value={status}>{getAdStatusLabel(status)}</option>
          ))}
        </Select>
        <Select
          id="filter-price-type"
          name="priceType"
          label="نوع قیمت"
          value={values.priceType}
          placeholder="همه انواع"
          onChange={(event) => updateFilter('priceType', event.target.value)}
        >
          <option value="contract">توافقی</option>
          <option value="free">رایگان</option>
        </Select>
        {booleanFilters.map((filter) => (
          <Select
            key={filter.name}
            id={`filter-${filter.name}`}
            name={filter.name}
            label={filter.label}
            value={values[filter.name]}
            placeholder="همه"
            onChange={(event) => updateFilter(filter.name, event.target.value)}
          >
            <option value="true">بله</option>
            <option value="false">خیر</option>
          </Select>
        ))}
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
