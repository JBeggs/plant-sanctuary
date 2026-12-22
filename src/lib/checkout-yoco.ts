import type { Cart } from '@/lib/types'
import { getSiteOrigin } from '@/lib/site-metadata'

export const MIN_ORDER_TOTAL_ZAR = 2

export function getCartOrderTotal(cart: Cart | null | undefined): number {
  if (!cart) return 0
  const total = cart.total ?? cart.subtotal
  return Number(total) || 0
}

export function isBelowMinimumOrderTotal(total: number): boolean {
  return total < MIN_ORDER_TOTAL_ZAR
}

export function minimumOrderErrorMessage(): string {
  return `The minimum order total is R${MIN_ORDER_TOTAL_ZAR.toFixed(2)}. Add another item before checkout.`
}

const TERMINAL_BAD = new Set(['cancelled', 'failed', 'refunded'])

export function isTerminalOrderState(
  status: string | undefined | null,
  paymentStatus: string | undefined | null,
): boolean {
  const s = (status || '').toLowerCase()
  const p = (paymentStatus || '').toLowerCase()
  return TERMINAL_BAD.has(s) || TERMINAL_BAD.has(p)
}

export function isOrderPaid(paymentStatus: string | undefined | null): boolean {
  const p = (paymentStatus || '').toLowerCase()
  return p === 'completed' || p === 'paid'
}

export function shouldClearCartAfterPaymentSync(
  status: string | undefined | null,
  paymentStatus: string | undefined | null,
): boolean {
  if (isTerminalOrderState(status, paymentStatus)) return false
  return (paymentStatus || '').toLowerCase() === 'completed'
}

export type CheckoutSuccessUiState =
  | 'missing_order'
  | 'loading'
  | 'sync_error'
  | 'high_value'
  | 'paid'
  | 'pending'
  | 'failed'

export function resolveCheckoutSuccessUiState(input: {
  orderId: string | null
  isHighValue: boolean
  loading: boolean
  syncError: boolean
  status?: string | null
  paymentStatus?: string | null
}): CheckoutSuccessUiState {
  if (!input.orderId) return 'missing_order'
  if (input.isHighValue) return 'high_value'
  if (input.loading) return 'loading'
  if (input.syncError) return 'sync_error'
  if (isTerminalOrderState(input.status, input.paymentStatus)) return 'failed'
  if (isOrderPaid(input.paymentStatus)) return 'paid'
  return 'pending'
}

export function buildYocoReturnUrls(orderNumber: string, siteOrigin = getSiteOrigin()) {
  const origin = siteOrigin.replace(/\/$/, '')
  const encoded = encodeURIComponent(orderNumber)
  const successUrl = `${origin}/checkout/success?orderId=${encoded}`
  const cancelUrl = `${origin}/checkout?cancelled=1`
  const failureUrl = `${origin}/checkout/success?orderId=${encoded}&payment=failed`
  return { successUrl, cancelUrl, failureUrl, siteOrigin: origin }
}

export interface YocoCheckoutRequestBody {
  order_id: string
  success_url: string
  cancel_url: string
  failure_url: string
}

export function buildYocoCheckoutRequestBody(
  orderId: string,
  orderNumber: string,
  siteOrigin?: string,
): YocoCheckoutRequestBody {
  const urls = buildYocoReturnUrls(orderNumber, siteOrigin)
  return {
    order_id: orderId,
    success_url: urls.successUrl,
    cancel_url: urls.cancelUrl,
    failure_url: urls.failureUrl,
  }
}