import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate, Link } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { 
  ShieldCheck, 
  Lock, 
  CreditCard, 
  CheckCircle2, 
  AlertCircle, 
  FileCode, 
  ArrowLeft 
} from 'lucide-react';

export default function CheckoutPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const isBuyNow = searchParams.get('type') === 'buynow';
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [auction, setAuction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAuction = async () => {
      try {
        const res = await api.get(`/auctions/${id}`);
        setAuction(res.data?.data);
      } catch (err) {
        console.warn('Failed to load auction for checkout:', err.message);
        // Fallback demo auction
        setAuction({
          _id: id,
          title: 'DevDocu Automated Documentation Generator SaaS',
          currentHighestBid: 2450,
          buyNowPrice: 4500,
          category: { name: 'SaaS Applications' },
          deliveryType: 'source-code',
          images: [{ url: '/assets/macbook.png' }],
          seller: { name: 'Alex Developer' }
        });
      } finally {
        setLoading(false);
      }
    };
    fetchAuction();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-canvas text-body flex flex-col">
        <Navbar />
        <div className="flex-1 max-w-4xl mx-auto p-12 animate-pulse space-y-4">
          <div className="h-8 bg-surface rounded w-1/3" />
          <div className="h-64 bg-surface rounded-xl" />
        </div>
        <Footer />
      </div>
    );
  }

  const rawAmount = isBuyNow 
    ? (auction.buyNowPrice || auction.currentHighestBid || 2000) 
    : (auction.currentHighestBid || auction.startingPrice || 2000);
  
  const platformFee = Math.round(rawAmount * 0.10); // 10% commission
  const totalAmount = rawAmount; // Winner pays bid amount; commission deducted from seller payout or included
  const formatPrice = (val) => `$${Number(val || 0).toLocaleString()}`;

  const handleCompletePayment = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    setProcessing(true);
    setError(null);

    try {
      // 1. Create checkout session on backend
      const sessionRes = await api.post('/payments/create-checkout-session', {
        auctionId: auction._id || auction.id,
        returnUrl: `${window.location.origin}/checkout/success`
      });

      const { paymentReference, clientSecret } = sessionRes.data?.data || {};

      // 2. Verify payment server-side (mock provider or stripe)
      const verifyRes = await api.post('/payments/verify', {
        paymentReference: paymentReference || `ref_mock_${Date.now()}`
      });

      const transaction = verifyRes.data?.data?.transaction;
      navigate(`/payment/success?reference=${paymentReference}&auctionId=${auction._id || auction.id}`);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Payment processing failed');
      setProcessing(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-body">
      <Navbar />

      <main className="max-w-4xl w-full mx-auto px-4 py-12 flex-1">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <Link to={`/auctions/${auction.slug || auction._id || auction.id}`} className="inline-flex items-center gap-1.5 text-xs text-body-secondary hover:text-body mb-2">
              <ArrowLeft size={14} />
              <span>Back to auction details</span>
            </Link>
            <h1 className="text-3xl font-black text-body">Complete Checkout</h1>
            <p className="text-sm text-body-secondary">
              Secure escrow payment with 100% money-back guarantee until software delivery is confirmed.
            </p>
          </div>
          <Badge variant="verified">Escrow Protected</Badge>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-lg bg-danger-surface border border-danger-border text-danger text-xs flex items-center gap-2">
            <AlertCircle size={16} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Order Summary (7 cols) */}
          <div className="md:col-span-7 space-y-6">
            <div className="bg-surface border border-border rounded-xl p-6 space-y-4">
              <h3 className="text-base font-bold text-body border-b border-border pb-3">
                Software Deliverables Package
              </h3>

              <div className="flex gap-4">
                <div className="w-24 aspect-[16/10] rounded-md overflow-hidden bg-canvas shrink-0">
                  <img
                    src={auction.images?.[0]?.url || '/assets/macbook.png'}
                    alt={auction.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-xs text-body-secondary">{auction.category?.name}</span>
                  <h4 className="text-sm font-bold text-body line-clamp-1">{auction.title}</h4>
                  <span className="text-xs text-accent-light block font-semibold">
                    Seller: {auction.seller?.name || 'Verified Developer'}
                  </span>
                </div>
              </div>

              {/* What will be delivered */}
              <div className="pt-3 border-t border-border space-y-2 text-xs text-body-secondary">
                <div className="flex items-center gap-2 text-body">
                  <FileCode size={15} className="text-success" />
                  <span>Full Git Source Code & Assets Repository</span>
                </div>
                <div className="flex items-center gap-2 text-body">
                  <ShieldCheck size={15} className="text-primary" />
                  <span>Exclusive IP Rights & Commercial Ownership Transfer</span>
                </div>
              </div>
            </div>

            {/* Payment Method Selector matching Figma */}
            <div className="bg-surface border border-border rounded-xl p-6 space-y-4">
              <h3 className="text-base font-bold text-body">Select Payment Method</h3>
              
              <div className="space-y-3">
                <label
                  onClick={() => setPaymentMethod('card')}
                  className={`flex items-center justify-between p-4 rounded-lg border cursor-pointer transition-all ${
                    paymentMethod === 'card'
                      ? 'bg-raised border-primary text-body'
                      : 'bg-surface border-border text-body-secondary hover:border-body-muted'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <CreditCard size={18} className="text-primary" />
                    <div>
                      <strong className="text-sm font-bold block">Credit / Debit Card (Stripe)</strong>
                      <span className="text-xs text-body-secondary">Instant settlement via 256-bit SSL encrypted gateway</span>
                    </div>
                  </div>
                  <input
                    type="radio"
                    name="method"
                    checked={paymentMethod === 'card'}
                    onChange={() => setPaymentMethod('card')}
                    className="text-primary focus:ring-primary"
                  />
                </label>

                <label
                  onClick={() => setPaymentMethod('mock')}
                  className={`flex items-center justify-between p-4 rounded-lg border cursor-pointer transition-all ${
                    paymentMethod === 'mock'
                      ? 'bg-raised border-primary text-body'
                      : 'bg-surface border-border text-body-secondary hover:border-body-muted'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <CheckCircle2 size={18} className="text-success" />
                    <div>
                      <strong className="text-sm font-bold block">Instant Test Checkout (Mock Provider)</strong>
                      <span className="text-xs text-body-secondary">Simulate instant successful payment with zero card fees</span>
                    </div>
                  </div>
                  <input
                    type="radio"
                    name="method"
                    checked={paymentMethod === 'mock'}
                    onChange={() => setPaymentMethod('mock')}
                    className="text-primary focus:ring-primary"
                  />
                </label>
              </div>
            </div>

          </div>

          {/* Right Column: Financial Breakdown (5 cols) */}
          <div className="md:col-span-5 space-y-6">
            <div className="bg-surface border border-border rounded-xl p-6 space-y-6 shadow-xl">
              <h3 className="text-base font-bold text-body border-b border-border pb-3">
                Order Summary
              </h3>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-body-secondary">
                  <span>{isBuyNow ? 'Buy Now Price' : 'Winning Bid Amount'}</span>
                  <span className="text-body font-semibold">{formatPrice(rawAmount)}</span>
                </div>
                <div className="flex justify-between text-body-secondary">
                  <span>Platform Escrow Protection</span>
                  <span className="text-success font-semibold">Included ($0)</span>
                </div>
                <div className="flex justify-between text-body-secondary">
                  <span>Delivery Insurance</span>
                  <span className="text-success font-semibold">100% Guaranteed</span>
                </div>
                <div className="pt-3 border-t border-border flex justify-between items-baseline">
                  <span className="font-bold text-body">Total Due</span>
                  <span className="text-2xl font-black text-body">{formatPrice(totalAmount)}</span>
                </div>
              </div>

              <Button
                variant="primary"
                size="lg"
                loading={processing}
                onClick={handleCompletePayment}
                className="w-full justify-center gap-2 font-black py-4 shadow-xl shadow-primary/25"
              >
                <Lock size={16} />
                <span>Pay {formatPrice(totalAmount)} & Access Code</span>
              </Button>

              <div className="space-y-2 pt-2 border-t border-border text-[11px] text-body-muted">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck size={14} className="text-success shrink-0" />
                  <span>Funds are released to seller only after you confirm delivery.</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Lock size={14} className="text-primary shrink-0" />
                  <span>Encrypted transaction with verified webhook signature.</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
}
