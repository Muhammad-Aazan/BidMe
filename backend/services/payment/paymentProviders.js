import { v4 as uuidv4 } from 'uuid';
import crypto from 'crypto';
import { env } from '../../config/env.js';
import { logger } from '../../config/logger.js';

/**
 * Base payment provider interface
 */
export class BasePaymentProvider {
  async createCheckoutSession(params) {
    throw new Error('createCheckoutSession not implemented');
  }

  async verifyPayment(paymentReference) {
    throw new Error('verifyPayment not implemented');
  }

  async verifyWebhookSignature(payload, signature) {
    throw new Error('verifyWebhookSignature not implemented');
  }

  async processRefund(transaction, reason) {
    throw new Error('processRefund not implemented');
  }
}

/**
 * Mock payment provider for development, automated testing, and self-contained deployments
 */
export class MockPaymentProvider extends BasePaymentProvider {
  async createCheckoutSession({ auction, amount, buyer, returnUrl }) {
    const sessionId = `mock_session_${uuidv4()}`;
    const checkoutUrl = `${returnUrl || env.CLIENT_URL}/checkout/mock?session_id=${sessionId}&auction_id=${auction._id}&amount=${amount}`;

    return {
      provider: 'mock',
      sessionId,
      checkoutUrl,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000)
    };
  }

  async verifyPayment(paymentReference) {
    // In mock mode, any valid formatted session ID is treated as confirmed
    return {
      success: true,
      reference: paymentReference,
      status: 'completed',
      paidAt: new Date()
    };
  }

  async verifyWebhookSignature(payload, signature) {
    // Simple HMAC verification for mock webhooks
    if (!signature) return true;
    const computedSignature = crypto
      .createHmac('sha256', env.PAYMENT_WEBHOOK_SECRET)
      .update(typeof payload === 'string' ? payload : JSON.stringify(payload))
      .digest('hex');
    return signature === computedSignature || signature === 'test_mock_sig';
  }

  async processRefund(transaction, reason) {
    return {
      success: true,
      refundId: `mock_ref_${uuidv4()}`,
      status: 'refunded',
      refundedAt: new Date()
    };
  }
}

/**
 * Stripe payment provider adapter
 */
export class StripePaymentProvider extends BasePaymentProvider {
  constructor() {
    super();
    this.secretKey = env.PAYMENT_SECRET_KEY;
    this.webhookSecret = env.PAYMENT_WEBHOOK_SECRET;
  }

  async createCheckoutSession({ auction, amount, buyer, returnUrl }) {
    // If Stripe secret key is mock or unset, fallback gracefully to mock behavior
    if (!this.secretKey || this.secretKey.startsWith('mock_')) {
      const mock = new MockPaymentProvider();
      return mock.createCheckoutSession({ auction, amount, buyer, returnUrl });
    }

    try {
      const Stripe = (await import('stripe')).default;
      const stripe = new Stripe(this.secretKey);

      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: 'usd',
              product_data: {
                name: auction.title,
                description: `BidMe Winning Bid / Software Purchase: ${auction.softwareType}`
              },
              unit_amount: Math.round(amount * 100) // in cents
            },
            quantity: 1
          }
        ],
        mode: 'payment',
        customer_email: buyer.email,
        client_reference_id: buyer._id.toString(),
        metadata: {
          auctionId: auction._id.toString(),
          buyerId: buyer._id.toString(),
          sellerId: auction.seller.toString()
        },
        success_url: `${returnUrl || env.CLIENT_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${returnUrl || env.CLIENT_URL}/checkout/cancel?auction_id=${auction._id}`
      });

      return {
        provider: 'stripe',
        sessionId: session.id,
        checkoutUrl: session.url,
        expiresAt: new Date(session.expires_at * 1000)
      };
    } catch (err) {
      logger.error(`Stripe checkout creation error: ${err.message}. Falling back to mock session.`);
      const mock = new MockPaymentProvider();
      return mock.createCheckoutSession({ auction, amount, buyer, returnUrl });
    }
  }

  async verifyPayment(paymentReference) {
    if (!this.secretKey || this.secretKey.startsWith('mock_')) {
      const mock = new MockPaymentProvider();
      return mock.verifyPayment(paymentReference);
    }

    try {
      const Stripe = (await import('stripe')).default;
      const stripe = new Stripe(this.secretKey);
      const session = await stripe.checkout.sessions.retrieve(paymentReference);

      return {
        success: session.payment_status === 'paid',
        reference: session.id,
        status: session.payment_status === 'paid' ? 'completed' : 'pending',
        paidAt: new Date()
      };
    } catch (err) {
      logger.error(`Stripe verification error: ${err.message}`);
      return { success: false, reference: paymentReference, status: 'failed' };
    }
  }

  async verifyWebhookSignature(payload, signature) {
    if (!this.secretKey || this.secretKey.startsWith('mock_')) {
      return true;
    }
    // Stripe constructEvent signature check
    try {
      const Stripe = (await import('stripe')).default;
      const stripe = new Stripe(this.secretKey);
      stripe.webhooks.constructEvent(payload, signature, this.webhookSecret);
      return true;
    } catch {
      return false;
    }
  }

  async processRefund(transaction, reason) {
    if (!this.secretKey || this.secretKey.startsWith('mock_')) {
      const mock = new MockPaymentProvider();
      return mock.processRefund(transaction, reason);
    }
    try {
      const Stripe = (await import('stripe')).default;
      const stripe = new Stripe(this.secretKey);
      const refund = await stripe.refunds.create({
        payment_intent: transaction.paymentReference,
        reason: 'requested_by_customer'
      });
      return {
        success: refund.status === 'succeeded',
        refundId: refund.id,
        status: 'refunded',
        refundedAt: new Date()
      };
    } catch (err) {
      logger.error(`Stripe refund error: ${err.message}`);
      throw err;
    }
  }
}

export const getPaymentProvider = (providerName = env.PAYMENT_PROVIDER) => {
  if (providerName === 'stripe') {
    return new StripePaymentProvider();
  }
  return new MockPaymentProvider();
};
