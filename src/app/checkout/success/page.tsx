'use client'

import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import {
  AlertCircle,
  CheckCircle,
  Clock,
  FileText,
  Loader2,
  Phone,
  ShoppingBag,
  XCircle,
} from 'lucide-react'
import { Suspense } from 'react'
import { ecommerceApi } from '@/lib/api'
import { useCart } from '@/contexts/CartContext'
import {
  resolveCheckoutSuccessUiState,
  shouldClearCartAfterPaymentSync,
  type CheckoutSuccessUiState,
} from '@/lib/checkout-yoco'

function orderFieldsFromResponse(raw: unknown): {
  status?: string
  payment_status?: string
} {
  if (!raw || typeof raw !== 'object') return {}
  const o = raw as Record<string, unknown>
  const data = o.data && typeof o.data === 'object' ? (o.data as Record<string, unknown>) : o
  return {
    status: typeof data.status === 'string' ? data.status : undefined,
    payment_status: typeof data.payment_status === 'string' ? data.payment_status : undefined,
  }
}

function SuccessContent() {
  const searchParams = useSearchParams()
  const orderId = searchParams.get('orderId')
  const isHighValue = searchParams.get('highValue') === 'true'
  const paymentFailedQuery = searchParams.get('payment') === 'failed'
  const { refreshCart } = useCart()

  const [loading, setLoading] = useState(Boolean(orderId) && !isHighValue)
  const [syncError, setSyncError] = useState(false)
  const [status, setStatus] = useState<string | undefined>()
  const [paymentStatus, setPaymentStatus] = useState<string | undefined>()
  const syncStarted = useRef(false)

  useEffect(() => {
    if (!orderId || isHighValue || syncStarted.current) return
    syncStarted.current = true

    let cancelled = false
    ;(async () => {
      try {
        const raw = await ecommerceApi.orders.getByNumber(orderId, { syncPayment: true })
        if (cancelled) return
        const fields = orderFieldsFromResponse(raw)
        setStatus(fields.status)
        setPaymentStatus(fields.payment_status)

        if (shouldClearCartAfterPaymentSync(fields.status, fields.payment_status)) {
          await ecommerceApi.cart.clear()
          await refreshCart()
        }
      } catch {
        if (!cancelled) setSyncError(true)
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [orderId, isHighValue, refreshCart])

  const uiState: CheckoutSuccessUiState = paymentFailedQuery
    ? 'failed'
    : resolveCheckoutSuccessUiState({
        orderId,
        isHighValue,
        loading,
        syncError,
        status,
        paymentStatus,
      })

  const titleByState: Record<CheckoutSuccessUiState, string> = {
    missing_order: 'We could not find your order',
    loading: 'Confirming your payment',
    sync_error: 'We could not confirm your payment',
    high_value: 'Order received',
    paid: 'Payment confirmed',
    pending: 'Payment pending',
    failed: 'Payment was not completed',
  }

  const icon = (() => {
    switch (uiState) {
      case 'paid':
      case 'high_value':
        return <CheckCircle className="w-12 h-12 text-green-600" />
      case 'loading':
        return <Loader2 className="w-12 h-12 text-forest-primary animate-spin" />
      case 'failed':
      case 'sync_error':
      case 'missing_order':
        return <XCircle className="w-12 h-12 text-red-600" />
      default:
        return <Clock className="w-12 h-12 text-amber-600" />
    }
  })()

  const iconBg =
    uiState === 'paid' || uiState === 'high_value'
      ? 'bg-green-100'
      : uiState === 'pending' || uiState === 'loading'
        ? 'bg-amber-50'
        : 'bg-red-50'

  return (
    <div className="min-h-screen bg-forest-background py-12 md:py-20 pb-28">
      <div className="container-narrow px-4">
        <div className="card p-6 sm:p-8 md:p-12 text-center space-y-8">
          <div
            className={`w-20 h-20 ${iconBg} rounded-full flex items-center justify-center mx-auto`}
          >
            {icon}
          </div>

          <div className="space-y-3">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold font-playfair text-text">
              {titleByState[uiState]}
            </h1>
            {orderId ? (
              <p className="text-text-muted text-sm sm:text-base">
                Order Number:{' '}
                <span className="font-mono font-semibold text-text">{orderId}</span>
              </p>
            ) : (
              <p className="text-text-muted text-sm">
                Return from checkout should include your order number. If you paid, check your email
                or contact us on WhatsApp 072 523 5515.
              </p>
            )}
          </div>

          {uiState === 'loading' && (
            <p className="text-text-muted max-w-md mx-auto text-sm sm:text-base">
              Please wait while we verify your payment with Yoco.
            </p>
          )}

          {uiState === 'paid' && (
            <p className="text-text-light max-w-md mx-auto text-sm sm:text-base">
              Thank you — your payment was successful. We&apos;re preparing your plants for courier
              delivery.
            </p>
          )}

          {uiState === 'pending' && (
            <div className="flex items-start gap-3 max-w-md mx-auto text-left p-4 rounded-xl bg-amber-50/80 border border-amber-100">
              <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <p className="text-sm text-text-light">
                Your order is on file but payment is not confirmed yet. If you completed payment,
                refresh this page once or WhatsApp 072 523 5515 and quote your order number.
              </p>
            </div>
          )}

          {(uiState === 'failed' || uiState === 'sync_error') && (
            <p className="text-text-light max-w-md mx-auto text-sm sm:text-base">
              {uiState === 'sync_error'
                ? 'We could not reach the server to verify payment. Your card may still have been charged — contact us with your order number.'
                : 'This order was cancelled, failed, or refunded. You can return to checkout to try again.'}
            </p>
          )}

          {uiState === 'high_value' && (
            <div className="bg-forest-primary/5 border border-forest-primary/10 rounded-2xl p-6 md:p-8 space-y-6 text-left">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-surface rounded-xl flex items-center justify-center shadow-sm flex-shrink-0">
                  <Phone className="w-5 h-5 text-forest-primary" />
                </div>
                <div>
                  <h2 className="font-bold text-text">What happens next?</h2>
                  <p className="text-sm text-text-light leading-relaxed">
                    Since your order is over R2000, a representative will contact you shortly to
                    finalize delivery and payment details.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-surface rounded-xl flex items-center justify-center shadow-sm flex-shrink-0">
                  <FileText className="w-5 h-5 text-forest-primary" />
                </div>
                <div>
                  <h2 className="font-bold text-text">No online payment yet</h2>
                  <p className="text-sm text-text-light leading-relaxed">
                    Your items are reserved. No card payment is taken until we have confirmed
                    details with you.
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center pt-2">
            <Link
              href="/products"
              className="btn btn-primary min-h-11 px-8 py-3 flex items-center justify-center gap-2 w-full sm:w-auto"
            >
              <ShoppingBag className="w-5 h-5" />
              Continue Shopping
            </Link>
            {(uiState === 'failed' || uiState === 'pending') && (
              <Link
                href="/checkout"
                className="btn btn-secondary min-h-11 px-8 py-3 w-full sm:w-auto"
              >
                Back to Checkout
              </Link>
            )}
            <Link
              href="/"
              className="btn btn-secondary min-h-11 px-8 py-3 w-full sm:w-auto"
            >
              Return Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-forest-background flex items-center justify-center pb-28">
          <div className="animate-pulse flex flex-col items-center gap-4">
            <div className="w-16 h-16 skeleton rounded-full" />
            <div className="h-8 skeleton rounded w-48" />
          </div>
        </div>
      }
    >
      <SuccessContent />
    </Suspense>
  )
}