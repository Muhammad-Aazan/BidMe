import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import Navbar from '../common/Navbar';
import Footer from '../common/Footer';
import { 
  LayoutDashboard, 
  Gavel, 
  Heart, 
  Receipt, 
  ShoppingBag, 
  BarChart3, 
  PlusCircle, 
  ArrowRightLeft,
  Settings,
  ShieldCheck,
  PackageCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function DashboardLayout({ children, type = 'buyer' }) {
  const location = useLocation();
  const { user, isSeller, isAdmin } = useAuth();

  const buyerNav = [
    { name: 'Overview', path: '/buyer', icon: LayoutDashboard },
    { name: 'My Bids', path: '/buyer/auctions', icon: Gavel },
    { name: 'Watchlist', path: '/buyer/watchlist', icon: Heart },
    { name: 'Transactions', path: '/buyer/transactions', icon: Receipt },
  ];

  const sellerNav = [
    { name: 'Studio Overview', path: '/seller', icon: LayoutDashboard },
    { name: 'Listings', path: '/seller/listings', icon: PackageCheck },
    { name: 'Orders & Handover', path: '/seller/orders', icon: ShoppingBag },
    { name: 'Analytics & Growth', path: '/seller/analytics', icon: BarChart3 },
    { name: 'Create Auction', path: '/create-listing', icon: PlusCircle },
  ];

  const adminNav = [
    { name: 'Platform Overview', path: '/admin', icon: LayoutDashboard },
    { name: 'Moderation Queue', path: '/admin/moderation', icon: ShieldCheck },
    { name: 'Ledger & Payments', path: '/admin/payments', icon: Receipt },
  ];

  const currentNav = type === 'seller' ? sellerNav : type === 'admin' ? adminNav : buyerNav;

  return (
    <div className="min-h-screen flex flex-col bg-canvas">
      <Navbar />

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Sidebar */}
          <aside className="md:col-span-1 space-y-6">
            <div className="bg-surface border border-border rounded-lg p-4 space-y-4">
              <div className="px-3 py-2 border-b border-border">
                <span className="text-xs font-bold uppercase tracking-wider text-body-muted block">
                  {type === 'seller' ? 'SELLER STUDIO' : type === 'admin' ? 'ADMIN CENTER' : 'BUYER DASHBOARD'}
                </span>
                <span className="text-sm font-semibold text-body truncate block mt-0.5">
                  {user?.name || 'User'}
                </span>
              </div>

              {/* Nav Links */}
              <nav className="space-y-1">
                {currentNav.map((item) => {
                  const Icon = item.icon;
                  const active = location.pathname === item.path;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        active
                          ? 'bg-primary text-white shadow-sm'
                          : 'text-body-secondary hover:text-body hover:bg-raised'
                      }`}
                    >
                      <Icon size={16} />
                      <span>{item.name}</span>
                    </Link>
                  );
                })}
              </nav>

              {/* Mode switch */}
              <div className="pt-3 border-t border-border">
                {type === 'seller' ? (
                  <Link
                    to="/buyer"
                    className="flex items-center justify-between text-xs font-medium text-accent-light hover:text-white px-3 py-2 rounded hover:bg-raised transition-colors"
                  >
                    <span>Switch to buying</span>
                    <ArrowRightLeft size={14} />
                  </Link>
                ) : (
                  <Link
                    to={isSeller ? "/seller" : "/seller/onboarding"}
                    className="flex items-center justify-between text-xs font-medium text-accent-light hover:text-white px-3 py-2 rounded hover:bg-raised transition-colors"
                  >
                    <span>{isSeller ? "Switch to seller studio" : "Become a seller"}</span>
                    <ArrowRightLeft size={14} />
                  </Link>
                )}
              </div>
            </div>
          </aside>

          {/* Main Dashboard Workspace */}
          <main className="md:col-span-3">
            {children}
          </main>
        </div>
      </div>

      <Footer />
    </div>
  );
}
