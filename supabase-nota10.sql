-- ALUNA v47 · Escala 1 a 10. Pégalo UNA sola vez en Supabase: SQL Editor -> New query -> pegar -> Run.
-- Si lo corres otra vez no hace nada (queda una marca). No borra nada: multiplica tus notas viejas por 2.
create table if not exists public.aluna_migraciones (clave text primary key, hecha_en timestamptz not null default now());
alter table public.aluna_migraciones enable row level security;
drop policy if exists "migraciones_leer" on public.aluna_migraciones;
create policy "migraciones_leer" on public.aluna_migraciones for select using (true);
grant select on public.aluna_migraciones to anon, authenticated;

do $$
declare r record;
begin
  if exists (select 1 from public.aluna_migraciones where clave = 'nota10') then
    raise notice 'La escala 1 a 10 ya estaba aplicada: no se toca nada.';
    return;
  end if;
  for r in select conname from pg_constraint where conrelid = 'public.semillas'::regclass and contype = 'c' and pg_get_constraintdef(oid) ilike '%nota%' loop
    execute format('alter table public.semillas drop constraint %I', r.conname);
  end loop;
  alter table public.semillas alter column nota type numeric(3,1);
  update public.semillas set nota = least(10, greatest(1, nota * 2)) where nota is not null;
  alter table public.semillas add constraint semillas_nota_check check (nota is null or (nota >= 1 and nota <= 10));
  insert into public.aluna_migraciones (clave) values ('nota10');
end $$;

