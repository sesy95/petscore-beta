-- Da usare nell'SQL Editor di Supabase durante il test. Esegui una query alla volta.

-- Feedback, dal più recente
select created_at::timestamp(0), feedback_type, tester_name, product_name, message, context
  from public.beta_feedback order by created_at desc;

-- I voti convincono?
select feedback_type, count(*) from public.beta_feedback
 where feedback_type in ('Voto convincente', 'Voto non convincente') group by 1;

-- Prodotti cercati e non trovati: i primi da aggiungere al catalogo
select props->>'ean' as ean, count(*) as volte from public.events
 where name = 'product_not_found' group by 1 order by 2 desc;

-- Dove si fermano: sessioni che raggiungono ogni passaggio
select name, count(distinct session_id) as sessioni from public.events
 group by 1 order by 2 desc;

-- Recensioni da controllare (per cancellarne una: Table Editor > reviews)
select id, created_at::timestamp(0), user_name, product_name, rating, comment
  from public.reviews order by created_at desc;
