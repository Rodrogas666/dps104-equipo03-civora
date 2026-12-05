-- =====================================================================
-- Civora · Prueba automática de la regla "la directiva solo cambia estado y nota"
-- Ejecutar en: Supabase > SQL Editor > New query > Ctrl+A > Run selected
-- No deja datos: cada prueba se deshace sola. Al final muestra una tabla.
-- Necesita: una cuenta con rol 'directiva', la cuenta prueba12@gmail.com
-- y al menos un reporte.
-- =====================================================================

drop table if exists pg_temp.resultados;
create temp table resultados (orden int, prueba text, resultado text);

do $$
declare
  dir uuid;
  vec uuid;
  rep uuid;
  n   int;
  r1  text;
  r2  text;
  r3  text;
begin
  select id into dir from public.perfiles where rol = 'directiva' limit 1;
  select id into vec from public.perfiles where correo = 'prueba12@gmail.com';
  select id into rep from public.reportes limit 1;

  if dir is null then
    raise exception 'No hay ninguna cuenta con rol directiva: cambia el rol de una cuenta en la tabla perfiles';
  end if;
  if vec is null then
    raise exception 'No existe prueba12@gmail.com en perfiles';
  end if;
  if rep is null then
    raise exception 'No hay reportes: crea uno desde la app';
  end if;

  -- Prueba 1: la directiva cambia estado y nota -> debe afectar 1 fila
  begin
    perform set_config('request.jwt.claims',
      json_build_object('role', 'authenticated', 'sub', dir)::text, true);
    set local role authenticated;
    update public.reportes set estado = 'en_proceso', nota = 'Prueba' where id = rep;
    get diagnostics n = row_count;
    r1 := case when n = 1 then 'OK: la directiva cambió estado y nota (1 fila)'
               else 'FALLA: filas afectadas = ' || n end;
    raise exception 'deshacer' using errcode = 'P0001';
  exception
    when sqlstate 'P0001' then null;
    when others then r1 := 'FALLA: error inesperado -> ' || sqlerrm;
  end;

  -- Prueba 2: la directiva intenta cambiar el título -> debe ser bloqueada
  begin
    perform set_config('request.jwt.claims',
      json_build_object('role', 'authenticated', 'sub', dir)::text, true);
    set local role authenticated;
    update public.reportes set titulo = titulo || ' (editado)' where id = rep;
    r2 := 'FALLA: se permitió cambiar el título';
    raise exception 'deshacer' using errcode = 'P0001';
  exception
    when insufficient_privilege then r2 := 'OK: bloqueado -> ' || sqlerrm;
    when sqlstate 'P0001' then null;
    when others then r2 := 'FALLA: error inesperado -> ' || sqlerrm;
  end;

  -- Prueba 3: un vecino intenta cambiar el estado -> debe afectar 0 filas
  begin
    perform set_config('request.jwt.claims',
      json_build_object('role', 'authenticated', 'sub', vec)::text, true);
    set local role authenticated;
    update public.reportes set estado = 'resuelto' where id = rep;
    get diagnostics n = row_count;
    r3 := case when n = 0 then 'OK: el vecino no cambió ninguna fila (0 filas)'
               else 'FALLA: el vecino cambió ' || n || ' fila(s)' end;
    raise exception 'deshacer' using errcode = 'P0001';
  exception
    when sqlstate 'P0001' then null;
    when others then r3 := 'FALLA: error inesperado -> ' || sqlerrm;
  end;

  insert into pg_temp.resultados values
    (1, '1. Directiva cambia estado y nota', r1),
    (2, '2. Directiva intenta cambiar el título', r2),
    (3, '3. Vecino intenta cambiar el estado', r3);
end;
$$;

select prueba, resultado from pg_temp.resultados order by orden;
