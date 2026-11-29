import React from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import { CheckCircle2, Download, ArrowRight, ShieldCheck, FileCode } from 'lucide-react';

export default function PaymentSuccessPage() {
  const [searchParams] = useSearchParams();
  const reference = searchParams.get('reference') || `ref_${Math.random().toString(36).substring(2, 9)}`;
  const auctionId = searchParams.get('auctionId');

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-body">
      <Navbar />

      <main className="max-w-2xl w-full mx-auto px-4 py-16 flex-1 text-center space-y-8">
        
        {/* Animated Checkmark Badge */}
        <div className="w-20 h-20 rounded-full bg-success-surface border-2 border-success flex items-center justify-center mx-auto text-success shadow-2xl shadow-success/20 animate-in zoom-in-50 duration-300">
          <CheckCircle2 size={42} />
        </div>

        <div className="space-y-3">
          <Badge variant="verified">Payment Verified & Settled</Badge>
          <h1 className="text-3xl sm:text-4xl font-black text-body tracking-tight">
            Ownership Successfully Transferred!
          </h1>
          <p className="text-sm text-body-secondary max-w-lg mx-auto leading-relaxed">
            Your payment has been verified by the provider and recorded in the BidMe ledger. You can now download the private software archive and access all transfer assets.
          </p>
        </div>

        {/* Transaction Card */}
        <div className="bg-surface border border-border rounded-xl p-6 text-left space-y-4 shadow-xl">
          <div className="flex items-center justify-between pb-3 border-b border-border">
            <span className="text-xs text-body-secondary">Transaction Reference</span>
            <span className="font-mono text-xs font-bold text-body">{reference}</span>
          </div>

          <div className="flex items-center justify-between pb-3 border-b border-border">
            <span className="text-xs text-body-secondary">Escrow Protection</span>
            <span className="text-xs font-semibold text-success flex items-center gap-1">
              <ShieldCheck size={14} />
              <span>Active (100% Protected)</span>
            </span>
          </div>

          <div className="flex items-center justify-between text-xs text-body-secondary">
            <span>Deliverables Package</span>
            <span className="font-semibold text-accent-light flex items-center gap-1">
              <FileCode size={14} />
              <span>Full Source Code ZIP + Commercial License</span>
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <Link to={auctionId ? `/orders/${auctionId}` : '/buyer'}>
            <Button variant="primary" size="lg" className="gap-2 shadow-lg shadow-primary/20">
              <Download size={18} />
              <span>Access & Download Deliverables</span>
            </Button>
          </Link>

          <Link to="/buyer">
            <Button variant="secondary" size="lg">
              Go to Buyer Dashboard
            </Button>
          </Link>
        </div>

      </main>

      <Footer />
    </div>
  );
}
