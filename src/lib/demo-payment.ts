// Public demos must never open a live Stripe client or silently use a stub.
export type DemoPaymentConfig = {
  payment_environment?: unknown;
  checkout_enabled?: unknown;
  is_test?: unknown;
  publishable_key?: unknown;
};
export function isTestPublishableKey(value: unknown): value is string {
  return typeof value === 'string' && /^pk_test_[A-Za-z0-9_]+$/.test(value);
}
export function assertDemoConfiguration(configuredKey: unknown, profile: DemoPaymentConfig | null | undefined) {
  if (!isTestPublishableKey(configuredKey) || !profile || profile.payment_environment !== 'test' ||
      profile.checkout_enabled !== true || profile.is_test !== true || profile.publishable_key !== configuredKey) {
    throw Object.assign(new Error('demo_payment_unavailable'), { code: 'demo_payment_unavailable' });
  }
}
export function demoCheckoutKey(configuredKey: unknown, returnedKey: unknown, environment?: unknown): string {
  if (!isTestPublishableKey(configuredKey) || !isTestPublishableKey(returnedKey) ||
      (environment != null && environment !== 'test')) {
    throw Object.assign(new Error('payment_environment_mismatch'), { code: 'payment_environment_mismatch' });
  }
  return returnedKey;
}
