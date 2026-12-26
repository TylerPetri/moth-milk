import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assertDemoConfiguration, demoCheckoutKey, isTestPublishableKey } from '../src/lib/demo-payment.ts';

const key = 'pk_test_fixture';
const profile = {payment_environment:'test',checkout_enabled:true,is_test:true,publishable_key:key};
test('requires an exact, enabled TEST profile before creating a checkout', () => {
  assert.doesNotThrow(() => assertDemoConfiguration(key, profile));
  for (const invalid of [null, {}, {...profile, payment_environment:'live'}, {...profile, payment_environment:'legacy'}, {...profile, checkout_enabled:false}, {...profile, is_test:false}, {...profile, publishable_key:'pk_live_fixture'}, {...profile, publishable_key:'pk_test_other_account'}]) {
    assert.throws(() => assertDemoConfiguration(key, invalid), /demo_payment_unavailable/);
  }
  for (const configured of [undefined, '', 'pk_live_fixture','sk_test_fixture','pk_test_','pk_test_foo\n']) {
    assert.equal(isTestPublishableKey(configured), false);
    assert.throws(() => assertDemoConfiguration(configured, profile), /demo_payment_unavailable/);
  }
});
test('blocks live, absent, secret and conflicting checkout keys while permitting TEST recovery', () => {
  assert.equal(demoCheckoutKey(key, 'pk_test_saved_account', 'test'), 'pk_test_saved_account');
  for (const value of [undefined, '', 'pk_live_fixture', 'sk_test_fixture']) assert.throws(() => demoCheckoutKey(key, value), /payment_environment_mismatch/);
  assert.throws(() => demoCheckoutKey('pk_live_fixture',key), /payment_environment_mismatch/);
  assert.throws(() => demoCheckoutKey(key,key,'live'), /payment_environment_mismatch/);
  assert.throws(() => demoCheckoutKey(key,key,'legacy'), /payment_environment_mismatch/);
});
