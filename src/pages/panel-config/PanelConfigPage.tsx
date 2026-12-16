import axios from 'axios'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { Button } from '../../components/ui/Button'
import { getPanelConfig, updatePanelConfig } from '../../services/panelConfigService'
import type {
  PanelConfig,
  PanelFeatureKey,
  SetPanelFeaturePayload,
  UpdatePanelConfigPayload,
} from '../../types/panelConfig'
import { PanelFeatureSection } from './PanelFeatureSection'
import { PanelGlobalSettingsSection } from './PanelGlobalSettingsSection'

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<{ message?: unknown }>(error)) {
    const message = error.response?.data?.message
    if (typeof message === 'string') return message
  }

  return 'عملیات انجام نشد. لطفاً دوباره تلاش کنید.'
}

function createFeatureUpdate(
  featureKey: PanelFeatureKey,
  feature: SetPanelFeaturePayload,
): UpdatePanelConfigPayload {
  const payload: UpdatePanelConfigPayload = {}
  payload[featureKey] = feature
  return payload
}

export function PanelConfigPage() {
  const [config, setConfig] = useState<PanelConfig | null>(null)
  const [latestVersion, setLatestVersion] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const [loadAttempt, setLoadAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function loadConfig() {
      setIsLoading(true)
      setError('')
      try {
        const response = await getPanelConfig(controller.signal)
        setConfig(response.data)
        setLatestVersion(response.data.latestVersion ?? '')
      } catch (loadError: unknown) {
        if (!controller.signal.aborted) setError(getErrorMessage(loadError))
      } finally {
        if (!controller.signal.aborted) setIsLoading(false)
      }
    }

    void loadConfig()
    return () => controller.abort()
  }, [loadAttempt])

  async function saveConfig(payload: UpdatePanelConfigPayload): Promise<boolean> {
    setError('')
    setIsSaving(true)
    try {
      const response = await updatePanelConfig(payload)
      setConfig(response.data)
      if ('latestVersion' in payload) {
        setLatestVersion(response.data.latestVersion ?? '')
      }
      toast.success(response.message)
      return true
    } catch (saveError: unknown) {
      const message = getErrorMessage(saveError)
      setError(message)
      toast.error(message)
      return false
    } finally {
      setIsSaving(false)
    }
  }

  function saveFeature(
    featureKey: PanelFeatureKey,
    feature: SetPanelFeaturePayload,
  ): Promise<boolean> {
    return saveConfig(createFeatureUpdate(featureKey, feature))
  }

  if (isLoading) {
    return (
      <section className="mx-auto max-w-5xl p-4 md:p-8">
        <p className="rounded-2xl border border-border bg-surface p-5 text-sm text-text-secondary" role="status">
          در حال دریافت تنظیمات اپلیکیشن...
        </p>
      </section>
    )
  }

  if (!config) {
    return (
      <section className="mx-auto max-w-5xl space-y-4 p-4 md:p-8">
        <h1 className="text-sm font-bold text-text">تنظیمات اپلیکیشن</h1>
        <div className="space-y-3 rounded-2xl border border-error/20 bg-surface p-5" role="alert">
          <p className="text-sm text-error">{error}</p>
          <Button className="md:max-w-48" onClick={() => setLoadAttempt((attempt) => attempt + 1)}>
            تلاش مجدد
          </Button>
        </div>
      </section>
    )
  }

  return (
    <section className="mx-auto max-w-5xl space-y-5 p-4 md:p-8">
      <header>
        <h1 className="text-sm font-bold text-text">تنظیمات اپلیکیشن</h1>
        <p className="mt-2 text-xs text-text-secondary">
          وضعیت کلی برنامه و دسترسی قابلیت‌ها را مدیریت کنید.
        </p>
      </header>
      {error && <p className="rounded-xl bg-error/5 p-3 text-sm text-error" role="alert">{error}</p>}
      <PanelGlobalSettingsSection
        config={config}
        latestVersion={latestVersion}
        isSaving={isSaving}
        onLatestVersionChange={setLatestVersion}
        onSave={(payload) => void saveConfig(payload)}
      />
      <PanelFeatureSection config={config} isSaving={isSaving} onSave={saveFeature} />
    </section>
  )
}
