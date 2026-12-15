create type public.manual_deposit_status as enum (
  'pending_review',
  'credited',
  'rejected'
);

create type public.money_audit_action as enum (
  'deposit_requested',
  'deposit_credited',
  'deposit_rejected'
);

create table public.manual_deposit_requests (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references auth.users (id) on delete restrict,
  request_reference text not null unique
    default ('MWD-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12))),
  idempotency_key uuid not null,
  amount_minor bigint not null check (amount_minor > 0),
  currency text not null default 'NGN' check (currency = 'NGN'),
  status public.manual_deposit_status not null default 'pending_review',
  bank_transfer_reference text,
  created_at timestamptz not null default now(),
  reviewed_by uuid references auth.users (id) on delete restrict,
  reviewed_at timestamptz,
  unique (player_id, idempotency_key),
  check (
    (status = 'pending_review' and reviewed_by is null and reviewed_at is null)
    or (
      status in ('credited', 'rejected')
      and reviewed_by is not null
      and reviewed_at is not null
    )
  )
);

create index manual_deposit_requests_player_created_idx
  on public.manual_deposit_requests (player_id, created_at desc);
create index manual_deposit_requests_review_queue_idx
  on public.manual_deposit_requests (created_at)
  where status = 'pending_review';

create table public.money_ledger_entries (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references auth.users (id) on delete restrict,
  deposit_request_id uuid not null unique
    references public.manual_deposit_requests (id) on delete restrict,
  amount_minor bigint not null check (amount_minor > 0),
  currency text not null default 'NGN' check (currency = 'NGN'),
  created_at timestamptz not null default now()
);

create index money_ledger_entries_player_created_idx
  on public.money_ledger_entries (player_id, created_at desc);

create table public.money_payment_audit (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null
    references public.manual_deposit_requests (id) on delete restrict,
  actor_id uuid references auth.users (id) on delete restrict,
  action public.money_audit_action not null,
  details jsonb not null default '{}'::jsonb
    check (jsonb_typeof(details) = 'object'),
  created_at timestamptz not null default now()
);

create index money_payment_audit_request_created_idx
  on public.money_payment_audit (request_id, created_at);

create function public.reject_money_record_mutation()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'Financial ledger and audit records are append-only';
end;
$$;

create trigger money_ledger_entries_append_only
  before update or delete on public.money_ledger_entries
  for each row execute function public.reject_money_record_mutation();

create trigger money_payment_audit_append_only
  before update or delete on public.money_payment_audit
  for each row execute function public.reject_money_record_mutation();

alter table public.manual_deposit_requests enable row level security;
alter table public.money_ledger_entries enable row level security;
alter table public.money_payment_audit enable row level security;

revoke all on table
  public.manual_deposit_requests,
  public.money_ledger_entries,
  public.money_payment_audit
from anon, authenticated;

comment on table public.manual_deposit_requests is
  'Dormant NGN manual-deposit schema. No client policies or payment endpoints are enabled.';
comment on table public.money_ledger_entries is
  'Append-only credits; only a future trusted, transactional review service may insert.';
comment on table public.money_payment_audit is
  'Append-only audit events for a future manually reconciled payment flow.';
