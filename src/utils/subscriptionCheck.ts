import { supabase } from '../lib/supabase';
import { UserAuthorization, UserNotification, UserProfile } from '../types';

export const DUE_STATUS_VALUES = new Set([
  'expired',
  'suspended',
  'due',
  'overdue',
  'unpaid',
  'pending_payment',
  'payment_required',
  'locked',
  'inactive',
  'revoked',
]);

export const DEFAULT_WHATSAPP_NUMBER = '2347018346110';

export const DEFAULT_DUE_MESSAGE =
  'Your monthly Global Dispatch subscription (₦5,000) is DUE for renewal. Send your ₦5,000 payment receipt via WhatsApp (+2347018346110) to unlock your account.';

export interface SubscriptionEvaluation {
  isSubscriptionDue: boolean;
  isPendingSignupApproval: boolean;
  dueMessage: string;
  customNoticeMessage: string;
  effectiveStatus: string;
  expiresAt: string | null;
  whatsappNumber: string | null;
  monthlyFee: number;
}

export function evaluateSubscriptionState(
  profile: UserProfile | null,
  authRow: UserAuthorization | null,
  notifications: UserNotification[] = []
): SubscriptionEvaluation {
  const now = new Date();

  const profileSubStatus = (profile?.subscription_status || '').toString().trim().toLowerCase();
  const profileStatus = (profile?.status || '').toString().trim().toLowerCase();
  const profilePayStatus = (profile?.payment_status || '').toString().trim().toLowerCase();

  const authStatus = (authRow?.status || '').toString().trim().toLowerCase();
  const authSubStatus = (authRow?.subscription_status || '').toString().trim().toLowerCase();
  const authPayStatus = (authRow?.payment_status || '').toString().trim().toLowerCase();

  const expiresAt =
    authRow?.subscription_expires_at ||
    profile?.subscription_expires_at ||
    null;

  const isExpiredByDate = Boolean(
    expiresAt && !isNaN(new Date(expiresAt).getTime()) && new Date(expiresAt) <= now
  );

  const dueNotification = notifications.find((n) => {
    if (n.is_read === true) return false;
    const t = (n.type || '').toLowerCase();
    const msg = (n.message || '').toLowerCase();
    return (
      t.includes('due') ||
      t.includes('expir') ||
      t.includes('billing') ||
      t.includes('payment') ||
      msg.includes('subscription') ||
      msg.includes('due for renewal') ||
      msg.includes('5,000') ||
      msg.includes('5000')
    );
  });

  const customNoticeMessage =
    profile?.due_message?.trim() ||
    authRow?.due_message?.trim() ||
    dueNotification?.message?.trim() ||
    notifications[0]?.message?.trim() ||
    '';

  const hasDueStatus =
    DUE_STATUS_VALUES.has(profileSubStatus) ||
    DUE_STATUS_VALUES.has(profileStatus) ||
    DUE_STATUS_VALUES.has(profilePayStatus) ||
    DUE_STATUS_VALUES.has(authStatus) ||
    DUE_STATUS_VALUES.has(authSubStatus) ||
    DUE_STATUS_VALUES.has(authPayStatus) ||
    profile?.is_due === true ||
    authRow?.is_due === true ||
    authRow?.approved_by_admin === false ||
    isExpiredByDate;

  // Also treat as due if a due_message is actively set while the account is not explicitly marked 'active'
  const isNotActiveWithDueMessage = Boolean(
    profile?.due_message?.trim() &&
      profileSubStatus !== 'active' &&
      authStatus !== 'active'
  );

  const isSubscriptionDue = Boolean(hasDueStatus || isNotActiveWithDueMessage);

  // Pending signup approval only applies if user is NOT approved and NOT already flagged with a subscription-due state
  const isPendingSignupApproval = Boolean(
    profile && !profile.is_approved && !isSubscriptionDue
  );

  const effectiveStatus =
    authRow?.status ||
    profile?.subscription_status ||
    authRow?.subscription_status ||
    profile?.payment_status ||
    (isExpiredByDate ? 'expired' : isSubscriptionDue ? 'due' : 'active');

  const rawWhatsapp = (authRow?.whatsapp_number || profile?.whatsapp_number || '').trim();
  const normalizedWhatsapp =
    rawWhatsapp.replace(/[^0-9]/g, '') === '2347018204527'
      ? DEFAULT_WHATSAPP_NUMBER
      : rawWhatsapp || DEFAULT_WHATSAPP_NUMBER;

  return {
    isSubscriptionDue,
    isPendingSignupApproval,
    dueMessage: customNoticeMessage || DEFAULT_DUE_MESSAGE,
    customNoticeMessage,
    effectiveStatus,
    expiresAt,
    whatsappNumber: normalizedWhatsapp,
    monthlyFee: Number(authRow?.monthly_fee || profile?.monthly_fee || 5000),
  };
}

export async function fetchLiveSubscriptionBundle(
  uid: string,
  userEmail?: string | null
): Promise<{
  profile: UserProfile | null;
  authRow: UserAuthorization | null;
  notifications: UserNotification[];
  evaluation: SubscriptionEvaluation;
}> {
  let fetchedProfile: UserProfile | null = null;
  let fetchedAuthRow: UserAuthorization | null = null;
  let fetchedNotifications: UserNotification[] = [];

  try {
    const { data: profData, error: profErr } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', uid)
      .maybeSingle();

    if (!profErr && profData) {
      fetchedProfile = profData as UserProfile;
    }
  } catch (err) {
    console.warn('Live profile check warning:', err);
  }

  // Query user_authorizations using select('*') so missing optional columns never trigger a 400
  try {
    const { data: uaByUserId, error: uaErr } = await supabase
      .from('user_authorizations')
      .select('*')
      .eq('user_id', uid)
      .maybeSingle();

    if (!uaErr && uaByUserId) {
      fetchedAuthRow = uaByUserId as UserAuthorization;
    } else if (userEmail) {
      const { data: uaByEmail } = await supabase
        .from('user_authorizations')
        .select('*')
        .eq('email', userEmail)
        .maybeSingle();
      if (uaByEmail) {
        fetchedAuthRow = uaByEmail as UserAuthorization;
      }
    }
  } catch (err) {
    console.warn('Live user_authorizations check skipped:', err);
  }

  // Query user_notifications using select('*')
  try {
    const { data: notifData, error: notifErr } = await supabase
      .from('user_notifications')
      .select('*')
      .eq('user_id', uid)
      .order('created_at', { ascending: false })
      .limit(10);

    if (!notifErr && Array.isArray(notifData)) {
      fetchedNotifications = notifData.filter((n: any) => n.is_read !== true) as UserNotification[];
    }
  } catch (err) {
    console.warn('Live user_notifications check skipped:', err);
  }

  const evaluation = evaluateSubscriptionState(
    fetchedProfile,
    fetchedAuthRow,
    fetchedNotifications
  );

  return {
    profile: fetchedProfile,
    authRow: fetchedAuthRow,
    notifications: fetchedNotifications,
    evaluation,
  };
}
