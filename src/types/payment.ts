export type PaymentStatus = 'pending' | 'paid' | 'failed'

export interface PanelPayment {
  id: number
  userId: number
  adId: number | null
  amountRial: number
  amountToman: number
  status: PaymentStatus
  gatewayAuthority: string | null
  gatewayRefId: string | null
  paidAt: string | null
  createdAt: string
  user: {
    id: number
    mobile: string
    name: string
    family: string
  } | null
  ad: {
    id: number
    title: string | null
    shortLink: string | null
  } | null
}

export interface PaymentFilters {
  status?: PaymentStatus
  userId?: number
  adId?: number
  mobile?: string
  fromDate?: string
  toDate?: string
}

export interface PanelPaymentsResponse {
  statusCode: number
  message: string
  data: {
    items: PanelPayment[]
    pagination: {
      page: number
      limit: number
      total: number
      totalPages: number
    }
  }
}

export interface CreatePanelPaymentResponse {
  statusCode: number
  message: string
  data: {
    paymentId: number
    amountToman: number
    amountRial: number
    paymentUrl: string
    returnUrl: string
  }
}

export interface PaymentInquiryResponse {
  statusCode: number
  message: string
  data: {
    verified: boolean
    gatewayCode: number | null
    gatewayMessage: string | null
    payment: PanelPayment
  }
}

export interface UpdatePanelPaymentPayload {
  userId: number
  adId: number | null
  amountRial: number
  amountToman: number
  status: PaymentStatus
  gatewayAuthority: string | null
  gatewayRefId: string | null
  paidAt: string | null
}

export interface UpdatePanelPaymentResponse {
  statusCode: number
  message: string
  data: {
    payment: PanelPayment
  }
}
