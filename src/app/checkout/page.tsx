'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ecommerceApi } from '@/lib/api'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/contexts/ToastContext'
import { Cart } from '@/lib/types'
import {
  buildYocoCheckoutRequestBody,
  getCartOrderTotal,
  isBelowMinimumOrderTotal,
  minimumOrderErrorMessage,
} from '@/lib/checkout-yoco'
import { ArrowLeft, CreditCard, Truck, Shield, Lock, Phone } from 'lucide-react'

export default function CheckoutPage() {
  const [cart, setCart] = useState<Cart | null>(null)
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)
  const { user, profile } = useAuth()
  const { showError, showSuccess } = useToast()
  const router = useRouter()

  const [formData, setFormData] = useState({
    customer_name: '',
    customer_email: '',
    customer_phone: '',
    shipping_address_line1: '',
    shipping_address_line2: '',
    shipping_city: '',
    shipping_state: '',
    shipping_postal_code: '',
    shipping_country: 'South Africa',
    customer_notes: '',
  })

  useEffect(() => {
    fetchCart()
    // Pre-fill form with user or profile data (customers have no profile, use user)
    const name = profile?.full_name || (user?.first_name && user?.last_name
      ? `${user.first_name} ${user.last_name}`.trim()
      : user?.first_name || user?.last_name || user?.email?.split('@')[0] || '')
    const email = profile?.email || user?.email || ''
    if (name || email) {
      setFormData(prev => ({
        ...prev,
        customer_name: name,
        customer_email: email,
      }))
    }
  }, [profile, user])

  const fetchCart = async () => {
    try {
      const response = await ecommerceApi.cart.get() as any
      // Handle the paginated response structure: { count, results: [cart] }
      let cartData = null
      if (response?.results && Array.isArray(response.results)) {
        cartData = response.results[0]
      } else if (response?.data) {
        cartData = response.data
      } else {
        cartData = response
      }

      setCart(cartData)
      if (!cartData || !cartData.items || cartData.items.length === 0) {
        router.push('/cart')
      }
    } catch (error) {
      console.error('Error fetching cart:', error)
      router.push('/cart')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setProcessing(true)

    try {
      const orderTotal = getCartOrderTotal(cart)
      if (isBelowMinimumOrderTotal(orderTotal)) {
        showError(minimumOrderErrorMessage())
        return
      }

      // Create order from cart using the correct backend format
      const order = await ecommerceApi.checkout.initiate({
        customer: {
          name: formData.customer_name,
          email: formData.customer_email,
          phone: formData.customer_phone,
        },
        shipping_address: {
          line1: formData.shipping_address_line1,
          line2: formData.shipping_address_line2,
          city: formData.shipping_city,
          state: formData.shipping_state,
          postal_code: formData.shipping_postal_code,
          country: formData.shipping_country,
        },
        delivery_method: 'standard', // Default delivery method
        payment_method: 'yoco',
        notes: formData.customer_notes,
      }) as any

      // R2000 Rule: If order is over 2000, don't go to payment
      const total = cart?.total || cart?.subtotal || 0
      if (total > 2000) {
        showSuccess('Order Placed! A representative will contact you shortly.')
        // Redirect to a success page with a message about the high-value order
        // Use order_number if available, fallback to id
        const orderNumber = order.order_number || order.id
        router.push(`/checkout/success?orderId=${orderNumber}&highValue=true`)
        return
      }

      const orderNumber = String(order.order_number || order.id)
      const yocoBody = buildYocoCheckoutRequestBody(String(order.id), orderNumber)
      const checkout = await ecommerceApi.payments.createCheckout(order.id, {
        success_url: yocoBody.success_url,
        cancel_url: yocoBody.cancel_url,
        failure_url: yocoBody.failure_url,
      }) as any

      if (checkout.redirectUrl) {
        // Redirect to Yoco payment page
        window.location.href = checkout.redirectUrl
      } else {
        showError('Failed to create payment session')
      }
    } catch (error: any) {
      const errPayload = error?.details?.error
      const phoneBlocked =
        errPayload &&
        typeof errPayload === 'object' &&
        errPayload.code === 'PHONE_NOT_VERIFIED'
      const checkoutMsg = phoneBlocked
        ? typeof errPayload.message === 'string' && errPayload.message.trim()
          ? errPayload.message
          : 'Please verify your cellphone number on your profile before checkout.'
        : error.message || 'Failed to process checkout'
      showError(checkoutMsg)
    } finally {
      setProcessing(false)
    }
  }

  const orderTotal = getCartOrderTotal(cart)
  const belowMinimum = isBelowMinimumOrderTotal(orderTotal)
  const isHighValueOrder = orderTotal > 2000

  if (loading) {
    return (
      <div className="min-h-screen bg-forest-background py-12">
        <div className="container-wide">
          <div className="animate-pulse">
            <div className="h-8 skeleton rounded w-48 mb-8" />
            <div className="grid lg:grid-cols-2 gap-8">
              <div className="h-96 skeleton rounded" />
              <div className="h-64 skeleton rounded" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-forest-background py-12" data-cy="checkout-content">
      <div className="container-wide">
        {/* Back Link */}
        <Link href="/cart" className="flex items-center text-text-muted hover:text-forest-primary transition-colors mb-8">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Cart
        </Link>

        <h1 className="text-3xl font-bold font-playfair text-text mb-8">Checkout</h1>

        <form onSubmit={handleSubmit} data-cy="checkout-form">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Checkout Form */}
            <div className="lg:col-span-2 space-y-6">
              {/* Contact Information */}
              <div className="card p-6">
                <h2 className="text-lg font-semibold text-text mb-4">Contact Information</h2>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="customer_name" className="form-label">Full Name *</label>
                    <input
                      id="customer_name"
                      type="text"
                      value={formData.customer_name}
                      onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
                      className="form-input"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="customer_email" className="form-label">Email *</label>
                    <input
                      id="customer_email"
                      type="email"
                      value={formData.customer_email}
                      onChange={(e) => setFormData({ ...formData, customer_email: e.target.value })}
                      className="form-input"
                      required
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label htmlFor="customer_phone" className="form-label">Phone</label>
                    <input
                      id="customer_phone"
                      type="tel"
                      value={formData.customer_phone}
                      onChange={(e) => setFormData({ ...formData, customer_phone: e.target.value })}
                      className="form-input"
                    />
                  </div>
                </div>
              </div>

              {/* Shipping Address */}
              <div className="card p-6">
                <h2 className="text-lg font-semibold text-text mb-4 flex items-center gap-2">
                  <Truck className="w-5 h-5" />
                  Shipping Address
                </h2>
                <div className="space-y-4">
                  <div>
                    <label htmlFor="shipping_address_line1" className="form-label">Address Line 1 *</label>
                    <input
                      id="shipping_address_line1"
                      type="text"
                      value={formData.shipping_address_line1}
                      onChange={(e) => setFormData({ ...formData, shipping_address_line1: e.target.value })}
                      className="form-input"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="shipping_address_line2" className="form-label">Address Line 2</label>
                    <input
                      id="shipping_address_line2"
                      type="text"
                      value={formData.shipping_address_line2}
                      onChange={(e) => setFormData({ ...formData, shipping_address_line2: e.target.value })}
                      className="form-input"
                    />
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="shipping_city" className="form-label">City *</label>
                      <input
                        id="shipping_city"
                        type="text"
                        value={formData.shipping_city}
                        onChange={(e) => setFormData({ ...formData, shipping_city: e.target.value })}
                        className="form-input"
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="shipping_state" className="form-label">Province</label>
                      <input
                        id="shipping_state"
                        type="text"
                        value={formData.shipping_state}
                        onChange={(e) => setFormData({ ...formData, shipping_state: e.target.value })}
                        className="form-input"
                      />
                    </div>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="shipping_postal_code" className="form-label">Postal Code *</label>
                      <input
                        id="shipping_postal_code"
                        type="text"
                        value={formData.shipping_postal_code}
                        onChange={(e) => setFormData({ ...formData, shipping_postal_code: e.target.value })}
                        className="form-input"
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="shipping_country" className="form-label">Country</label>
                      <input
                        id="shipping_country"
                        type="text"
                        value={formData.shipping_country}
                        className="form-input bg-surface-raised"
                        disabled
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Order Notes */}
              <div className="card p-6">
                <h2 className="text-lg font-semibold text-text mb-4">Order Notes (Optional)</h2>
                <textarea
                  value={formData.customer_notes}
                  onChange={(e) => setFormData({ ...formData, customer_notes: e.target.value })}
                  className="form-input resize-none"
                  rows={3}
                  placeholder="Any special instructions for your order..."
                />
              </div>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="card p-6 sticky top-24">
                <h2 className="text-lg font-semibold text-text mb-4">Order Summary</h2>
                
                {/* Items */}
                <div className="space-y-3 mb-4">
                  {cart?.items?.map((item) => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span className="text-text-muted">
                        {item.product_name || item.product?.name || 'Product'} x {item.quantity}
                      </span>
                      <span className="font-medium">R{Number(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <div className="divider my-4" />

                {/* Totals */}
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-text-muted">Subtotal</span>
                    <span className="font-medium">R{Number(cart?.subtotal || 0).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-muted">Shipping</span>
                    <span className="font-medium">
                      {cart?.shipping ? `R${Number(cart.shipping).toFixed(2)}` : 'Calculated'}
                    </span>
                  </div>
                  <div className="divider my-4" />
                  <div className="flex justify-between text-lg">
                    <span className="font-semibold">Total</span>
                    <span className="font-bold text-forest-primary">
                      R{Number(cart?.total || cart?.subtotal || 0).toFixed(2)}
                    </span>
                  </div>
                </div>

                {belowMinimum && (
                  <p
                    className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
                    role="alert"
                  >
                    {minimumOrderErrorMessage()}
                  </p>
                )}

                {/* Payment Button */}
                <button
                  type="submit"
                  disabled={processing || belowMinimum}
                  data-cy="checkout-submit"
                  className="btn btn-primary w-full mt-6 py-3 min-h-11"
                >
                  {isHighValueOrder ? (
                    <>
                      <Phone className="w-5 h-5 mr-2" />
                      {processing ? 'Processing...' : 'Place Order'}
                    </>
                  ) : (
                    <>
                      <CreditCard className="w-5 h-5 mr-2" />
                      {processing ? 'Processing...' : 'Pay with Yoco'}
                    </>
                  )}
                </button>

                {/* Security Note */}
                <div className="mt-4 flex items-center justify-center gap-2 text-sm text-text-muted">
                  <Lock className="w-4 h-4" />
                  <span>Secure payment powered by Yoco</span>
                </div>

                {/* Trust Badges */}
                <div className="mt-6 pt-6 border-t border-border grid grid-cols-2 gap-4 text-center text-xs text-text-muted">
                  <div>
                    <Shield className="w-5 h-5 mx-auto mb-1" />
                    <span>Secure Checkout</span>
                  </div>
                  <div>
                    <Truck className="w-5 h-5 mx-auto mb-1" />
                    <span>Fast Delivery</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
