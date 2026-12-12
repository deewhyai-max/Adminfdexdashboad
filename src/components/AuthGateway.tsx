/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Lock,
  ShieldCheck,
  Activity,
  AlertCircle,
  Mail,
  LogIn,
  UserPlus,
  User as UserIcon,
  Phone,
  Building2,
  CheckCircle2,
  Clock
} from 'lucide-react';
import { supabase } from '../lib/supabase';

export type AuthMode = 'signin' | 'signup';

interface AuthGatewayProps {
  onLogin: (user: any) => void;
  embedded?: boolean;
  mode?: AuthMode;
  onModeChange?: (mode: AuthMode) => void;
}

export default function AuthGateway({
  onLogin,
  embedded = false,
  mode,
  onModeChange,
}: AuthGatewayProps) {
  const [internalMode, setInternalMode] = useState<AuthMode>(mode || 'signin');
  const activeMode = mode ?? internalMode;

  const setActiveMode = (next: AuthMode) => {
    setError(null);
    setSignupCompleteEmail(null);
    if (onModeChange) {
      onModeChange(next);
    } else {
      setInternalMode(next);
    }
  };

  useEffect(() => {
    if (mode) {
      setInternalMode(mode);
      setError(null);
    }
  }, [mode]);

  // Sign In + Shared State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Sign Up Additional Fields
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [signupCompleteEmail, setSignupCompleteEmail] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const ensurePendingProfile = async (
    uid: string,
    cleanEmail: string,
    cleanName: string,
    cleanPhone: string,
    cleanCompany: string
  ) => {
    const derivedUsername =
      cleanEmail.split('@')[0]?.toLowerCase().replace(/[^a-z0-9._-]/g, '') || 'dispatcher';

    // Always force is_approved: false so admin approval is strictly required
    const fullPayload: Record<string, any> = {
      id: uid,
      email: cleanEmail,
      name: cleanName,
      username: derivedUsername,
      phone: cleanPhone,
      company: cleanCompany || null,
      is_approved: false,
      subscription_status: 'pending',
    };

    const { error: upsertErr } = await supabase
      .from('profiles')
      .upsert(fullPayload, { onConflict: 'id' });

    if (upsertErr) {
      await supabase.from('profiles').upsert(
        {
          id: uid,
          email: cleanEmail,
          name: cleanName,
          username: derivedUsername,
          phone: cleanPhone,
          is_approved: false,
        },
        { onConflict: 'id' }
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSignupCompleteEmail(null);

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setError('Please enter your email address.');
      setIsLoading(false);
      return;
    }

    if (!password) {
      setError('Please enter your password.');
      setIsLoading(false);
      return;
    }

    if (activeMode === 'signup') {
      const cleanName = fullName.trim();
      const cleanPhone = phone.trim();
      const cleanCompany = company.trim();

      if (!cleanName) {
        setError('Please enter your full name.');
        setIsLoading(false);
        return;
      }

      if (!cleanPhone) {
        setError('Please enter your contact phone number.');
        setIsLoading(false);
        return;
      }

      if (password.length < 6) {
        setError('Password must be at least 6 characters long.');
        setIsLoading(false);
        return;
      }

      try {
        const derivedUsername =
          cleanEmail.split('@')[0]?.toLowerCase().replace(/[^a-z0-9._-]/g, '') || 'dispatcher';

        const { data, error: signupError } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: {
              name: cleanName,
              full_name: cleanName,
              phone: cleanPhone,
              company: cleanCompany || null,
              username: derivedUsername,
            },
          },
        });

        if (signupError) {
          if (signupError.message?.toLowerCase().includes('already registered')) {
            throw new Error('An account with this email already exists. Please switch to Sign In.');
          }
          throw signupError;
        }

        if (data.user && data.session) {
          await ensurePendingProfile(data.user.id, cleanEmail, cleanName, cleanPhone, cleanCompany);
          onLogin(data.user);
        } else if (data.user) {
          setSignupCompleteEmail(cleanEmail);
          setPassword('');
        }
      } catch (err: any) {
        setError(err.message || 'Unable to register your account. Please verify your details and try again.');
      } finally {
        setIsLoading(false);
      }
      return;
    }

    // Sign In Mode
    try {
      const { data, error: loginError } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (loginError) {
        if (loginError.message?.toLowerCase().includes('invalid login credentials')) {
          throw new Error('Invalid email or password. Please check your credentials and try again.');
        }
        if (loginError.message?.toLowerCase().includes('email not confirmed')) {
          throw new Error('Please confirm your email address before signing in.');
        }
        throw loginError;
      }

      if (data.user) {
        onLogin(data.user);
      }
    } catch (err: any) {
      setError(err.message || 'Unable to sign in. Please verify your email address and password.');
    } finally {
      setIsLoading(false);
    }
  };

  const cardContent = (
    <div className="bg-[#141024]/95 border border-white/12 rounded-2xl p-6 sm:p-8 shadow-2xl w-full">
      {/* Header */}
      <div className="mb-6">
        <p className="text-xs font-medium text-fedex-orange mb-1.5">
          {activeMode === 'signup' ? 'New Dispatcher Onboarding' : 'Operator Authentication'}
        </p>
        <h3 className="font-display text-white text-2xl font-bold tracking-tight leading-tight">
          {activeMode === 'signup' ? 'Create Dispatcher Account' : 'Sign In to Portal'}
        </h3>
        <p className="text-slate-300 text-sm mt-1.5 leading-relaxed">
          {activeMode === 'signup'
            ? 'New registrations enter Pending Approval until activated by your administrator.'
            : 'Use your approved credentials to open your shipment workspace.'}
        </p>
      </div>

      {/* Mode Switcher Tabs */}
      <div
        role="tablist"
        aria-label="Account access mode"
        className="grid grid-cols-2 gap-1.5 p-1 bg-[#0B0816] border border-white/10 rounded-xl mb-6"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeMode === 'signin'}
          onClick={() => setActiveMode('signin')}
          className={`min-h-[44px] px-3 rounded-lg text-xs font-semibold transition-all duration-150 cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fedex-orange ${
            activeMode === 'signin'
              ? 'bg-fedex-purple text-white shadow-sm'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Sign In</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeMode === 'signup'}
          onClick={() => setActiveMode('signup')}
          className={`min-h-[44px] px-3 rounded-lg text-xs font-semibold transition-all duration-150 cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fedex-orange ${
            activeMode === 'signup'
              ? 'bg-fedex-orange text-white shadow-sm'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Sign Up</span>
        </button>
      </div>

      {signupCompleteEmail ? (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#0B0816] border border-white/12 rounded-xl p-6 text-center space-y-4"
        >
          <div className="w-12 h-12 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6 text-emerald-400" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <h4 className="font-display text-white font-bold text-lg">
              Account Registered
            </h4>
            <p className="text-slate-300 text-sm leading-relaxed">
              We sent a verification link to{' '}
              <span className="text-white font-semibold break-all">{signupCompleteEmail}</span>.
              Confirm your email, then sign in. Your account remains in{' '}
              <span className="text-amber-300 font-semibold">Pending Approval</span>{' '}
              until authorized by the administrator.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveMode('signin')}
            className="w-full min-h-[44px] bg-fedex-purple hover:bg-purple-800 text-white font-semibold py-3 px-4 rounded-xl text-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fedex-orange"
          >
            Proceed to Sign In
          </button>
        </motion.div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {activeMode === 'signup' && (
            <>
              <div className="space-y-1.5">
                <label
                  htmlFor="auth-fullname"
                  className="text-xs font-semibold text-slate-200 flex items-center gap-2"
                >
                  <UserIcon className="w-3.5 h-3.5 text-fedex-orange" aria-hidden="true" />
                  <span>Full Name</span>
                </label>
                <input
                  id="auth-fullname"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  required
                  autoComplete="name"
                  className="w-full min-h-[44px] bg-[#0B0816] border border-white/15 text-white px-4 py-2.5 rounded-xl focus:outline-none focus:border-fedex-orange focus:ring-2 focus:ring-fedex-orange/25 transition-colors text-base placeholder:text-slate-500 hover:border-white/25"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label
                    htmlFor="auth-phone"
                    className="text-xs font-semibold text-slate-200 flex items-center gap-2"
                  >
                    <Phone className="w-3.5 h-3.5 text-fedex-orange" aria-hidden="true" />
                    <span>Phone Number</span>
                  </label>
                  <input
                    id="auth-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+234 701 000 0000"
                    required
                    autoComplete="tel"
                    className="w-full min-h-[44px] bg-[#0B0816] border border-white/15 text-white px-4 py-2.5 rounded-xl focus:outline-none focus:border-fedex-orange focus:ring-2 focus:ring-fedex-orange/25 transition-colors text-base placeholder:text-slate-500 hover:border-white/25"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="auth-company"
                    className="text-xs font-semibold text-slate-200 flex items-center gap-2"
                  >
                    <Building2 className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                    <span>Company (Optional)</span>
                  </label>
                  <input
                    id="auth-company"
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Dispatch agency"
                    autoComplete="organization"
                    className="w-full min-h-[44px] bg-[#0B0816] border border-white/15 text-white px-4 py-2.5 rounded-xl focus:outline-none focus:border-fedex-orange focus:ring-2 focus:ring-fedex-orange/25 transition-colors text-base placeholder:text-slate-500 hover:border-white/25"
                  />
                </div>
              </div>
            </>
          )}

          {/* Email Field */}
          <div className="space-y-1.5">
            <label
              htmlFor="auth-email"
              className="text-xs font-semibold text-slate-200 flex items-center gap-2"
            >
              <Mail
                className={`w-3.5 h-3.5 ${
                  activeMode === 'signup' ? 'text-fedex-orange' : 'text-purple-300'
                }`}
                aria-hidden="true"
              />
              <span>Email Address</span>
            </label>
            <input
              id="auth-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              required
              autoComplete="email"
              className="w-full min-h-[44px] bg-[#0B0816] border border-white/15 text-white px-4 py-2.5 rounded-xl focus:outline-none focus:border-fedex-purple focus:ring-2 focus:ring-fedex-purple/35 transition-colors text-base placeholder:text-slate-500 hover:border-white/25"
            />
          </div>

          {/* Password Field */}
          <div className="space-y-1.5">
            <label
              htmlFor="auth-password"
              className="text-xs font-semibold text-slate-200 flex items-center gap-2"
            >
              <Lock
                className={`w-3.5 h-3.5 ${
                  activeMode === 'signup' ? 'text-fedex-orange' : 'text-purple-300'
                }`}
                aria-hidden="true"
              />
              <span>Password</span>
            </label>
            <input
              id="auth-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={activeMode === 'signup' ? 'Create password (min. 6 chars)' : 'Enter your password'}
              required
              minLength={activeMode === 'signup' ? 6 : undefined}
              autoComplete={activeMode === 'signup' ? 'new-password' : 'current-password'}
              className="w-full min-h-[44px] bg-[#0B0816] border border-white/15 text-white px-4 py-2.5 rounded-xl focus:outline-none focus:border-fedex-purple focus:ring-2 focus:ring-fedex-purple/35 transition-colors text-base placeholder:text-slate-500 hover:border-white/25"
            />
          </div>

          {activeMode === 'signup' && (
            <div className="bg-amber-500/10 border border-amber-500/25 rounded-xl p-3 flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-xs text-amber-100/90 leading-relaxed">
                New accounts require administrator approval and ₦5,000/month plan activation before shipment creation is unlocked.
              </p>
            </div>
          )}

          {/* Error Message */}
          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                role="alert"
                className="bg-red-500/12 border border-red-500/35 p-3.5 rounded-xl flex items-start gap-2.5 text-red-300"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" aria-hidden="true" />
                <span className="text-xs font-medium leading-relaxed">{error}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className={`w-full min-h-[46px] text-white font-semibold py-3 px-6 rounded-xl transition-all duration-150 active:scale-[0.99] shadow-lg text-sm flex items-center justify-center gap-2.5 disabled:opacity-50 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
              activeMode === 'signup'
                ? 'bg-fedex-orange hover:bg-[#e55a00] shadow-fedex-orange/25'
                : 'bg-fedex-purple hover:bg-purple-800 shadow-fedex-purple/30'
            }`}
          >
            {isLoading ? (
              <>
                <Activity className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>{activeMode === 'signup' ? 'Creating Account...' : 'Signing In...'}</span>
              </>
            ) : activeMode === 'signup' ? (
              <>
                <span>Create Dispatcher Account</span>
                <UserPlus className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
              </>
            ) : (
              <>
                <span>Sign In to Portal</span>
                <LogIn className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
              </>
            )}
          </button>
        </form>
      )}

      {/* Footer Note */}
      <div className="mt-6 pt-5 border-t border-white/10 text-center space-y-2">
        <p className="text-slate-300 text-xs font-medium">
          {activeMode === 'signin' ? (
            <>
              Need a dispatcher account?{' '}
              <button
                type="button"
                onClick={() => setActiveMode('signup')}
                className="text-fedex-orange hover:underline font-semibold cursor-pointer focus-visible:outline-none focus-visible:underline"
              >
                Sign Up here
              </button>
            </>
          ) : (
            <>
              Already approved?{' '}
              <button
                type="button"
                onClick={() => setActiveMode('signin')}
                className="text-purple-300 hover:underline font-semibold cursor-pointer focus-visible:outline-none focus-visible:underline"
              >
                Sign In instead
              </button>
            </>
          )}
        </p>
        <p className="text-slate-400 text-[11px] flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
          <span>Protected by Global Dispatch Authentication</span>
        </p>
      </div>
    </div>
  );

  if (embedded) {
    return cardContent;
  }

  return (
    <div className="min-h-screen bg-[#0E091A] flex items-center justify-center p-5 sm:p-12 relative overflow-hidden">
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.2 }}
        className="w-full max-w-md relative z-10"
      >
        {cardContent}
      </motion.div>
    </div>
  );
}
