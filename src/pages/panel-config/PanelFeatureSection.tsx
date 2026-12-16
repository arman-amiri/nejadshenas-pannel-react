import { useState } from 'react'
import { Button } from '../../components/ui/Button'
import { Select } from '../../components/ui/Select'
import { ToggleButton } from '../../components/ui/ToggleButton'
import type { PanelConfig, PanelFeatureKey, SetPanelFeaturePayload } from '../../types/panelConfig'

interface PanelFeatureSectionProps {
  config: PanelConfig
  isSaving: boolean
  onSave: (featureKey: PanelFeatureKey, feature: SetPanelFeaturePayload) => Promise<boolean>
}

const featureItems: Array<{
  key: PanelFeatureKey
  title: string
  description: string
}> = [
  { key: 'premiumAdCreation', title: 'ساخت آگهی ویژه', description: 'امکان ثبت آگهی ویژه برای کاربران.' },
  { key: 'adCreation', title: 'ساخت آگهی', description: 'امکان ثبت آگهی جدید برای کاربران.' },
  { key: 'adEditing', title: 'ویرایش آگهی', description: 'امکان ویرایش آگهی‌های ثبت‌شده.' },
  { key: 'chat', title: 'چت', description: 'امکان گفتگو و ارسال پیام بین کاربران.' },
  { key: 'newRegistration', title: 'ثبت‌نام کاربران جدید', description: 'امکان ایجاد حساب کاربری جدید.' },
  { key: 'payment', title: 'پرداخت', description: 'امکان پرداخت و انجام تراکنش‌ها.' },
  { key: 'fileUpload', title: 'بارگذاری فایل', description: 'امکان ارسال تصویر و فایل در برنامه.' },
  { key: 'notification', title: 'اعلان‌ها', description: 'ارسال و دریافت اعلان‌های برنامه.' },
]

const durationOptions = [
  { value: '0', label: 'دائمی' },
  { value: '15', label: '۱۵ دقیقه' },
  { value: '60', label: '۱ ساعت' },
  { value: '360', label: '۶ ساعت' },
  { value: '1440', label: '۲۴ ساعت' },
  { value: '10080', label: '۷ روز' },
]

function formatScheduleDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'زمان‌بندی ثبت‌شده'
  return new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium', timeStyle: 'short' }).format(date)
}

interface FeatureCardProps {
  featureKey: PanelFeatureKey
  title: string
  description: string
  enabled: boolean
  endsAt: string | null
  isSaving: boolean
  onSave: PanelFeatureSectionProps['onSave']
}

function FeatureCard({
  featureKey,
  title,
  description,
  enabled,
  endsAt,
  isSaving,
  onSave,
}: FeatureCardProps) {
  const [enabledDraft, setEnabledDraft] = useState(enabled)
  const [durationMinutes, setDurationMinutes] = useState('0')
  const hasChanges = enabledDraft !== enabled || durationMinutes !== '0'

  async function saveFeature() {
    const duration = Number(durationMinutes)
    const saved = await onSave(featureKey, {
      enabled: enabledDraft,
      ...(duration > 0 ? { durationMinutes: duration } : {}),
    })
    if (saved) setDurationMinutes('0')
  }

  return (
    <article className="space-y-4 rounded-2xl border border-border bg-surface p-4 md:p-5">
      <div>
        <h3 className="mb-1 text-sm font-medium text-text">{title}</h3>
        <p className="text-xs text-text-secondary">{description}</p>
        {endsAt && <p className="mt-2 text-xs text-primary">زمان‌بندی تا {formatScheduleDate(endsAt)}</p>}
      </div>
      <ToggleButton
        label={enabledDraft ? 'فعال' : 'غیرفعال'}
        checked={enabledDraft}
        onChange={setEnabledDraft}
        disabled={isSaving}
      />
      <div className="flex flex-col gap-3 md:flex-row md:items-end">
        <Select
          id={`feature-duration-${featureKey}`}
          name={`duration-${featureKey}`}
          label="مدت اعمال وضعیت"
          value={durationMinutes}
          onChange={(event) => setDurationMinutes(event.target.value)}
          disabled={isSaving}
        >
          {durationOptions.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </Select>
        {hasChanges && (
          <Button className="md:max-w-40" onClick={() => void saveFeature()} disabled={isSaving}>
            ثبت تغییر
          </Button>
        )}
      </div>
    </article>
  )
}

export function PanelFeatureSection({ config, isSaving, onSave }: PanelFeatureSectionProps) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-sm font-bold text-text">قابلیت‌های اپلیکیشن</h2>
        <p className="mt-1 text-xs text-text-secondary">
          هر قابلیت را دائمی یا برای مدت مشخص فعال یا غیرفعال کنید.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {featureItems.map((feature) => (
          <FeatureCard
            key={feature.key}
            featureKey={feature.key}
            title={feature.title}
            description={feature.description}
            enabled={config.features[feature.key]}
            endsAt={config.schedules[feature.key]?.endsAt ?? null}
            isSaving={isSaving}
            onSave={onSave}
          />
        ))}
      </div>
    </section>
  )
}