-- ==============================================================================
-- Global Dispatch - Unified Subscription Gate, RLS & Real-Time Sync SQL
-- Run this ENTIRE script once in Supabase Dashboard -> SQL Editor -> New Query
-- ==============================================================================

-- 1. Ensure subscription columns exist on public.profiles
alter table if exists public.profiles
  add column if not exists subscription_status text default 'active',
  add column if not exists due_message text default null,
  add column if not exists subscription_expires_at timestamptz default null,
  add column if not exists monthly_fee numeric default 5000,
  add column if not exists whatsapp_number text default '2347018346110';

-- 2. Ensure public.user_authorizations exists with all needed columns
create table if not exists public.user_authorizations (
  user_id uuid references auth.users(id) on delete cascade primary key,
  email text,
  status text not null default 'active',
  approved_by_admin boolean not null default true,
  monthly_fee numeric default 5000,
  whatsapp_number text default '2347018346110',
  due_message text default null,
  subscription_expires_at timestamptz default null,
  updated_at timestamptz default timezone('utc'::text, now()) not null
);

alter table public.user_authorizations
  add column if not exists email text,
  add column if not exists status text default 'active',
  add column if not exists approved_by_admin boolean default true,
  add column if not exists monthly_fee numeric default 5000,
  add column if not exists whatsapp_number text default '2347018346110',
  add column if not exists due_message text default null,
  add column if not exists subscription_expires_at timestamptz default null,
  add column if not exists updated_at timestamptz default timezone('utc'::text, now());

-- 3. Ensure public.user_notifications exists
create table if not exists public.user_notifications (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  title text default 'Subscription Notice',
  message text not null,
  type text default 'subscription_due',
  is_read boolean not null default false,
  created_at timestamptz default timezone('utc'::text, now()) not null
);

-- 4. Enable RLS & grant read-own + Super Admin full-control policies
alter table public.profiles enable row level security;
alter table public.user_authorizations enable row level security;
alter table public.user_notifications enable row level security;

-- Profiles policies
drop policy if exists "Allow select profiles" on public.profiles;
create policy "Allow select profiles"
  on public.profiles for select to authenticated
  using (
    auth.uid() = id
    or lower(coalesce(auth.jwt() ->> 'email', '')) = 'multipayinternationalstandard@gmail.com'
  );

drop policy if exists "Allow update profiles" on public.profiles;
create policy "Allow update profiles"
  on public.profiles for update to authenticated
  using (
    auth.uid() = id
    or lower(coalesce(auth.jwt() ->> 'email', '')) = 'multipayinternationalstandard@gmail.com'
  )
  with check (
    auth.uid() = id
    or lower(coalesce(auth.jwt() ->> 'email', '')) = 'multipayinternationalstandard@gmail.com'
  );

-- user_authorizations policies (CRITICAL: lets users read their own status & lets Admin "Do it all" update all users!)
drop policy if exists "Users read own authorization and admin reads all" on public.user_authorizations;
create policy "Users read own authorization and admin reads all"
  on public.user_authorizations for select to authenticated
  using (
    auth.uid() = user_id
    or lower(coalesce(email, '')) = lower(coalesce(auth.jwt() ->> 'email', ''))
    or lower(coalesce(auth.jwt() ->> 'email', '')) = 'multipayinternationalstandard@gmail.com'
  );

drop policy if exists "Admin full access on user_authorizations" on public.user_authorizations;
create policy "Admin full access on user_authorizations"
  on public.user_authorizations for all to authenticated
  using (lower(coalesce(auth.jwt() ->> 'email', '')) = 'multipayinternationalstandard@gmail.com')
  with check (lower(coalesce(auth.jwt() ->> 'email', '')) = 'multipayinternationalstandard@gmail.com');

-- user_notifications policies
drop policy if exists "Users read own notifications and admin manages all" on public.user_notifications;
create policy "Users read own notifications and admin manages all"
  on public.user_notifications for select to authenticated
  using (
    auth.uid() = user_id
    or lower(coalesce(auth.jwt() ->> 'email', '')) = 'multipayinternationalstandard@gmail.com'
  );

