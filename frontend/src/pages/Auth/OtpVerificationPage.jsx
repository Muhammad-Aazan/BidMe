import React, { useState, useRef } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import Button from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { ShieldCheck, AlertCircle, CheckCircle2, ArrowRight } from 'lucide-react';

export default function OtpVerificationPage() {
  const [searchParams] = useSearchParams();
  const email = searchParams.get('email') || '';
  const navigate = useNavigate();
  const { verifyOtp } = useAuth();

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState(null);
  const [resendSuccess, setResendSuccess] = useState(null);
  const inputRefs = useRef([]);

  const handleChange = (idx, value) => {
    if (!/^[0-9]?$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[idx] = value;
    setOtp(newOtp);

    // Auto advance focus
    if (value && idx < 5) {
      inputRefs.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (idx, e) => {
    if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    const code = otp.join('');
    if (code.length < 6) {
      setError('Please enter all 6 digits');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const user = await verifyOtp(email, code);
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'seller') navigate('/seller');
      else navigate('/buyer');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Invalid verification code');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    setError(null);
    setResendSuccess(null);
    try {
      await api.post('/auth/resend-otp', { email });
      setResendSuccess('A new 6-digit verification code has been dispatched to your email.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to resend OTP');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-body">
      <Navbar />

      <main className="max-w-md w-full mx-auto px-4 py-16 flex-1 flex flex-col justify-center">
        <div className="bg-surface border border-border rounded-xl p-8 shadow-2xl space-y-6 text-center">
          
          <div className="w-14 h-14 rounded-full bg-raised border border-border flex items-center justify-center mx-auto text-primary">
            <ShieldCheck size={28} />
          </div>

          <div className="space-y-1">
            <h1 className="text-2xl font-black text-body">Verify your Email</h1>
            <p className="text-xs text-body-secondary">
              We sent a 6-digit confirmation code to <br />
              <strong className="text-body font-semibold">{email || 'your email'}</strong>
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-md bg-danger-surface border border-danger-border text-danger text-xs flex items-center gap-2 text-left">
              <AlertCircle size={16} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {resendSuccess && (
            <div className="p-3 rounded-md bg-success-surface border border-success-border text-success text-xs flex items-center gap-2 text-left">
              <CheckCircle2 size={16} className="shrink-0" />
              <span>{resendSuccess}</span>
            </div>
          )}

          {/* 6 Digit Inputs matching Figma */}
          <form onSubmit={handleVerify} className="space-y-6">
            <div className="flex items-center justify-center gap-2">
              {otp.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => (inputRefs.current[idx] = el)}
                  type="text"
                  maxLength="1"
                  value={digit}
                  onChange={(e) => handleChange(idx, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(idx, e)}
                  className="w-12 h-14 text-center font-mono text-xl font-black bg-raised border border-border rounded-lg text-body focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                />
              ))}
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={loading}
              className="w-full justify-center gap-2 font-bold shadow-lg shadow-primary/20"
            >
              <span>Confirm & Activate Account</span>
              <ArrowRight size={16} />
            </Button>
          </form>

          <div className="text-xs text-body-secondary pt-2 flex items-center justify-center gap-1">
            <span>Didn't receive the code?</span>
            <button
              type="button"
              disabled={resending}
              onClick={handleResend}
              className="text-primary hover:underline font-semibold"
            >
              {resending ? 'Sending...' : 'Resend code'}
            </button>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
}
