import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import Button from './Button';
import { 
  Bell, 
  MessageSquare, 
  User, 
  Search, 
  ChevronDown, 
  LogOut, 
  PlusCircle, 
  LayoutDashboard, 
  Heart,
  ShieldCheck,
  Menu,
  X
} from 'lucide-react';

export default function Navbar() {
  const { user, isAuthenticated, logout, isSeller, isAdmin } = useAuth();
  const { unreadNotifications } = useSocket();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/');
    setDropdownOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 w-full bg-canvas/90 backdrop-blur-md border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-6">
        {/* Left: Brand Logo */}
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-2 group">
            <span className="text-2xl font-black tracking-tight text-body group-hover:text-primary transition-colors">
              BIDME
            </span>
            <span className="w-2 h-2 rounded-full bg-primary mb-1 animate-pulse" />
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <Link
              to="/marketplace"
              className={`transition-colors ${
                isActive('/marketplace') ? 'text-primary' : 'text-body-secondary hover:text-body'
              }`}
            >
              Marketplace
            </Link>
            <Link
              to="/marketplace?sort=ending-soon"
              className="text-body-secondary hover:text-body transition-colors"
            >
              Ending soon
            </Link>
            <Link
              to="/#how-it-works"
              className="text-body-secondary hover:text-body transition-colors"
            >
              How it works
            </Link>
          </nav>
        </div>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-4">
          <Link to="/marketplace">
            <button className="text-body-secondary hover:text-body p-2 rounded-md hover:bg-surface transition-colors" title="Search">
              <Search size={18} />
            </button>
          </Link>

          {/* Sell an item CTA */}
          <Link to={isAuthenticated ? (isSeller ? "/create-listing" : "/seller/onboarding") : "/login"}>
            <Button variant="secondary" size="sm" className="gap-1.5">
              <PlusCircle size={15} />
              <span>Sell an item</span>
            </Button>
          </Link>

          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              {/* Notification icon */}
              <Link
                to="/notifications"
                className="relative text-body-secondary hover:text-body p-2 rounded-md hover:bg-surface transition-colors"
              >
                <Bell size={18} />
                {unreadNotifications > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-danger ring-2 ring-canvas" />
                )}
              </Link>

              {/* Messaging icon */}
              <Link
                to="/messages"
                className="text-body-secondary hover:text-body p-2 rounded-md hover:bg-surface transition-colors"
              >
                <MessageSquare size={18} />
              </Link>

              {/* User Account Menu */}
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 p-1.5 pl-2 rounded-md bg-surface border border-border hover:border-body-muted transition-colors"
                >
                  <div className="w-6 h-6 rounded-full bg-raised flex items-center justify-center text-xs font-semibold text-primary">
                    {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <span className="text-xs font-medium text-body max-w-[100px] truncate">
                    {user?.name || user?.username || 'Account'}
                  </span>
                  <ChevronDown size={14} className="text-body-secondary" />
                </button>

                {/* Dropdown Card */}
                {dropdownOpen && (
                  <div
                    className="absolute right-0 mt-2 w-56 bg-surface border border-border rounded-lg shadow-xl py-1 z-50 animate-in fade-in zoom-in-95"
                    onMouseLeave={() => setDropdownOpen(false)}
                  >
                    <div className="px-4 py-2 border-b border-border text-xs">
                      <p className="font-semibold text-body truncate">{user?.name}</p>
                      <p className="text-body-secondary truncate">@{user?.username} · <span className="capitalize text-primary">{user?.role}</span></p>
                    </div>

                    <div className="py-1 text-xs">
                      <Link
                        to="/buyer"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-body-secondary hover:text-body hover:bg-raised"
                      >
                        <LayoutDashboard size={14} />
                        <span>Buyer Dashboard</span>
                      </Link>

                      <Link
                        to="/buyer/watchlist"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-body-secondary hover:text-body hover:bg-raised"
                      >
                        <Heart size={14} />
                        <span>My Watchlist</span>
                      </Link>

                      {isSeller && (
                        <Link
                          to="/seller"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-body-secondary hover:text-body hover:bg-raised"
                        >
                          <PlusCircle size={14} />
                          <span>Seller Studio</span>
                        </Link>
                      )}

                      {isAdmin && (
                        <Link
                          to="/admin"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-warning hover:bg-raised"
                        >
                          <ShieldCheck size={14} />
                          <span>Admin Control Center</span>
                        </Link>
                      )}

                      <Link
                        to="/settings"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-body-secondary hover:text-body hover:bg-raised"
                      >
                        <User size={14} />
                        <span>Account Settings</span>
                      </Link>
                    </div>

                    <div className="border-t border-border pt-1">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-4 py-2 text-xs text-danger hover:bg-danger-surface"
                      >
                        <LogOut size={14} />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link to="/login" className="text-sm font-medium text-body-secondary hover:text-body transition-colors">
                Sign in
              </Link>
              <Link to="/register">
                <Button variant="primary" size="sm">
                  Register
                </Button>
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu trigger */}
        <div className="flex md:hidden items-center gap-2">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-body-secondary hover:text-body rounded-md bg-surface"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-surface border-b border-border px-4 py-4 space-y-3 animate-in slide-in-from-top-2">
          <Link
            to="/marketplace"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-sm text-body"
          >
            Marketplace
          </Link>
          <Link
            to="/marketplace?sort=ending-soon"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-sm text-body-secondary"
          >
            Ending soon
          </Link>
          <Link
            to="/#how-it-works"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-sm text-body-secondary"
          >
            How it works
          </Link>
          
          <div className="border-t border-border pt-3 flex flex-col gap-2">
            <Link to={isAuthenticated ? "/create-listing" : "/login"} onClick={() => setMobileMenuOpen(false)}>
              <Button variant="secondary" size="md" className="w-full justify-center">
                Sell an item
              </Button>
            </Link>
            {isAuthenticated ? (
              <>
                <Link to="/buyer" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline" size="md" className="w-full justify-center">
                    Dashboard
                  </Button>
                </Link>
                <Button variant="danger" size="md" className="w-full justify-center" onClick={handleLogout}>
                  Sign Out
                </Button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline" size="md" className="w-full justify-center">
                    Sign In
                  </Button>
                </Link>
                <Link to="/register" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="primary" size="md" className="w-full justify-center">
                    Register
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
