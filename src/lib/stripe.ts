import Stripe from "stripe";

let _stripe: Stripe | null = null;

/** Lazy singleton so importing this module never crashes on a missing env var. */
export function getStripe(): Stripe {
  if (!_stripe) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) {
      throw new Error("STRIPE_SECRET_KEY belum di-set");
    }
    _stripe = new Stripe(key);
  }
  return _stripe;
}
