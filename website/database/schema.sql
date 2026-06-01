create extension if not exists pgcrypto;

create table if not exists leads (
    id uuid primary key default gen_random_uuid(),
    created_at timestamptz not null default now(),
    name text not null,
    company text not null,
    email text not null,
    service text,
    message text,
    source_page text,
    status text not null default 'new'
);

create index if not exists idx_leads_created_at on leads (created_at desc);
create index if not exists idx_leads_email on leads (email);

create table if not exists subscription_interest (
    id uuid primary key default gen_random_uuid(),
    created_at timestamptz not null default now(),
    email text not null,
    company text,
    plan text not null,
    role text,
    use_case text,
    status text not null default 'interested'
);

create index if not exists idx_subscription_interest_created_at on subscription_interest (created_at desc);
create index if not exists idx_subscription_interest_email on subscription_interest (email);

create table if not exists demo_runs (
    id uuid primary key default gen_random_uuid(),
    created_at timestamptz not null default now(),
    session_id text,
    file_name text,
    file_size_bytes bigint,
    row_count integer,
    positive_rate double precision,
    auc double precision,
    ks double precision,
    gini double precision,
    brier_uncal double precision,
    brier_cal double precision,
    ece_uncal double precision,
    ece_cal double precision,
    status text not null default 'completed',
    warnings jsonb not null default '[]'::jsonb,
    error_code text
);

create index if not exists idx_demo_runs_created_at on demo_runs (created_at desc);
create index if not exists idx_demo_runs_status on demo_runs (status);

create table if not exists report_downloads (
    id uuid primary key default gen_random_uuid(),
    created_at timestamptz not null default now(),
    report_name text not null,
    email text,
    company text,
    source_page text
);

create index if not exists idx_report_downloads_created_at on report_downloads (created_at desc);

create table if not exists audit_events (
    id uuid primary key default gen_random_uuid(),
    created_at timestamptz not null default now(),
    event_type text not null,
    status text not null,
    request_id text,
    ip_hash text,
    user_agent text,
    metadata jsonb not null default '{}'::jsonb
);

create index if not exists idx_audit_events_created_at on audit_events (created_at desc);
create index if not exists idx_audit_events_type_status on audit_events (event_type, status);
