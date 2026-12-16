export type PanelFeatureKey =
  | 'premiumAdCreation'
  | 'adCreation'
  | 'adEditing'
  | 'chat'
  | 'newRegistration'
  | 'payment'
  | 'fileUpload'
  | 'notification'

export interface PanelFeatureSchedule {
  enabled: boolean
  scheduledEnabled: boolean | null
  startsAt: string | null
  endsAt: string | null
  updatedAt: string
}

export interface PanelConfigFeatures {
  premiumAdCreation: boolean
  adCreation: boolean
  adEditing: boolean
  chat: boolean
  newRegistration: boolean
  payment: boolean
  fileUpload: boolean
  notification: boolean
}

export interface PanelConfig {
  appEnabled: boolean
  forceUpdateEnabled: boolean
  latestVersion: string | null
  features: PanelConfigFeatures
  schedules: Partial<Record<PanelFeatureKey, PanelFeatureSchedule>>
}

export interface PanelConfigResponse {
  statusCode: number
  message: string
  data: PanelConfig
}

export interface SetPanelFeaturePayload {
  enabled: boolean
  durationMinutes?: number
  startsAt?: string
  endsAt?: string
}

export interface UpdatePanelConfigPayload extends Partial<Record<PanelFeatureKey, SetPanelFeaturePayload>> {
  appEnabled?: boolean
  forceUpdateEnabled?: boolean
  latestVersion?: string | null
}