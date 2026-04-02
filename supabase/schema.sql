-- Create effort_level enum
create type effort_level as enum ('Easy', 'Medium', 'Hard');

-- Categories table
create table categories (
  id bigint generated always as identity primary key,
  name text not null unique,
  color text not null default '#6B7280',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- Recipes table
create table recipes (
  id bigint generated always as identity primary key,
  name text not null,
  description text,
  pdf_url text,
  drive_file_id text,
  image_url text,
  effort_level effort_level not null default 'Medium',
  rating smallint check (rating >= 1 and rating <= 5),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Junction table: recipe <-> category (many-to-many)
create table recipe_categories (
  recipe_id bigint not null references recipes (id) on delete cascade,
  category_id bigint not null references categories (id) on delete cascade,
  primary key (recipe_id, category_id)
);

-- Cook log table
create table cook_log (
  id bigint generated always as identity primary key,
  recipe_id bigint not null references recipes (id) on delete cascade,
  cooked_on date not null default current_date,
  notes text,
  created_at timestamptz not null default now()
);

-- Indexes
create index idx_recipe_categories_recipe on recipe_categories (recipe_id);
create index idx_recipe_categories_category on recipe_categories (category_id);
create index idx_recipes_effort_level on recipes (effort_level);
create index idx_cook_log_recipe_id on cook_log (recipe_id);
create index idx_cook_log_cooked_on on cook_log (cooked_on);

-- Auto-update updated_at trigger
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger recipes_updated_at
  before update on recipes
  for each row
  execute function update_updated_at();

-- Disable RLS (no auth needed)
alter table categories disable row level security;
alter table recipes disable row level security;
alter table recipe_categories disable row level security;
alter table cook_log disable row level security;