drop policy if exists "Users mark own notifications read" on public.user_notifications;
create policy "Users mark own notifications read"
  on public.user_notifications for update to authenticated
  using (auth.uid() = user_id or lower(coalesce(auth.jwt() ->> 'email', '')) = 'multipayinternationalstandard@gmail.com')
  with check (auth.uid() = user_id or lower(coalesce(auth.jwt() ->> 'email', '')) = 'multipayinternationalstandard@gmail.com');

drop policy if exists "Admin inserts and deletes notifications" on public.user_notifications;
create policy "Admin inserts and deletes notifications"
  on public.user_notifications for all to authenticated
  using (lower(coalesce(auth.jwt() ->> 'email', '')) = 'multipayinternationalstandard@gmail.com')
  with check (lower(coalesce(auth.jwt() ->> 'email', '')) = 'multipayinternationalstandard@gmail.com');

-- 5. Hard-block shipment INSERTs at the database level for unapproved / due / expired users
CREATE OR REPLACE FUNCTION public.fn_block_due_user_shipment_insert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_uid text;
  v_is_approved boolean;
  v_sub_status text;
  v_due_msg text;
  v_auth_status text;
  v_auth_approved boolean;
  v_expires_at timestamptz;
  v_prof_expires_at timestamptz;
BEGIN
  v_uid := COALESCE(NULLIF(NEW.user_id::text, ''), auth.uid()::text);

  IF v_uid IS NOT NULL AND v_uid <> '' THEN
    SELECT p.is_approved, lower(coalesce(p.subscription_status, '')), p.due_message, p.subscription_expires_at
    INTO v_is_approved, v_sub_status, v_due_msg, v_prof_expires_at
    FROM public.profiles p
    WHERE p.id::text = v_uid
    LIMIT 1;

    SELECT lower(coalesce(ua.status, '')), ua.approved_by_admin, ua.subscription_expires_at, COALESCE(NULLIF(ua.due_message, ''), v_due_msg)
    INTO v_auth_status, v_auth_approved, v_expires_at, v_due_msg
    FROM public.user_authorizations ua
    WHERE ua.user_id::text = v_uid
    LIMIT 1;

    v_expires_at := COALESCE(v_expires_at, v_prof_expires_at);

    IF v_auth_status IN ('expired', 'suspended', 'due', 'overdue', 'unpaid', 'pending_payment', 'payment_required', 'locked', 'inactive', 'revoked')
       OR v_sub_status IN ('expired', 'suspended', 'due', 'overdue', 'unpaid', 'pending_payment', 'payment_required', 'locked', 'inactive', 'revoked')
       OR COALESCE(v_auth_approved, true) = false
       OR (v_expires_at IS NOT NULL AND v_expires_at <= NOW()) THEN
      RAISE EXCEPTION '%', COALESCE(
        NULLIF(v_due_msg, ''),
        'SUBSCRIPTION DUE: Your monthly Global Dispatch subscription (₦5,000) is now DUE for renewal. Please send your ₦5,000 payment receipt via WhatsApp (+2347018346110) to unlock shipment creation.'
      ) USING ERRCODE = 'P0001';
    END IF;

    IF v_is_approved IS NOT NULL AND v_is_approved = false THEN
      RAISE EXCEPTION 'ACCOUNT PENDING APPROVAL: Your account signup has not been approved yet. Please wait for administrator approval.'
        USING ERRCODE = 'P0001';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_block_due_user_shipment_insert ON public.shipments;
CREATE TRIGGER trg_block_due_user_shipment_insert
BEFORE INSERT ON public.shipments
FOR EACH ROW
EXECUTE FUNCTION public.fn_block_due_user_shipment_insert();

-- 6. Enable Realtime on profiles, user_authorizations, and user_notifications
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'profiles'
  ) then
    alter publication supabase_realtime add table public.profiles;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'user_authorizations'
  ) then
    alter publication supabase_realtime add table public.user_authorizations;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'user_notifications'
  ) then
    alter publication supabase_realtime add table public.user_notifications;
  end if;
end $$;
