import { axiosClient } from '../api/axiosClient'
import type {
  AdDetailResponse,
  AdStatusValue,
  LatestUnpublishedAdsResponse,
  ReportedAdsResponse,
  UpdateAdStatusPayload,
} from '../types/ad'

export async function getLatestUnpublishedAds(
  page = 1,
  limit = 20,
  signal?: AbortSignal,
): Promise<LatestUnpublishedAdsResponse> {
  const response = await axiosClient.get<LatestUnpublishedAdsResponse>(
    '/panel/ads/latest-unpublished',
    { params: { page, limit }, signal },
  )
  return response.data
}

export async function getReportedAds(
  page = 1,
  limit = 20,
  signal?: AbortSignal,
): Promise<ReportedAdsResponse> {
  const response = await axiosClient.get<ReportedAdsResponse>(
    '/panel/ads/reported',
    { params: { page, limit }, signal },
  )
  return response.data
}

export async function getAdByShortLink(
  shortLink: string,
  signal?: AbortSignal,
): Promise<AdDetailResponse> {
  const response = await axiosClient.get<AdDetailResponse>(
    `/panel/ads/${encodeURIComponent(shortLink)}`,
    { signal },
  )
  return response.data
}

export async function updateAdStatus(
  shortLink: string,
  status: AdStatusValue,
  reason?: string,
): Promise<{ statusCode: number; message: string }> {
  const payload: UpdateAdStatusPayload = reason ? { status, reason } : { status }
  const response = await axiosClient.post<{ statusCode: number; message: string }>(
    `/panel/ads/${encodeURIComponent(shortLink)}/status`,
    payload,
  )
  return response.data
}
