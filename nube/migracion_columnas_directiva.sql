-- =====================================================================
-- Civora · L Fase 4 · La directiva solo puede cambiar el estado y la nota
-- Ejecutar en: Supabase > SQL Editor > New query > Run
-- Se puede ejecutar más de una vez (es idempotente).
--
-- Por qué: la política reportes_actualizar limita QUÉ FILAS puede editar la
-- directiva, pero no QUÉ COLUMNAS. Sin este disparador, una directiva (o alguien
-- que haga la petición directo a la API) podría cambiar el título, la foto, el
-- autor o la categoría de un reporte. Aquí se rechaza cualquier cambio que no
-- sea de estado o nota.
-- =====================================================================

create or replace function public.limitar_columnas_al_actualizar_reporte()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Sin sesión de la app (SQL Editor o administración) no se limita nada.
  if auth.uid() is null then
    return new;
  end if;

  -- Se comparan TODAS las columnas menos las permitidas; así también protege
  -- las columnas que se agreguen después.
  if (to_jsonb(new) - 'estado' - 'nota' - 'actualizado_en')
     is distinct from
     (to_jsonb(old) - 'estado' - 'nota' - 'actualizado_en') then
    raise exception 'Solo se puede cambiar el estado y la nota de un reporte'
      using errcode = '42501';  -- PostgREST responde 403
  end if;

  return new;
end;
$$;

-- El nombre empieza con "a_" para que corra antes que al_cambiar_estado
-- (los disparadores del mismo momento se ejecutan en orden alfabético).
drop trigger if exists a_limitar_columnas_reporte on public.reportes;
create trigger a_limitar_columnas_reporte
  before update on public.reportes
  for each row execute function public.limitar_columnas_al_actualizar_reporte();

-- =====================================================================
-- PRUEBA (todo dentro de una transacción que se deshace; no deja datos)
-- Reemplaza los tres valores entre < >:
--   <ID_DIRECTIVA>  = id del usuario con rol 'directiva' (tabla perfiles)
--   <ID_VECINO>     = id de prueba12 (tabla perfiles)
--   <ID_REPORTE>    = id de cualquier reporte (tabla reportes)
--
-- Ejecuta cada bloque por separado; los tres terminan en ROLLBACK.
--
-- 1) Directiva cambia ESTADO -> debe funcionar (1 fila)
--   begin;
--   select set_config('request.jwt.claims', '{"role":"authenticated","sub":"<ID_DIRECTIVA>"}', true);
--   set local role authenticated;
--   update reportes set estado = 'en_proceso', nota = 'Prueba' where id = '<ID_REPORTE>';
--   rollback;
--
-- 2) Directiva intenta cambiar el TITULO -> debe fallar con
--    "Solo se puede cambiar el estado y la nota de un reporte"
--   begin;
--   select set_config('request.jwt.claims', '{"role":"authenticated","sub":"<ID_DIRECTIVA>"}', true);
--   set local role authenticated;
--   update reportes set titulo = 'Hackeado' where id = '<ID_REPORTE>';
--   rollback;
--
-- 3) Vecino intenta cambiar el ESTADO -> debe afectar 0 filas
--   begin;
--   select set_config('request.jwt.claims', '{"role":"authenticated","sub":"<ID_VECINO>"}', true);
--   set local role authenticated;
--   update reportes set estado = 'resuelto' where id = '<ID_REPORTE>';
--   rollback;
--
-- PARA DESHACER:
--   drop trigger if exists a_limitar_columnas_reporte on public.reportes;
--   drop function if exists public.limitar_columnas_al_actualizar_reporte();
-- =====================================================================
