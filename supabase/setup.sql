-- =============================================================================
-- PetScore · configurazione di Supabase per il test
--
-- Dove: Supabase > SQL Editor > New query > incolla tutto > Run.
-- Si può eseguire più volte. Non cancella nessuna riga.
--
-- Cosa cambia per chi usa l'app con la chiave pubblica:
--   products       legge tutto, può aggiungere, NON può modificare né cancellare
--   reviews        legge tutto, può aggiungere, NON può modificare né cancellare
--   beta_feedback  può solo scrivere: i messaggi li leggi soltanto tu
--   events         può solo scrivere: statistiche anonime
-- =============================================================================
begin;

-- 1. Colonne in più per il feedback -------------------------------------------
alter table public.beta_feedback
  add column if not exists product_id   text,
  add column if not exists product_name text,
  add column if not exists context      jsonb,
  add column if not exists app_version  text;

-- 2. Statistiche anonime -------------------------------------------------------
create table if not exists public.events (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  session_id  text not null,
  name        text not null,
  props       jsonb,
  app_version text
);

-- 3. Prodotti salvati dalla vecchia versione -----------------------------------
-- Contengono valori nutrizionali inventati: la nuova app li ignora. Qui si libera
-- solo il loro EAN, così lo stesso prodotto si può reinserire con i dati veri.
-- L'EAN originale resta dentro product_data.
update public.products
   set ean = null
 where ean is not null
   and product_data->>'schemaVersion' is distinct from '2';

-- 4. Si azzerano le regole esistenti su queste quattro tabelle -----------------
do $$
declare r record;
begin
  for r in select tablename, policyname from pg_policies
            where schemaname = 'public'
              and tablename in ('products', 'reviews', 'beta_feedback', 'events')
  loop
    execute format('drop policy %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;

alter table public.products      enable row level security;
alter table public.reviews       enable row level security;
alter table public.beta_feedback enable row level security;
alter table public.events        enable row level security;

revoke all on public.products, public.reviews, public.beta_feedback, public.events from anon, authenticated;

grant select on public.products, public.reviews to anon, authenticated;
grant insert (id, ean, product_data) on public.products to anon, authenticated;
grant insert (product_id, product_name, user_name, pet_info, rating, comment, verified_scan)
  on public.reviews to anon, authenticated;
grant insert (tester_name, feedback_type, message, product_id, product_name, context, app_version)
  on public.beta_feedback to anon, authenticated;
grant insert (session_id, name, props, app_version) on public.events to anon, authenticated;

-- 5. Nuove regole --------------------------------------------------------------
create policy "products: lettura" on public.products
  for select to anon, authenticated using (true);
create policy "products: aggiunta" on public.products
  for insert to anon, authenticated with check (
    id = 'comm-' || ean
    and ean ~ '^([0-9]{8}|[0-9]{13})$'
    and product_data->>'schemaVersion' = '2'
    and product_data->>'source' = 'community'
    and product_data->>'ean' = ean
    and char_length(product_data->>'name') between 2 and 200
    and pg_column_size(product_data) < 12000
  );

create policy "reviews: lettura" on public.reviews
  for select to anon, authenticated using (true);
create policy "reviews: aggiunta" on public.reviews
  for insert to anon, authenticated with check (
    rating between 1 and 5
    and char_length(comment) between 1 and 1000
    and char_length(user_name) between 1 and 60
    and char_length(product_id) <= 80
    and char_length(coalesce(product_name, '')) <= 200
    and char_length(coalesce(pet_info, '')) <= 200
  );

create policy "beta_feedback: scrittura" on public.beta_feedback
  for insert to anon, authenticated with check (
    char_length(message) between 1 and 2000
    and char_length(coalesce(tester_name, '')) <= 60
    and char_length(coalesce(feedback_type, '')) <= 40
    and char_length(coalesce(product_id, '')) <= 80
    and char_length(coalesce(product_name, '')) <= 200
    and char_length(coalesce(app_version, '')) <= 20
    and pg_column_size(coalesce(context, '{}'::jsonb)) < 8000
  );

create policy "events: scrittura" on public.events
  for insert to anon, authenticated with check (
    char_length(name) <= 40
    and char_length(session_id) <= 60
    and char_length(coalesce(app_version, '')) <= 20
    and pg_column_size(coalesce(props, '{}'::jsonb)) < 2000
  );

commit;

-- 6. Verifica: deve mostrare 4 righe, tutte con rls_attiva = true --------------
select relname as tabella, relrowsecurity as rls_attiva,
       (select count(*) from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname) as regole
  from pg_class c
 where relnamespace = 'public'::regnamespace
   and relname in ('products', 'reviews', 'beta_feedback', 'events')
 order by 1;
