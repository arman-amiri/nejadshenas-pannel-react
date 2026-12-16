import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { ToggleButton } from '../../components/ui/ToggleButton'
import type { PanelConfig } from '../../types/panelConfig'

interface PanelGlobalSettingsSectionProps {
  config: PanelConfig
  latestVersion: string
  isSaving: boolean
  onLatestVersionChange: (value: string) => void
  onSave: (update: { appEnabled?: boolean; forceUpdateEnabled?: boolean; latestVersion?: string | null }) => void
}

export function PanelGlobalSettingsSection({
  config,
  latestVersion,
  isSaving,
  onLatestVersionChange,
  onSave,
}: PanelGlobalSettingsSectionProps) {
  return (
    <section className="space-y-5 rounded-2xl border border-border bg-surface p-4 md:p-6">
      <h2 className="text-sm font-bold text-text">تنظیمات کلی</h2>
      <ToggleButton
        label="اپلیکیشن فعال باشد"
        checked={config.appEnabled}
        onChange={(enabled) => onSave({ appEnabled: enabled })}
        helperText="در صورت غیرفعال‌کردن، دسترسی کلی به اپلیکیشن محدود می‌شود."
        disabled={isSaving}
      />
      <ToggleButton
        label="الزام به به‌روزرسانی"
        checked={config.forceUpdateEnabled}
        onChange={(enabled) => onSave({ forceUpdateEnabled: enabled })}
        helperText="کاربران برای ادامه باید از آخرین نسخه استفاده کنند."
        disabled={isSaving}
      />
      <div className="flex flex-col gap-3 md:flex-row md:items-end">
        <Input
          id="panel-config-latest-version"
          name="latestVersion"
          label="آخرین نسخه"
          value={latestVersion}
          onChange={(event) => onLatestVersionChange(event.target.value)}
          placeholder="مثلاً 1.2.0"
          disabled={isSaving}
        />
        <Button
          className="md:max-w-40"
          onClick={() => onSave({ latestVersion: latestVersion.trim() || null })}
          disabled={isSaving || latestVersion === (config.latestVersion ?? '')}
        >
          ثبت نسخه
        </Button>
      </div>
    </section>
  )
}