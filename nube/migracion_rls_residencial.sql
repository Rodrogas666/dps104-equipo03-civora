-- =====================================================================
-- Civora · T Fase 3 · Lectura de reportes limitada a la misma residencial
-- Ejecutar en: Supabase > SQL Editor > New query > Run
-- Se puede ejecutar más de una vez (es idempotente).
-- Antes de ejecutarla, hacer una prueba con 2 cuentas (ver el final).
-- =====================================================================

-- 1. Residencial del usuario con sesión (sin disparar la seguridad por filas de perfiles)
create or replace function public.mi_residencial()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select p.residencial from public.perfiles p where p.id = auth.uid();
$$;

-- 2. Cada reporte nuevo toma la residencial de su autor (antes tomaba el valor por defecto)
create or replace function public.asignar_residencial_al_reporte()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.residencial := coalesce(
    (select p.residencial from public.perfiles p where p.id = new.autor_id),
    new.residencial
  );
  return new;
end;
$$;

drop trigger if exists al_asignar_residencial on public.reportes;
create trigger al_asignar_residencial
  before insert on public.reportes
  for each row execute function public.asignar_residencial_al_reporte();

-- 3. Los reportes que ya existían quedan con la residencial de su autor
update public.reportes r
   set residencial = p.residencial
  from public.perfiles p
 where p.id = r.autor_id
   and r.residencial is distinct from p.residencial;

-- 4. Reglas nuevas
drop policy if exists reportes_ver on public.reportes;
create policy reportes_ver on public.reportes
  for select to authenticated
  using (autor_id = auth.uid() or residencial = public.mi_residencial());

drop policy if exists reportes_actualizar on public.reportes;
create policy reportes_actualizar on public.reportes
  for update to authenticated
  using (public.es_directiva() and residencial = public.mi_residencial())
  with check (public.es_directiva() and residencial = public.mi_residencial());

drop policy if exists perfiles_ver on public.perfiles;
create policy perfiles_ver on public.perfiles
  for select to authenticated
  using (id = auth.uid() or (public.es_directiva() and residencial = public.mi_residencial()));

-- El historial se ve solo si se ve el reporte (la regla de reportes se aplica dentro de la consulta)
drop policy if exists historial_ver on public.historial_estados;
create policy historial_ver on public.historial_estados
  for select to authenticated
  using (exists (select 1 from public.reportes r where r.id = reporte_id));

-- =====================================================================
-- PRUEBA (hacerla antes de la entrega):
--   1. Con la cuenta de vecino de siempre: Inicio debe seguir mostrando los reportes.
--   2. Crear un reporte nuevo: debe aparecer en Inicio y en Mis reportes.
--   3. Con la cuenta de directiva: abrir un reporte y cambiar su estado.
--   4. (Opcional) Registrar una cuenta con otra residencial: no debe ver los reportes de Las Palmas.
--
-- PARA DESHACER (volver a la regla anterior):
--   drop policy if exists reportes_ver on public.reportes;
--   create policy reportes_ver on public.reportes for select to authenticated using (true);
--   drop policy if exists reportes_actualizar on public.reportes;
--   create policy reportes_actualizar on public.reportes for update to authenticated
--     using (public.es_directiva()) with check (public.es_directiva());
--   drop policy if exists perfiles_ver on public.perfiles;
--   create policy perfiles_ver on public.perfiles for select to authenticated
--     using (id = auth.uid() or public.es_directiva());
--   drop policy if exists historial_ver on public.historial_estados;
--   create policy historial_ver on public.historial_estados for select to authenticated using (true);
-- =====================================================================
