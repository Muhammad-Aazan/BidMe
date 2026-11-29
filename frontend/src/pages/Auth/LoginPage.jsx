import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import { Mail, Lock, AlertCircle, ArrowRight } from 'lucide-react';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in both email and password');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const userData = await login(email, password);
      if (userData.role === 'admin') {
        navigate('/admin');
      } else if (userData.role === 'seller') {
        navigate('/seller');
      } else {
        navigate('/buyer');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-body">
      <Navbar />

      <main className="max-w-md w-full mx-auto px-4 py-16 flex-1 flex flex-col justify-center">
        <div className="bg-surface border border-border rounded-xl p-8 shadow-2xl space-y-6">
          
          <div className="text-center space-y-2">
            <h1 className="text-2xl font-black text-body">Welcome back to BidMe</h1>
            <p className="text-xs text-body-secondary">
              Sign in to manage your auctions, live bids, and purchases.
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-md bg-danger-surface border border-danger-border text-danger text-xs flex items-center gap-2">
              <AlertCircle size={16} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email address"
              type="email"
              placeholder="you@company.com"
              icon={Mail}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              icon={Lock}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <div className="flex items-center justify-between text-xs pt-1">
              <label className="flex items-center gap-2 text-body-secondary cursor-pointer">
                <input type="checkbox" className="rounded bg-raised border-border text-primary focus:ring-primary" />
                <span>Remember me</span>
              </label>
              <Link to="/forgot-password" className="text-primary hover:underline font-semibold">
                Forgot password?
              </Link>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={loading}
              className="w-full justify-center gap-2 font-bold shadow-lg shadow-primary/20"
            >
              <span>Sign In</span>
              <ArrowRight size={16} />
            </Button>
          </form>

          {/* Quick Demo Login Preset Buttons */}
          <div className="pt-4 border-t border-border space-y-2 text-center">
            <span className="text-[11px] font-semibold text-body-muted block uppercase tracking-wider">
              Quick Test Credentials
            </span>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <button
                type="button"
                onClick={() => { setEmail('admin@bidme.com'); setPassword('AdminPassword123!'); }}
                className="p-1.5 bg-raised hover:bg-btn-secondary border border-border rounded text-body-secondary hover:text-body text-[11px]"
              >
                Admin
              </button>
              <button
                type="button"
                onClick={() => { setEmail('alex@bidme.com'); setPassword('Password123!'); }}
                className="p-1.5 bg-raised hover:bg-btn-secondary border border-border rounded text-body-secondary hover:text-body text-[11px]"
              >
                Seller (Alex)
              </button>
              <button
                type="button"
                onClick={() => { setEmail('john@bidme.com'); setPassword('Password123!'); }}
                className="p-1.5 bg-raised hover:bg-btn-secondary border border-border rounded text-body-secondary hover:text-body text-[11px]"
              >
                Buyer (John)
              </button>
            </div>
          </div>

          <div className="text-center text-xs text-body-secondary pt-2">
            <span>Don't have an account yet? </span>
            <Link to="/register" className="text-primary hover:underline font-semibold">
              Create an account
            </Link>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
}
