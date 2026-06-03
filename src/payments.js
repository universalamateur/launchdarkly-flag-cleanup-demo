// Sample app code with LaunchDarkly feature-flag references.
// Used by the demo to give the flow something to scan.

import { initialize } from 'launchdarkly-node-server-sdk';

const ldClient = initialize(process.env.LD_SDK_KEY);

export async function chargeCustomer(customer, amount) {
  await ldClient.waitForInitialization();

  // Rolled out 100% to "v2-pricing-engine" since 2026-04-01.
  // Tagged `cleanup-ready` in LD.
  const useNewPricing = await ldClient.variation(
    'payments-v2-pricing-engine',
    customer,
    false,
  );

  if (useNewPricing) {
    return chargeWithV2Engine(customer, amount);
  } else {
    return chargeWithLegacyEngine(customer, amount);
  }
}

export async function refundCustomer(customer, amount) {
  // Active experiment — 50/50 split. NOT cleanup-ready.
  const useInstantRefund = await ldClient.boolVariation(
    'refunds-instant-payout',
    customer,
    false,
  );

  if (useInstantRefund) {
    return instantRefund(customer, amount);
  } else {
    return scheduledRefund(customer, amount);
  }
}

export async function previewCheckoutTotal(customer, cart) {
  await ldClient.waitForInitialization();

  // Same rolled-out flag as chargeCustomer; preview must match the live path.
  const useNewPricing = await ldClient.variation(
    'payments-v2-pricing-engine',
    customer,
    false,
  );

  if (useNewPricing) {
    return previewWithV2Engine(customer, cart);
  } else {
    return previewWithLegacyEngine(customer, cart);
  }
}

// Helper stubs — not part of the demo logic.
function chargeWithV2Engine(_customer, _amount) { return { ok: true }; }
function chargeWithLegacyEngine(_customer, _amount) { return { ok: true }; }
function instantRefund(_customer, _amount) { return { ok: true }; }
function scheduledRefund(_customer, _amount) { return { ok: true }; }
function previewWithV2Engine(_customer, _cart) { return { total: 0 }; }
function previewWithLegacyEngine(_customer, _cart) { return { total: 0 }; }
