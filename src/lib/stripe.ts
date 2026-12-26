import { demoCheckoutKey } from './demo-payment.ts';
import type { StripeClient } from '$lib/types/stripe.ts';
const clients = new Map<string, Promise<StripeClient>>();
let scriptPromise: Promise<void> | undefined;
export function loadStripe(publishableKey?: string, paymentEnvironment?: string) {
  if (typeof window === 'undefined') return Promise.reject(new Error('Checkout is available in the browser.'));
  try { publishableKey = demoCheckoutKey(import.meta.env.PUBLIC_STRIPE_PUBLISHABLE_KEY, publishableKey, paymentEnvironment); } catch (error) { return Promise.reject(error); }
  const key = publishableKey;
  if (clients.has(key)) return clients.get(key)!;
  scriptPromise ||= new Promise<void>((resolve, reject) => {
    if (window.Stripe) return resolve();
    const script = document.createElement('script');
    script.src = 'https://js.stripe.com/v3/'; script.async = true;
    script.onload = () => window.Stripe ? resolve() : reject(new Error('Secure card entry is temporarily unavailable.'));
    script.onerror = () => reject(Object.assign(new Error('Secure card entry is temporarily unavailable.'), { retryable: true }));
    document.head.appendChild(script);
  }).catch(error => { scriptPromise = undefined; throw error; });
  const promise = scriptPromise.then(() => window.Stripe!(key)).catch(error => { clients.delete(key); throw error; });
  clients.set(key, promise);
  return promise;
}
