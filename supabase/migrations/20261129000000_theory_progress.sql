create table if not exists public.theory_progress (
 user_id uuid not null references auth.users(id) on delete cascade,
 principle text not null check (principle in ('reduce','reuse','recycle')),
 progress jsonb not null default '{}'::jsonb check (jsonb_typeof(progress) = 'object'),
 updated_at timestamptz not null default now(),
 primary key (user_id, principle)
);
alter table public.theory_progress enable row level security;
revoke all on public.theory_progress from anon;
grant select, insert, update, delete on public.theory_progress to authenticated;
create policy theory_read on public.theory_progress for select to authenticated using (auth.uid() = user_id);
create policy theory_insert on public.theory_progress for insert to authenticated with check (auth.uid() = user_id);
create policy theory_update on public.theory_progress for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy theory_delete on public.theory_progress for delete to authenticated using (auth.uid() = user_id);
