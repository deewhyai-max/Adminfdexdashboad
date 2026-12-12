/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  RefreshCw,
  LogOut,
  MessageCircle,
  Mail,
  CreditCard,
  CalendarClock,
  ShieldAlert,
  ExternalLink
} from 'lucide-react';

interface SubscriptionDueProps {
  email: string;
  userId?: string;
  dueMessage: string;
  status?: string | null;
  expiresAt?: string | null;
  whatsappNumber?: string | null;
  monthlyFee?: number;
  onRefresh: () => Promise<void>;
  onLogout: () => Promise<void>;
}

const DEFAULT_WHATSAPP_NUMBER = '2347018346110';

export default function SubscriptionDue({
  email,
  userId,
  dueMessage,
  status,
  expiresAt,
  whatsappNumber,
  monthlyFee = 5000,
  onRefresh,
  onLogout,
}: SubscriptionDueProps) {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);

  const formattedFee = `₦${Number(monthlyFee || 5000).toLocaleString('en-NG')}`;
  const cleanPhone = (whatsappNumber || DEFAULT_WHATSAPP_NUMBER).replace(/[^0-9]/g, '') || DEFAULT_WHATSAPP_NUMBER;
  const prefilledText = encodeURIComponent(
    `Hello Admin, I have paid my ${formattedFee} monthly platform subscription fee.\n\nAccount Email: ${email}${userId ? `\nUser ID: ${userId}` : ''}\n\nPlease find my payment receipt attached for account activation.`
  );
  const whatsappUrl = `https://wa.me/${cleanPhone}?text=${prefilledText}`;

  const normalizedStatus = (status || 'expired').toUpperCase();
  const isSuspended = status === 'suspended';

  const formattedExpiry = expiresAt
    ? (() => {
        const d = new Date(expiresAt);
        return isNaN(d.getTime())
          ? null
          : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      })()
    : null;

  const handleRefreshClick = async () => {
    setIsRefreshing(true);
    setStatusFeedback(null);
    try {
      await onRefresh();
      setStatusFeedback(
        'Status checked: Your subscription is still pending payment confirmation. Once the administrator confirms your receipt, your dashboard will unlock automatically.'
      );
    } catch {
      setStatusFeedback('Unable to verify subscription status right now. Please check your connection and try again.');
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 sm:p-12 relative overflow-hidden text-[16px]">
      {/* Background Ambience */}
      <div className="absolute top-0 left-0 w-full h-full opacity-15 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-red-600 rounded-full blur-[140px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-fedex-purple rounded-full blur-[140px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.25 }}
        className="w-full max-w-lg relative z-10"
      >
        <div className="bg-slate-900/95 backdrop-blur-xl border border-slate-800 rounded-[2rem] p-8 md:p-10 shadow-2xl">
          {/* Status Header */}
          <div className="flex flex-col items-center text-center mb-7">
            <div className="w-16 h-16 bg-red-500/10 border border-red-500/30 rounded-2xl flex items-center justify-center mb-5 shadow-[0_0_30px_rgba(239,68,68,0.2)]">
              <AlertTriangle className="text-red-400 w-8 h-8" />
            </div>

            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-500/10 border border-red-500/25 text-red-400 text-xs font-bold uppercase tracking-wider mb-3.5">
              <span className="w-2 h-2 rounded-full bg-red-400 animate-ping" />
              {isSuspended ? 'Account Suspended' : 'Monthly Subscription Due'}
            </div>

            <h1 className="text-white text-2xl md:text-3xl font-black tracking-tight leading-tight">
              Subscription Renewal Required
            </h1>
          </div>

          {/* Exact Due Message Banner */}
          <div className="mb-6 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-left">
            <div className="flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-[11px] font-black uppercase tracking-wider text-amber-300">
                  Administrator Notice
                </p>
                <p className="text-sm text-amber-100 leading-relaxed font-medium whitespace-pre-line">
                  {dueMessage}
                </p>
              </div>
            </div>
          </div>

          {/* Account & Billing Summary Card */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-5 mb-6 space-y-3.5">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400 font-medium flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-slate-500" />
                Account Email:
              </span>
              <span className="text-white font-bold truncate max-w-[220px]">{email}</span>
            </div>

            <div className="flex justify-between items-center text-xs border-t border-slate-800/80 pt-3">
              <span className="text-slate-400 font-medium flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-emerald-400" />
                Monthly Platform Fee:
              </span>
              <span className="text-white font-black text-sm">
                {formattedFee} <span className="text-slate-400 font-medium text-xs">/ month</span>
              </span>
            </div>

            <div className="flex justify-between items-center text-xs border-t border-slate-800/80 pt-3">
              <span className="text-slate-400 font-medium flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-red-400" />
                Subscription Status:
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-red-500/15 border border-red-500/30 text-red-400 font-black text-[11px] tracking-wider">
                {normalizedStatus}
              </span>
            </div>

            {formattedExpiry && (
              <div className="flex justify-between items-center text-xs border-t border-slate-800/80 pt-3">
                <span className="text-slate-400 font-medium flex items-center gap-1.5">
                  <CalendarClock className="w-3.5 h-3.5 text-slate-500" />
                  Expired On:
                </span>
                <span className="text-slate-300 font-semibold">{formattedExpiry}</span>
              </div>
            )}
          </div>

          {/* Feedback Message */}
          {statusFeedback && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-3.5 rounded-xl bg-slate-800/80 border border-slate-700 text-xs text-slate-300 text-center font-medium leading-relaxed"
            >
              {statusFeedback}
            </motion.div>
          )}

          {/* Action Buttons */}
          <div className="space-y-3">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-black py-3.5 px-4 rounded-xl transition-all shadow-lg shadow-emerald-600/25 text-sm flex items-center justify-center gap-2.5 cursor-pointer active:scale-[0.99]"
            >
              <MessageCircle className="w-5 h-5" />
              <span>Pay {formattedFee} & Send Receipt on WhatsApp</span>
              <ExternalLink className="w-4 h-4 opacity-80" />
            </a>

            <button
              onClick={handleRefreshClick}
              disabled={isRefreshing}
              className="w-full bg-fedex-purple hover:bg-purple-700 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-fedex-purple/20 text-sm flex items-center justify-center gap-2.5 disabled:opacity-50 cursor-pointer active:scale-[0.99]"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>{isRefreshing ? 'Checking Payment Status...' : 'Check Renewal Status'}</span>
            </button>

            <button
              onClick={onLogout}
              className="w-full bg-slate-800/80 hover:bg-slate-800 text-slate-300 hover:text-white font-bold py-3.5 rounded-xl transition-all border border-slate-700 text-sm flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
            >
              <LogOut className="w-4 h-4 text-slate-400" />
              <span>Sign Out</span>
            </button>
          </div>

          {/* WhatsApp Verification Info */}
          <div className="mt-7 text-center border-t border-slate-800/60 pt-5">
            <p className="text-slate-400 text-xs leading-relaxed">
              Send your <strong>{formattedFee}</strong> payment receipt to WhatsApp{' '}
              <strong className="text-emerald-400">+{cleanPhone}</strong>. Once confirmed by the administrator, click{' '}
              <strong>Check Renewal Status</strong> to resume creating shipments.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
