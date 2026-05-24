/**
 * InfinitePay Checkout API Integration
 * Handles communication with InfinitePay API for payment link generation
 */

import { ENV } from './_core/env';

/**
 * InfinitePay Configuration
 * Centralized configuration for all InfinitePay API calls
 */
export const INFINITEPAY_CONFIG = {
  handle: process.env.INFINITEPAY_HANDLE || 'eradoxis',
  checkoutUrl: process.env.INFINITEPAY_CHECKOUT_URL || 'https://api.checkout.infinitepay.io/links',
  paymentCheckUrl: process.env.INFINITEPAY_PAYMENT_CHECK_URL || 'https://api.checkout.infinitepay.io/payment_check',
} as const;

export interface CheckoutPayload {
  handle: string;
  items: Array<{
    quantity: number;
    price: number; // em centavos
    description: string;
  }>;
  order_nsu?: string;
  redirect_url?: string;
  webhook_url?: string;
}

export interface CheckoutResponse {
  success: boolean;
  checkout_url?: string;
  slug?: string;
  error?: string;
}

export interface WebhookPayload {
  handle: string;
  order_nsu: string;
  transaction_nsu: string;
  slug: string;
  receipt_url: string;
  capture_method: "pix" | "credit_card";
  paid: boolean;
  amount: number; // em centavos
  paid_amount: number; // em centavos
  installments: number;
}

/**
 * Generates a payment link via InfinitePay Checkout API
 */
export async function generateCheckoutLink(payload: CheckoutPayload): Promise<CheckoutResponse> {
  try {
    const response = await fetch(INFINITEPAY_CONFIG.checkoutUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error("[InfinitePay] Checkout API error:", error);
      return {
        success: false,
        error: `API returned status ${response.status}`,
      };
    }

    const data = await response.json();
    console.log("[InfinitePay] Checkout API response:", JSON.stringify(data, null, 2));
    return {
      success: true,
      checkout_url: data.url || data.checkout_url,  // InfinitePay returns 'url', not 'checkout_url'
      slug: data.slug,
    };
  } catch (error) {
    console.error("[InfinitePay] Failed to generate checkout link:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

/**
 * Verifies payment status via InfinitePay API
 */
export async function checkPaymentStatus(payload: {
  handle: string;
  order_nsu: string;
  transaction_nsu: string;
  slug: string;
}): Promise<{
  success: boolean;
  paid?: boolean;
  amount?: number;
  paid_amount?: number;
  installments?: number;
  capture_method?: string;
  error?: string;
}> {
  try {
    const response = await fetch(INFINITEPAY_CONFIG.paymentCheckUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error("[InfinitePay] Payment check error:", error);
      return {
        success: false,
        error: `API returned status ${response.status}`,
      };
    }

    const data = await response.json();
    return {
      success: true,
      paid: data.paid,
      amount: data.amount,
      paid_amount: data.paid_amount,
      installments: data.installments,
      capture_method: data.capture_method,
    };
  } catch (error) {
    console.error("[InfinitePay] Failed to check payment status:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

/**
 * Generates a unique order NSU (order identifier)
 */
export function generateOrderNSU(): string {
  // InfinitePay requires numeric-only order_nsu
  const ts = String(Date.now()).slice(-9);
  const rand = String(Math.floor(Math.random() * 1000)).padStart(3, '0');
  return ts + rand;
}
