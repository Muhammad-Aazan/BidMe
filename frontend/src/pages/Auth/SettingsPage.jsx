import React, { useState } from 'react';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { User, Lock, CheckCircle2, AlertCircle, Save } from 'lucide-react';

export default function SettingsPage() {
  const { user, updateUser } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [country, setCountry] = useState(user?.country || 'United States');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [message, setMessage] = useState(null);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setMessage(null);

    try {
      const res = await api.patch('/buyers/profile', { name, bio, country });
      updateUser({ name, bio, country });
      setMessage({ type: 'success', text: 'Account settings saved successfully!' });
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Profile update failed' });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) return;

    setSavingPassword(true);
    setMessage(null);

    try {
      await api.patch('/auth/change-password', { currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setMessage({ type: 'success', text: 'Password changed successfully!' });
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Password update failed' });
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-body">
      <Navbar />

      <main className="max-w-3xl w-full mx-auto px-4 py-12 flex-1 space-y-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-primary">ACCOUNT PREFERENCES</span>
          <h1 className="text-2xl font-black text-body">Settings</h1>
          <p className="text-sm text-body-secondary">Manage your public profile, developer bio, and login credentials.</p>
        </div>

        {message && (
          <div className={`p-4 rounded-lg text-xs flex items-center gap-2 ${
            message.type === 'success'
              ? 'bg-success-surface border border-success-border text-success'
              : 'bg-danger-surface border border-danger-border text-danger'
          }`}>
            {message.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
            <span>{message.text}</span>
          </div>
        )}

        {/* Profile Form */}
        <div className="bg-surface border border-border rounded-xl p-8 space-y-6 shadow-xl">
          <h3 className="text-base font-bold text-body border-b border-border pb-3">Public Profile</h3>

          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <Input
              label="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <div>
              <label className="block text-xs font-medium text-body-secondary mb-1.5">Developer Bio</label>
              <textarea
                rows="3"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Software engineer, AI SaaS creator..."
                className="w-full bg-surface border border-border text-body text-sm rounded-md p-3 focus:outline-none focus:border-primary"
              />
            </div>

            <Input
              label="Country"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
            />

            <div className="flex justify-end pt-2">
              <Button type="submit" variant="primary" size="sm" loading={savingProfile} className="gap-1.5">
                <Save size={14} />
                <span>Save Profile</span>
              </Button>
            </div>
          </form>
        </div>

        {/* Password Form */}
        <div className="bg-surface border border-border rounded-xl p-8 space-y-6 shadow-xl">
          <h3 className="text-base font-bold text-body border-b border-border pb-3">Security & Password</h3>

          <form onSubmit={handleChangePassword} className="space-y-4">
            <Input
              label="Current Password"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />

            <Input
              label="New Password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />

            <div className="flex justify-end pt-2">
              <Button type="submit" variant="secondary" size="sm" loading={savingPassword}>
                Change Password
              </Button>
            </div>
          </form>
        </div>

      </main>

      <Footer />
    </div>
  );
}
