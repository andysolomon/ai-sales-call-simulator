-- Initial schema scaffold for AI Sales Call Simulator

create table if not exists workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists workspace_members (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  user_id uuid not null,
  role text not null check (role in ('owner','manager','rep')),
  created_at timestamptz not null default now()
);

create table if not exists scenarios (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  name text not null,
  difficulty text not null check (difficulty in ('easy','medium','hard')),
  objection_pack jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists sessions (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  scenario_id uuid not null references scenarios(id) on delete cascade,
  rep_user_id uuid not null,
  created_at timestamptz not null default now()
);

create table if not exists session_turns (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references sessions(id) on delete cascade,
  speaker text not null check (speaker in ('rep','buyer')),
  message text not null,
  created_at timestamptz not null default now()
);

create table if not exists session_scores (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references sessions(id) on delete cascade,
  objection_score int not null,
  outcome_score int not null,
  final_score int not null,
  coach_notes text not null default '',
  confidence numeric not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists subscriptions (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  status text not null default 'inactive',
  plan text not null default 'free',
  seats int not null default 1,
  created_at timestamptz not null default now()
);

alter table workspaces enable row level security;
alter table workspace_members enable row level security;
alter table scenarios enable row level security;
alter table sessions enable row level security;
alter table session_turns enable row level security;
alter table session_scores enable row level security;
alter table subscriptions enable row level security;
