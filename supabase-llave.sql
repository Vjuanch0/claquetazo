-- ALUNA v48 · La llave de TMDB te sigue a todos tus aparatos. Pégalo UNA vez en Supabase: SQL Editor -> New query -> pegar -> Run.
-- Es una tabla privada: solo tu usuario puede leer y escribir sus propias filas. Si lo corres otra vez no pasa nada.
create table if not exists public.aluna_ajustes (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  clave text not null,
  valor text not null,
  actualizado timestamptz not null default now(),
  primary key (user_id, clave)
);
alter table public.aluna_ajustes enable row level security;
drop policy if exists "ajustes_propios" on public.aluna_ajustes;
create policy "ajustes_propios" on public.aluna_ajustes for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select, insert, update, delete on public.aluna_ajustes to authenticated;

