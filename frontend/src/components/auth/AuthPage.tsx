import React, { useState } from 'react';
import {
  Eye,
  EyeOff,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  CalendarClock,
  Users,
  Briefcase,
  UserCheck,
  Shield,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Logo } from '../ui/Logo';
import { AUTH_WORKSPACE_IMAGE } from '../../data/seedData';
import { UserRole } from '../../types';

interface AuthPageProps {
  mode: 'login' | 'register' | 'forgot-password' | 'reset-password';
}

export const AuthPage: React.FC<AuthPageProps> = ({ mode }) => {
  const { navigate, login, register, demoLogin, addToast } = useApp();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<UserRole>('individual');
  const [orgName, setOrgName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    if (mode === 'login') {
      if (!email.trim() || !password) {
        setError('Please enter both your email address and password.');
        return;
      }
      const res = login(email, password);
      if (!res.ok) setError(res.error || 'Sign in failed.');
      return;
    }

    if (mode === 'register') {
      if (!name.trim()) {
        setError('Please enter your full name.');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        setError('Please enter a valid email address.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters long.');
        return;
      }
      const res = register({
        name,
        email,
        password,
        role,
        organizationName: orgName,
      });
      if (!res.ok) setError(res.error || 'Registration failed.');
      return;
    }

    if (mode === 'forgot-password') {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        setError('Enter a valid email address to receive reset instructions.');
        return;
      }
      setSuccessMessage(
        `Local demo preview: reset instructions prepared for ${email.trim()}. You can continue to set a new password below.`
      );
      return;
    }

    if (mode === 'reset-password') {
      if (password.length < 6) {
        setError('New password must be at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      setSuccessMessage('Password updated in demo view. Sign in with any demo role or your registered account.');
      addToast({ title: 'Password reset simulated', variant: 'success' });
    }
  };

  const handleUnavailableSSO = (provider: string) => {
    addToast({
      title: `${provider} SSO is disabled in local demo`,
      description: 'Use email/password or one of the three Demo Login buttons below.',
      variant: 'info',
    });
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-white">
      {/* Left Brand & Editorial Photo Panel */}
      <div className="hidden lg:flex lg:col-span-5 relative overflow-hidden bg-[#101828] flex-col justify-between p-10">
        <img
          src={AUTH_WORKSPACE_IMAGE}
          alt="Serene architectural office workspace"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover opacity-50"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0B1220] via-[#101828]/80 to-[#1E1B4B]/70"
        />

        <div className="relative z-10">
          <button
            type="button"
            onClick={() => navigate('landing')}
            className="focus:outline-none"
          >
            <Logo inverted />
          </button>
        </div>

        <div className="relative z-10 space-y-8">
          <div>
            <h2 className="text-[30px] leading-[1.2] font-bold tracking-[-0.025em] text-white [text-wrap:balance]">
              Organized compliance across every document deadline.
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#CBD5E1] max-w-sm">
              Track passports, licenses, employee certifications, and leases in one structured workspace.
            </p>
          </div>

          <ul className="space-y-4 text-sm text-[#E2E8F0]">
            <li className="flex items-start gap-3">
              <CalendarClock className="h-5 w-5 text-indigo-300 shrink-0 mt-0.5" />
              <span>Automatic 90, 30, and 7-day expiry countdowns and calendar alerts.</span>
            </li>
            <li className="flex items-start gap-3">
              <ShieldCheck className="h-5 w-5 text-indigo-300 shrink-0 mt-0.5" />
              <span>Inline PDF and image attachment previews with complete edit history.</span>
            </li>
            <li className="flex items-start gap-3">
              <Users className="h-5 w-5 text-indigo-300 shrink-0 mt-0.5" />
              <span>Dedicated Individual, HR Compliance, and Admin views in one app.</span>
            </li>
          </ul>
        </div>

        <p className="relative z-10 text-xs text-[#94A3B8]">
          © {new Date().getFullYear()} ExpiryAlert · Local browser storage demo
        </p>
      </div>

      {/* Right Clean Auth Form */}
      <div className="lg:col-span-7 flex flex-col justify-center px-6 py-10 sm:px-12 lg:px-16">
        <div className="mx-auto w-full max-w-[440px]">
          <div className="flex items-center justify-between mb-8">
            <button
              type="button"
              onClick={() => navigate('landing')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#667085] hover:text-[#101828] transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to home</span>
            </button>
            <span className="lg:hidden">
              <Logo />
            </span>
          </div>

          <div>
            <h1 className="text-[26px] font-bold tracking-[-0.025em] text-[#101828]">
              {mode === 'login' && 'Sign in to ExpiryAlert'}
              {mode === 'register' && 'Create your free account'}
              {mode === 'forgot-password' && 'Reset your password'}
              {mode === 'reset-password' && 'Choose a new password'}
            </h1>
            <p className="mt-1.5 text-sm text-[#667085]">
              {mode === 'login' && 'Enter your credentials or launch one of the three role demos below.'}
              {mode === 'register' && 'Start tracking personal or organizational expiries in under a minute.'}
              {mode === 'forgot-password' && 'Enter the email associated with your account to continue.'}
              {mode === 'reset-password' && 'Set a secure password of at least 6 characters.'}
            </p>
          </div>

          {error && (
            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-3 text-sm text-[#B91C1C]">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {successMessage && (
            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#BBF7D0] bg-[#ECFDF3] px-3.5 py-3 text-sm text-[#15803D]">
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              <div className="space-y-2">
                <p>{successMessage}</p>
                {mode === 'forgot-password' && (
                  <button
                    type="button"
                    onClick={() => navigate('reset-password')}
                    className="text-xs font-semibold underline hover:text-[#166534]"
                  >
                    Continue to Reset Password form
                  </button>
                )}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-[13px] font-medium text-[#344054] mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Jordan Patel"
                    className="w-full h-11 rounded-lg border border-[#D0D5DD] bg-white px-3.5 text-sm text-[#101828] placeholder:text-[#98A2B3] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[13px] font-medium text-[#344054] mb-1.5">
                      Workspace Role
                    </label>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value as UserRole)}
                      className="w-full h-11 rounded-lg border border-[#D0D5DD] bg-white px-3 text-sm text-[#101828] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
                    >
                      <option value="individual">Individual</option>
                      <option value="hr">HR Manager</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[13px] font-medium text-[#344054] mb-1.5">
                      Organization (optional)
                    </label>
                    <input
                      type="text"
                      value={orgName}
                      onChange={(e) => setOrgName(e.target.value)}
                      placeholder="Company name"
                      className="w-full h-11 rounded-lg border border-[#D0D5DD] bg-white px-3.5 text-sm text-[#101828] placeholder:text-[#98A2B3] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
                    />
                  </div>
                </div>
              </>
            )}

            {(mode === 'login' || mode === 'register' || mode === 'forgot-password') && (
              <div>
                <label className="block text-[13px] font-medium text-[#344054] mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  autoComplete="email"
                  className="w-full h-11 rounded-lg border border-[#D0D5DD] bg-white px-3.5 text-sm text-[#101828] placeholder:text-[#98A2B3] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
                />
              </div>
            )}

            {(mode === 'login' || mode === 'register' || mode === 'reset-password') && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-[13px] font-medium text-[#344054]">
                    {mode === 'reset-password' ? 'New Password' : 'Password'}
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => navigate('forgot-password')}
                      className="text-xs font-medium text-[#4F46E5] hover:text-[#4338CA]"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full h-11 rounded-lg border border-[#D0D5DD] bg-white pl-3.5 pr-10 text-sm text-[#101828] placeholder:text-[#98A2B3] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#667085] hover:text-[#101828]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            )}

            {mode === 'reset-password' && (
              <div>
                <label className="block text-[13px] font-medium text-[#344054] mb-1.5">
                  Confirm New Password
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full h-11 rounded-lg border border-[#D0D5DD] bg-white px-3.5 text-sm text-[#101828] placeholder:text-[#98A2B3] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
                />
              </div>
            )}

            <button
              type="submit"
              className="w-full h-11 rounded-lg bg-gradient-to-r from-[#4F46E5] to-[#4338CA] text-sm font-semibold text-white shadow-sm shadow-indigo-500/20 hover:from-[#4338CA] hover:to-[#3730A3] transition-all"
            >
              {mode === 'login' && 'Sign in'}
              {mode === 'register' && 'Create Account'}
              {mode === 'forgot-password' && 'Send Reset Link'}
              {mode === 'reset-password' && 'Update Password'}
            </button>
          </form>

          {/* Visual-only SSO disclaimer (not pretending to be wired) */}
          {(mode === 'login' || mode === 'register') && (
            <>
              <div className="my-6 flex items-center gap-3">
                <div className="h-px flex-1 bg-[#EAECF0]" />
                <span className="text-[11px] font-medium text-[#98A2B3]">
                  Quick Role Demo Access
                </span>
                <div className="h-px flex-1 bg-[#EAECF0]" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => demoLogin('individual')}
                  className="flex flex-col items-center gap-1 rounded-xl border border-[#E4E7EC] bg-[#F9FAFB] px-3 py-3 text-center hover:border-[#4F46E5] hover:bg-[#EEF2FF]/60 transition-colors"
                >
                  <UserCheck className="h-4 w-4 text-[#4F46E5]" />
                  <span className="text-xs font-semibold text-[#101828]">Individual</span>
                  <span className="text-[10px] text-[#667085]">Personal vault</span>
                </button>
                <button
                  type="button"
                  onClick={() => demoLogin('hr')}
                  className="flex flex-col items-center gap-1 rounded-xl border border-[#E4E7EC] bg-[#F9FAFB] px-3 py-3 text-center hover:border-[#4F46E5] hover:bg-[#EEF2FF]/60 transition-colors"
                >
                  <Briefcase className="h-4 w-4 text-[#4F46E5]" />
                  <span className="text-xs font-semibold text-[#101828]">HR Manager</span>
                  <span className="text-[10px] text-[#667085]">Team compliance</span>
                </button>
                <button
                  type="button"
                  onClick={() => demoLogin('admin')}
                  className="flex flex-col items-center gap-1 rounded-xl border border-[#E4E7EC] bg-[#F9FAFB] px-3 py-3 text-center hover:border-[#4F46E5] hover:bg-[#EEF2FF]/60 transition-colors"
                >
                  <Shield className="h-4 w-4 text-[#4F46E5]" />
                  <span className="text-xs font-semibold text-[#101828]">Admin</span>
                  <span className="text-[10px] text-[#667085]">Platform control</span>
                </button>
              </div>

              <div className="mt-4 rounded-xl border border-dashed border-[#D0D5DD] bg-[#F9FAFB] p-3">
                <p className="text-[11px] text-[#667085] mb-2 text-center">
                  Enterprise SSO (UI preview only — not connected in local demo)
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleUnavailableSSO('Google')}
                    className="h-9 rounded-lg border border-[#E4E7EC] bg-white text-xs font-medium text-[#475467] hover:bg-[#F2F4F7] transition-colors"
                  >
                    Google SSO (Preview)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUnavailableSSO('Microsoft')}
                    className="h-9 rounded-lg border border-[#E4E7EC] bg-white text-xs font-medium text-[#475467] hover:bg-[#F2F4F7] transition-colors"
                  >
                    Microsoft SSO (Preview)
                  </button>
                </div>
              </div>
            </>
          )}

          {/* Switch between auth routes */}
          <p className="mt-6 text-center text-sm text-[#667085]">
            {mode === 'login' && (
              <>
                New to ExpiryAlert?{' '}
                <button
                  type="button"
                  onClick={() => navigate('register')}
                  className="font-semibold text-[#4F46E5] hover:text-[#4338CA]"
                >
                  Create an account
                </button>
              </>
            )}
            {mode === 'register' && (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => navigate('login')}
                  className="font-semibold text-[#4F46E5] hover:text-[#4338CA]"
                >
                  Sign in
                </button>
              </>
            )}
            {(mode === 'forgot-password' || mode === 'reset-password') && (
              <button
                type="button"
                onClick={() => navigate('login')}
                className="font-semibold text-[#4F46E5] hover:text-[#4338CA]"
              >
                Return to sign in
              </button>
            )}
          </p>
        </div>
      </div>
    </div>
  );
};
