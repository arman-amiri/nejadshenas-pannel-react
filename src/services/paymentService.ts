import { axiosClient } from '../api/axiosClient'
import type {
  CreatePanelPaymentResponse,
  PaymentFilters,
  PaymentInquiryResponse,
  PanelPaymentsResponse,
  UpdatePanelPaymentPayload,
  UpdatePanelPaymentResponse,
} from '../types/payment'

export async function getPanelPayments(
  page: number,
  limit: number,
  filters: PaymentFilters,
  signal?: AbortSignal,
): Promise<PanelPaymentsResponse> {
  const response = await axiosClient.get<PanelPaymentsResponse>('/panel/payments', {
    params: { page, limit, ...filters },
    signal,
  })
  return response.data
}

export async function createPanelPaymentForAd(
  adId: number,
): Promise<CreatePanelPaymentResponse> {
  const response = await axiosClient.post<CreatePanelPaymentResponse>(
    `/panel/payments/ads/${adId}`,
  )
  return response.data
}

export async function inquirePanelPayment(
  paymentId: number,
): Promise<PaymentInquiryResponse> {
  const response = await axiosClient.post<PaymentInquiryResponse>(
    `/panel/payments/${paymentId}/inquiry`,
  )
  return response.data
}

export async function updatePanelPayment(
  paymentId: number,
  payload: UpdatePanelPaymentPayload,
): Promise<UpdatePanelPaymentResponse> {
  const response = await axiosClient.patch<UpdatePanelPaymentResponse>(
    `/panel/payments/${paymentId}`,
    payload,
  )
  return response.data
}
