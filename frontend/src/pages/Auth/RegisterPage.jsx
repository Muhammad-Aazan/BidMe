import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import { User, Mail, Lock, AlertCircle, ArrowRight, Code, ShoppingBag } from 'lucide-react';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('buyer'); // 'buyer' | 'seller'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !username || !email || !password) {
      setError('Please fill in all required fields');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await register(name, username.trim().toLowerCase(), email.trim(), password, role);
      // Redirect to OTP verification page
      navigate(`/verify-otp?email=${encodeURIComponent(email.trim())}`);
    } catch (err) {
      const errData = err.response?.data;
      if (errData?.errors && Array.isArray(errData.errors) && errData.errors.length > 0) {
        setError(errData.errors.map((e) => e.message).join('. '));
      } else {
        setError(errData?.message || err.message || 'Registration failed');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-body">
      <Navbar />

      <main className="max-w-md w-full mx-auto px-4 py-12 flex-1 flex flex-col justify-center">
        <div className="bg-surface border border-border rounded-xl p-8 shadow-2xl space-y-6">
          
          <div className="text-center space-y-2">
            <h1 className="text-2xl font-black text-body">Create your BidMe account</h1>
            <p className="text-xs text-body-secondary">
              Join the global auction platform for developers and software businesses.
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-md bg-danger-surface border border-danger-border text-danger text-xs flex items-center gap-2">
              <AlertCircle size={16} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Role Selection matching Figma */}
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-body-secondary">I want to:</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole('buyer')}
                className={`p-3 rounded-lg border text-left transition-all ${
                  role === 'buyer'
                    ? 'bg-raised border-primary text-body'
                    : 'bg-surface border-border text-body-secondary hover:border-body-muted'
                }`}
              >
                <ShoppingBag size={18} className="text-primary mb-1" />
                <strong className="text-xs font-bold block">Buy Software</strong>
                <span className="text-[10px] text-body-muted block">Bid & purchase</span>
              </button>

              <button
                type="button"
                onClick={() => setRole('seller')}
                className={`p-3 rounded-lg border text-left transition-all ${
                  role === 'seller'
                    ? 'bg-raised border-primary text-body'
                    : 'bg-surface border-border text-body-secondary hover:border-body-muted'
                }`}
              >
                <Code size={18} className="text-success mb-1" />
                <strong className="text-xs font-bold block">Sell & Auction</strong>
                <span className="text-[10px] text-body-muted block">List digital products</span>
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Full Name *"
              placeholder="e.g. Elena Rostova"
              icon={User}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <Input
              label="Username *"
              placeholder="e.g. elenadev"
              icon={User}
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s+/g, '_'))}
              required
            />

            <Input
              label="Email address *"
              type="email"
              placeholder="you@company.com"
              icon={Mail}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <Input
              label="Password (min 8 characters) *"
              type="password"
              placeholder="••••••••"
              icon={Lock}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={loading}
              className="w-full justify-center gap-2 font-bold shadow-lg shadow-primary/20 mt-2"
            >
              <span>Create Account</span>
              <ArrowRight size={16} />
            </Button>
          </form>

          <div className="text-center text-xs text-body-secondary pt-2 border-t border-border">
            <span>Already have an account? </span>
            <Link to="/login" className="text-primary hover:underline font-semibold">
              Sign in
            </Link>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
}
