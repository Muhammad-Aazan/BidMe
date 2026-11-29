import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Lock, Globe, Sparkles } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="w-full bg-surface border-t border-border mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10">
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-4">
            <Link to="/" className="inline-flex items-center gap-2">
              <span className="text-2xl font-black tracking-tight text-body">BIDME</span>
              <span className="w-2 h-2 rounded-full bg-primary" />
            </Link>
            <p className="text-sm text-body-secondary max-w-sm leading-relaxed">
              The premier global auction marketplace for developers, founders, and companies to buy and sell verified software, SaaS businesses, AI agents, and digital products.
            </p>
            <div className="flex items-center gap-4 text-xs text-body-secondary pt-2">
              <div className="flex items-center gap-1.5">
                <ShieldCheck size={14} className="text-success" />
                <span>Verified code</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Lock size={14} className="text-primary" />
                <span>Protected payments</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Globe size={14} className="text-accent-light" />
                <span>Worldwide</span>
              </div>
            </div>
          </div>

          {/* Column 1: Marketplace */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-body-muted">Marketplace</h4>
            <ul className="space-y-2 text-sm text-body-secondary">
              <li><Link to="/marketplace" className="hover:text-body transition-colors">All auctions</Link></li>
              <li><Link to="/marketplace?category=saas-applications" className="hover:text-body transition-colors">SaaS Applications</Link></li>
              <li><Link to="/marketplace?category=ai-tools-agents" className="hover:text-body transition-colors">AI Tools & Agents</Link></li>
              <li><Link to="/marketplace?category=web-applications" className="hover:text-body transition-colors">Websites & Apps</Link></li>
              <li><Link to="/marketplace?category=complete-software-businesses" className="hover:text-body transition-colors">Software Businesses</Link></li>
            </ul>
          </div>

          {/* Column 2: Selling */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-body-muted">Selling</h4>
            <ul className="space-y-2 text-sm text-body-secondary">
              <li><Link to="/create-listing" className="hover:text-body transition-colors">List an auction</Link></li>
              <li><Link to="/seller/onboarding" className="hover:text-body transition-colors">Become a seller</Link></li>
              <li><Link to="/seller" className="hover:text-body transition-colors">Seller Studio</Link></li>
              <li><Link to="/#how-it-works" className="hover:text-body transition-colors">Selling models</Link></li>
              <li><Link to="/#pricing" className="hover:text-body transition-colors">Commission & payouts</Link></li>
            </ul>
          </div>

          {/* Column 3: Trust & Legal */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-body-muted">Trust & Safety</h4>
            <ul className="space-y-2 text-sm text-body-secondary">
              <li><Link to="/help" className="hover:text-body transition-colors">Help center</Link></li>
              <li><Link to="/trust" className="hover:text-body transition-colors">Buyer protection</Link></li>
              <li><Link to="/disputes" className="hover:text-body transition-colors">Dispute resolution</Link></li>
              <li><Link to="/privacy" className="hover:text-body transition-colors">Privacy policy</Link></li>
              <li><Link to="/terms" className="hover:text-body transition-colors">Terms of service</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-body-secondary">
          <p>© 2026 BIDME. All rights reserved. Global software auction marketplace.</p>
          <div className="flex items-center gap-6">
            <Link to="/terms" className="hover:text-body transition-colors">Terms</Link>
            <Link to="/privacy" className="hover:text-body transition-colors">Privacy</Link>
            <Link to="/trust" className="hover:text-body transition-colors">Trust & safety</Link>
            <Link to="/help" className="hover:text-body transition-colors">Help center</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
