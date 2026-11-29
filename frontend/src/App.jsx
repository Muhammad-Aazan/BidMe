import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { AuctionProvider } from './context/AuctionContext';

// Pages
import LandingPage from './pages/LandingPage';
import MarketplacePage from './pages/MarketplacePage';
import AuctionDetailPage from './pages/AuctionDetailPage';
import LiveBiddingPage from './pages/LiveBiddingPage';
import CheckoutPage from './pages/CheckoutPage';
import PaymentSuccessPage from './pages/PaymentSuccessPage';
import OrderDetailsPage from './pages/OrderDetailsPage';
import CreateListingPage from './pages/CreateListingPage';

// Buyer Pages
import BuyerOverviewPage from './pages/Buyer/BuyerOverviewPage';
import BuyerAuctionsPage from './pages/Buyer/BuyerAuctionsPage';
import WatchlistPage from './pages/Buyer/WatchlistPage';
import TransactionsPage from './pages/Buyer/TransactionsPage';

// Seller Pages
import SellerOverviewPage from './pages/Seller/SellerOverviewPage';
import SellerListingsPage from './pages/Seller/SellerListingsPage';
import SellerOrdersPage from './pages/Seller/SellerOrdersPage';
import SellerAnalyticsPage from './pages/Seller/SellerAnalyticsPage';
import SellerOnboardingPage from './pages/Seller/SellerOnboardingPage';

// Admin Pages
import AdminOverviewPage from './pages/Admin/AdminOverviewPage';
import AdminModerationPage from './pages/Admin/AdminModerationPage';
import AdminPaymentsPage from './pages/Admin/AdminPaymentsPage';

// Auth & Accounts Pages
import LoginPage from './pages/Auth/LoginPage';
import RegisterPage from './pages/Auth/RegisterPage';
import OtpVerificationPage from './pages/Auth/OtpVerificationPage';
import MessagingPage from './pages/Auth/MessagingPage';
import NotificationsPage from './pages/Auth/NotificationsPage';
import SettingsPage from './pages/Auth/SettingsPage';

// Route Guards
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null;
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

const SellerRoute = ({ children }) => {
  const { isAuthenticated, isSeller, loading } = useAuth();
  if (loading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isSeller) return <Navigate to="/seller/onboarding" replace />;
  return children;
};

const AdminRoute = ({ children }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  if (loading) return null;
  if (!isAuthenticated || !isAdmin) return <Navigate to="/" replace />;
  return children;
};

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <SocketProvider>
          <AuctionProvider>
            <Routes>
              {/* Public Marketplace & Discovery */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/marketplace" element={<MarketplacePage />} />
              <Route path="/auctions/:idOrSlug" element={<AuctionDetailPage />} />
              <Route path="/live/:id" element={<LiveBiddingPage />} />

              {/* Checkout & Deliverables Handover */}
              <Route path="/checkout/:id" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
              <Route path="/payment/success" element={<ProtectedRoute><PaymentSuccessPage /></ProtectedRoute>} />
              <Route path="/orders/:id" element={<ProtectedRoute><OrderDetailsPage /></ProtectedRoute>} />

              {/* Buyer Portal */}
              <Route path="/buyer" element={<ProtectedRoute><BuyerOverviewPage /></ProtectedRoute>} />
              <Route path="/buyer/auctions" element={<ProtectedRoute><BuyerAuctionsPage /></ProtectedRoute>} />
              <Route path="/buyer/watchlist" element={<ProtectedRoute><WatchlistPage /></ProtectedRoute>} />
              <Route path="/buyer/transactions" element={<ProtectedRoute><TransactionsPage /></ProtectedRoute>} />

              {/* Seller Studio */}
              <Route path="/seller" element={<SellerRoute><SellerOverviewPage /></SellerRoute>} />
              <Route path="/seller/listings" element={<SellerRoute><SellerListingsPage /></SellerRoute>} />
              <Route path="/seller/orders" element={<SellerRoute><SellerOrdersPage /></SellerRoute>} />
              <Route path="/seller/analytics" element={<SellerRoute><SellerAnalyticsPage /></SellerRoute>} />
              <Route path="/seller/onboarding" element={<ProtectedRoute><SellerOnboardingPage /></ProtectedRoute>} />
              <Route path="/create-listing" element={<SellerRoute><CreateListingPage /></SellerRoute>} />

              {/* Admin Control Center */}
              <Route path="/admin" element={<AdminRoute><AdminOverviewPage /></AdminRoute>} />
              <Route path="/admin/moderation" element={<AdminRoute><AdminModerationPage /></AdminRoute>} />
              <Route path="/admin/payments" element={<AdminRoute><AdminPaymentsPage /></AdminRoute>} />

              {/* Auth & Accounts */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/verify-otp" element={<OtpVerificationPage />} />
              <Route path="/messages" element={<ProtectedRoute><MessagingPage /></ProtectedRoute>} />
              <Route path="/notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />
              <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AuctionProvider>
        </SocketProvider>
      </AuthProvider>
    </Router>
  );
}
