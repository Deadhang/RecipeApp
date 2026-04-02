-- Migration: Single category -> Multiple categories per recipe
-- Run this in the Supabase SQL Editor

-- 1. Create the junction table
create table recipe_categories (
  recipe_id bigint not null references recipes (id) on delete cascade,
  category_id bigint not null references categories (id) on delete cascade,
  primary key (recipe_id, category_id)
);

-- 2. Migrate existing category_id data into the junction table
insert into recipe_categories (recipe_id, category_id)
select id, category_id from recipes where category_id is not null;

-- 3. Drop the old category_id column
alter table recipes drop column category_id;

-- 4. Add indexes
create index idx_recipe_categories_recipe on recipe_categories (recipe_id);
create index idx_recipe_categories_category on recipe_categories (category_id);

-- 5. Drop old index (may fail if it doesn't exist, that's OK)
drop index if exists idx_recipes_category_id;

-- 6. Disable RLS on the new table
alter table recipe_categories disable row level security;
