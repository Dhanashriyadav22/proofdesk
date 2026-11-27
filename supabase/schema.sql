create table owners (
  id uuid primary key default gen_random_uuid(),
  key text unique not null,
  created_at timestamptz default now()
);
create table campaigns (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references owners(id) on delete cascade,
  slug text unique not null,
  business_name text,
  title text not null,
  intro text,
  questions jsonb default '[]',
  thank_you text,
  created_at timestamptz default now()
);
create table testimonials (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid references campaigns(id) on delete cascade,
  author text not null,
  rating int default 5,
  text text not null,
  status text default 'pending',
  created_at timestamptz default now()
);
alter table owners enable row level security;
alter table campaigns enable row level security;
alter table testimonials enable row level security;
