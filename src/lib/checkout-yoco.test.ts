import { describe, expect, it, vi, beforeEach } from 'vitest'
import {
  MIN_ORDER_TOTAL_ZAR,
  buildYocoCheckoutRequestBody,
  buildYocoReturnUrls,
  getCartOrderTotal,
  isBelowMinimumOrderTotal,
  resolveCheckoutSuccessUiState,
  shouldClearCartAfterPaymentSync,
} from './checkout-yoco'

describe('checkout-yoco', () => {
  beforeEach(() => {
    vi.unstubAllEnvs()
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://plant-sanctuary.vercel.app')
  })

  it('validates minimum order total before create-from-cart', () => {
    expect(isBelowMinimumOrderTotal(1.99)).toBe(true)
    expect(isBelowMinimumOrderTotal(MIN_ORDER_TOTAL_ZAR)).toBe(false)
    expect(getCartOrderTotal({ total: 1, subtotal: 5, items: [] } as never)).toBe(1)
  })

  it('builds Yoco return URLs with encoded orderId on success', () => {
    const urls = buildYocoReturnUrls('PS-100/AA')
    expect(urls.successUrl).toBe(
      'https://plant-sanctuary.vercel.app/checkout/success?orderId=PS-100%2FAA',
    )
    expect(urls.cancelUrl).toBe('https://plant-sanctuary.vercel.app/checkout?cancelled=1')
    expect(urls.failureUrl).toContain('orderId=PS-100%2FAA')
    expect(urls.failureUrl).toContain('payment=failed')
  })

  it('createCheckout body includes return URLs', () => {
    const body = buildYocoCheckoutRequestBody('uuid-order', 'PS-42')
    expect(body.order_id).toBe('uuid-order')
    expect(body.success_url).toContain('orderId=PS-42')
    expect(body.cancel_url).toMatch(/^https:\/\/plant-sanctuary\.vercel\.app\//)
  })

  it('resolves success UI states without treating pending as paid', () => {
    expect(
      resolveCheckoutSuccessUiState({
        orderId: 'PS-1',
        isHighValue: false,
        loading: false,
        syncError: false,
        status: 'pending',
        paymentStatus: 'pending',
      }),
    ).toBe('pending')

    expect(
      resolveCheckoutSuccessUiState({
        orderId: 'PS-1',
        isHighValue: false,
        loading: false,
        syncError: false,
        status: 'confirmed',
        paymentStatus: 'completed',
      }),
    ).toBe('paid')

    expect(
      resolveCheckoutSuccessUiState({
        orderId: null,
        isHighValue: false,
        loading: false,
        syncError: false,
      }),
    ).toBe('missing_order')
  })

  it('clears cart only when payment completed and not terminal', () => {
    expect(shouldClearCartAfterPaymentSync('confirmed', 'completed')).toBe(true)
    expect(shouldClearCartAfterPaymentSync('pending', 'pending')).toBe(false)
    expect(shouldClearCartAfterPaymentSync('cancelled', 'completed')).toBe(false)
    expect(shouldClearCartAfterPaymentSync('confirmed', 'failed')).toBe(false)
  })
})