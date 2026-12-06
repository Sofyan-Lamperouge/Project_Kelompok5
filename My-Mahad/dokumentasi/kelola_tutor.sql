-- Jam selesai harus setelah jam mulai (tidak memeriksa data lama)
alter table public.tutor_schedules
  drop constraint if exists tutor_schedules_jam_valid;
alter table public.tutor_schedules
  add constraint tutor_schedules_jam_valid check (jam_selesai > jam_mulai) not valid;

-- Hapus tutor => jadwalnya ikut terhapus (menggantikan FK lama apa pun namanya)
do $$
declare r record;
begin
  for r in
    select conname from pg_constraint
    where conrelid = 'public.tutor_schedules'::regclass
      and confrelid = 'public.tutors'::regclass
      and contype = 'f'
  loop
    execute format('alter table public.tutor_schedules drop constraint %I', r.conname);
  end loop;

  alter table public.tutor_schedules
    add constraint tutor_schedules_tutor_id_fkey
    foreign key (tutor_id) references public.tutors(id) on delete cascade;
end $$;

create index if not exists idx_tutor_schedules_tutor
  on public.tutor_schedules(tutor_id, hari, jam_mulai);

-- Admin = baris profiles dengan role 'admin'
create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- RLS tutors
alter table public.tutors enable row level security;
drop policy if exists tutors_select on public.tutors;
drop policy if exists tutors_insert on public.tutors;
drop policy if exists tutors_update on public.tutors;
drop policy if exists tutors_delete on public.tutors;
create policy tutors_select on public.tutors for select using (true);
create policy tutors_insert on public.tutors for insert to authenticated with check (public.is_admin());
create policy tutors_update on public.tutors for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy tutors_delete on public.tutors for delete to authenticated using (public.is_admin());

-- RLS tutor_schedules
alter table public.tutor_schedules enable row level security;
drop policy if exists sch_select on public.tutor_schedules;
drop policy if exists sch_insert on public.tutor_schedules;
drop policy if exists sch_update on public.tutor_schedules;
drop policy if exists sch_delete on public.tutor_schedules;
create policy sch_select on public.tutor_schedules for select using (true);
create policy sch_insert on public.tutor_schedules for insert to authenticated with check (public.is_admin());
create policy sch_update on public.tutor_schedules for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy sch_delete on public.tutor_schedules for delete to authenticated using (public.is_admin());

-- Bucket foto tutor
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('tutor-foto', 'tutor-foto', true, 2097152, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

drop policy if exists tutor_foto_read   on storage.objects;
drop policy if exists tutor_foto_insert on storage.objects;
drop policy if exists tutor_foto_delete on storage.objects;
create policy tutor_foto_read   on storage.objects for select using (bucket_id = 'tutor-foto');
create policy tutor_foto_insert on storage.objects for insert to authenticated with check (bucket_id = 'tutor-foto' and public.is_admin());
create policy tutor_foto_delete on storage.objects for delete to authenticated using (bucket_id = 'tutor-foto' and public.is_admin());