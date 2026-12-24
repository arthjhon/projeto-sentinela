-- Fixes from the security audit of 2026-12-24 (unit review of main 5f6fa4a).
--
-- Idempotent: safe to re-run. NOT applied automatically; apply by hand with the go of the
-- owner. Rollback: supabase/rollback/20261224_audit_hardening_rollback.sql.
--
-- What it does
--   1. current_user_role() returns NULL while profiles.must_change_password is true, and every
--      policy that checked the role by reading profiles directly now uses current_user_role()
--      (TO authenticated). A temporary password that was never changed gives no data access
--      and no admin action. The flag is cleared only by the database, when the password in
--      auth.users really changes (trigger profiles_clear_must_change); a client can no longer
--      write it on its own row (users_update_own_profile pins it). admin-reset-password sets it
--      again after its password update, so a reset still ends with the flag on.
--   2. firmware_deploys: INSERT and UPDATE only for admin. A BEFORE UPDATE trigger refuses
--      client changes to boia_id, versao, sha256, arquivo_path, notas_release and data_deploy, so a row
--      that ota-command trusts cannot be redirected between the insert and the command.
--   3. maintenance_logs, sensor_calibrations, firmware_deploys: SELECT requires a profile with
--      an active role (current_user_role() IS NOT NULL). A deleted account no longer reads
--      them with a JWT that has not expired yet.
--   4. maintenance_logs: a client UPDATE can only close an open record. It cannot touch a
--      closed record, change boia_id or timestamp_inicio, reopen (timestamp_fim back to NULL),
--      or rewrite motivo other than by appending to it.
--   5. Audit log written by the database: AFTER triggers on maintenance_logs (iniciar,
--      finalizar, cancelar) and sensor_calibrations (calibrar) insert the audit row in the same
--      transaction. ota-command writes firmware.deploy. INSERT on audit_logs from client
--      sessions is now admin only (the remaining client-written actions are admin actions).
--   6. audit_logs.operador_nome stores profiles.name, not the login username. Existing rows of
--      users that still exist are backfilled (not reversible: take a dump of audit_logs first
--      if you want the old values back).
--   7. Shared accounts: profiles.conta_compartilhada (default false). A trigger on auth.users
--      refuses a password or e-mail change for such an account, from the user (PUT
--      /auth/v1/user) and from the admin API alike. The owner changes it by SQL only, see "Shared account" below.
--      users_update_own_profile also pins the new column.
--   8. Storage bucket 'changelog': listing objects is admin only. The bucket stays public, so
--      the public URLs of published images keep working; draft images (random names) can no
--      longer be listed by anonymous visitors.
--
-- Shared account (after applying, once):
--   UPDATE public.profiles SET conta_compartilhada = true WHERE username = '<demo username>';
-- To change the password of a shared account later (SQL editor or psql as postgres):
--   BEGIN;
--   SET LOCAL sentinela.permitir_troca_senha_compartilhada = 'on';
--   UPDATE auth.users SET encrypted_password = crypt('<nova senha>', gen_salt('bf'))
--     WHERE id = (SELECT id FROM public.profiles WHERE username = '<demo username>');
--   COMMIT;
--
-- Check before applying (read-only): the policy names below must exist as listed in
-- supabase/schema/*.sql and the migrations 20261117..20261128.

BEGIN;

-- 1. Role of the caller; NULL while the temporary password was not changed.
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles
  WHERE id = auth.uid() AND must_change_password IS NOT TRUE
$$;
REVOKE ALL ON FUNCTION public.current_user_role() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.current_user_role() TO authenticated;

-- Admin-only write policies (were EXISTS on profiles, TO public).
DROP POLICY IF EXISTS settings_admin_insert ON public.app_settings;
CREATE POLICY settings_admin_insert ON public.app_settings
  FOR INSERT TO authenticated WITH CHECK (public.current_user_role() = 'admin');
DROP POLICY IF EXISTS settings_admin_update ON public.app_settings;
CREATE POLICY settings_admin_update ON public.app_settings
  FOR UPDATE TO authenticated USING (public.current_user_role() = 'admin');

DROP POLICY IF EXISTS changelog_select_admin ON public.changelog_entries;
CREATE POLICY changelog_select_admin ON public.changelog_entries
  FOR SELECT TO authenticated USING (public.current_user_role() = 'admin');
DROP POLICY IF EXISTS changelog_insert_admin ON public.changelog_entries;
CREATE POLICY changelog_insert_admin ON public.changelog_entries
  FOR INSERT TO authenticated WITH CHECK (public.current_user_role() = 'admin');
DROP POLICY IF EXISTS changelog_update_admin ON public.changelog_entries;
CREATE POLICY changelog_update_admin ON public.changelog_entries
  FOR UPDATE TO authenticated USING (public.current_user_role() = 'admin');
DROP POLICY IF EXISTS changelog_delete_admin ON public.changelog_entries;
CREATE POLICY changelog_delete_admin ON public.changelog_entries
  FOR DELETE TO authenticated USING (public.current_user_role() = 'admin');

DROP POLICY IF EXISTS dispositivos_admin_read ON public.dispositivos;
CREATE POLICY dispositivos_admin_read ON public.dispositivos
  FOR SELECT TO authenticated USING (public.current_user_role() = 'admin');

DROP POLICY IF EXISTS admins_update_any_profile ON public.profiles;
CREATE POLICY admins_update_any_profile ON public.profiles
  FOR UPDATE TO authenticated
  USING (public.current_user_role() = 'admin')
  WITH CHECK (public.current_user_role() = 'admin');

-- Panel-member reads (were EXISTS profiles WHERE id = auth.uid()).
DROP POLICY IF EXISTS sensor_health_select ON public.sensor_health;
CREATE POLICY sensor_health_select ON public.sensor_health
  FOR SELECT TO authenticated USING (public.current_user_role() IS NOT NULL);
DROP POLICY IF EXISTS sensor_health_events_select ON public.sensor_health_events;
CREATE POLICY sensor_health_events_select ON public.sensor_health_events
  FOR SELECT TO authenticated USING (public.current_user_role() IS NOT NULL);
DROP POLICY IF EXISTS system_status_select ON public.system_status;
CREATE POLICY system_status_select ON public.system_status
  FOR SELECT TO authenticated USING (public.current_user_role() IS NOT NULL);
DROP POLICY IF EXISTS worker_jobs_select ON public.worker_jobs;
CREATE POLICY worker_jobs_select ON public.worker_jobs
  FOR SELECT TO authenticated USING (public.current_user_role() IS NOT NULL);

-- Storage: firmware (admin only, bucket private) and changelog (admin writes and lists).
DROP POLICY IF EXISTS "Admins read firmware" ON storage.objects;
CREATE POLICY "Admins read firmware" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'firmware' AND public.current_user_role() = 'admin');
DROP POLICY IF EXISTS "Admins upload firmware" ON storage.objects;
CREATE POLICY "Admins upload firmware" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'firmware' AND public.current_user_role() = 'admin');
DROP POLICY IF EXISTS "Admins delete firmware" ON storage.objects;
CREATE POLICY "Admins delete firmware" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'firmware' AND public.current_user_role() = 'admin');

-- 8. changelog: no anonymous listing; public URLs of the public bucket do not use RLS.
DROP POLICY IF EXISTS changelog_storage_public_read ON storage.objects;
DROP POLICY IF EXISTS changelog_storage_admin_read ON storage.objects;
CREATE POLICY changelog_storage_admin_read ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'changelog' AND public.current_user_role() = 'admin');
DROP POLICY IF EXISTS changelog_storage_admin_insert ON storage.objects;
CREATE POLICY changelog_storage_admin_insert ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'changelog' AND public.current_user_role() = 'admin');
DROP POLICY IF EXISTS changelog_storage_admin_delete ON storage.objects;
CREATE POLICY changelog_storage_admin_delete ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'changelog' AND public.current_user_role() = 'admin');

-- 2. firmware_deploys: admin writes; content columns fixed after the insert.
DROP POLICY IF EXISTS fw_insert ON public.firmware_deploys;
CREATE POLICY fw_insert ON public.firmware_deploys
  FOR INSERT TO authenticated WITH CHECK (public.current_user_role() = 'admin');
DROP POLICY IF EXISTS fw_update ON public.firmware_deploys;
CREATE POLICY fw_update ON public.firmware_deploys
  FOR UPDATE TO authenticated
  USING (public.current_user_role() = 'admin')
  WITH CHECK (public.current_user_role() = 'admin');

CREATE OR REPLACE FUNCTION public.firmware_deploys_lock_content()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  -- Service-role writes (auth.uid() IS NULL: ota-command marking falha) are not limited.
  IF auth.uid() IS NOT NULL AND (
       NEW.boia_id      IS DISTINCT FROM OLD.boia_id
    OR NEW.versao       IS DISTINCT FROM OLD.versao
    OR NEW.sha256       IS DISTINCT FROM OLD.sha256
    OR NEW.arquivo_path IS DISTINCT FROM OLD.arquivo_path
    OR NEW.notas_release IS DISTINCT FROM OLD.notas_release
    OR NEW.data_deploy  IS DISTINCT FROM OLD.data_deploy
  ) THEN
    RAISE EXCEPTION 'O conteúdo de um deploy não pode ser alterado; só status e confirmação.'
      USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.firmware_deploys_lock_content() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS firmware_deploys_lock_content ON public.firmware_deploys;
CREATE TRIGGER firmware_deploys_lock_content
  BEFORE UPDATE ON public.firmware_deploys
  FOR EACH ROW EXECUTE FUNCTION public.firmware_deploys_lock_content();

-- 3. Reads need an active panel role.
DROP POLICY IF EXISTS fw_select ON public.firmware_deploys;
CREATE POLICY fw_select ON public.firmware_deploys
  FOR SELECT TO authenticated USING (public.current_user_role() IS NOT NULL);
DROP POLICY IF EXISTS mlogs_select ON public.maintenance_logs;
CREATE POLICY mlogs_select ON public.maintenance_logs
  FOR SELECT TO authenticated USING (public.current_user_role() IS NOT NULL);
DROP POLICY IF EXISTS calib_select ON public.sensor_calibrations;
CREATE POLICY calib_select ON public.sensor_calibrations
  FOR SELECT TO authenticated USING (public.current_user_role() IS NOT NULL);

-- Operator writes (same roles as before, now through current_user_role()).
DROP POLICY IF EXISTS mlogs_insert ON public.maintenance_logs;
CREATE POLICY mlogs_insert ON public.maintenance_logs
  FOR INSERT TO authenticated
  WITH CHECK (public.current_user_role() IN ('admin', 'operador'));
DROP POLICY IF EXISTS mlogs_update ON public.maintenance_logs;
CREATE POLICY mlogs_update ON public.maintenance_logs
  FOR UPDATE TO authenticated
  USING (public.current_user_role() IN ('admin', 'operador'))
  WITH CHECK (public.current_user_role() IN ('admin', 'operador'));
DROP POLICY IF EXISTS calib_insert ON public.sensor_calibrations;
CREATE POLICY calib_insert ON public.sensor_calibrations
  FOR INSERT TO authenticated
  WITH CHECK (public.current_user_role() IN ('admin', 'operador'));

-- 4. maintenance_logs: a client UPDATE only closes an open record.
CREATE OR REPLACE FUNCTION public.maintenance_logs_guard_update()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN NEW;
  END IF;
  IF OLD.timestamp_fim IS NOT NULL THEN
    RAISE EXCEPTION 'Manutenção já encerrada não pode ser alterada.' USING ERRCODE = '42501';
  END IF;
  IF NEW.timestamp_fim IS NULL THEN
    RAISE EXCEPTION 'A atualização de uma manutenção só pode encerrá-la.' USING ERRCODE = '42501';
  END IF;
  IF NEW.boia_id IS DISTINCT FROM OLD.boia_id
     OR NEW.timestamp_inicio IS DISTINCT FROM OLD.timestamp_inicio
     OR NEW.created_at IS DISTINCT FROM OLD.created_at
     OR left(NEW.motivo, length(OLD.motivo)) IS DISTINCT FROM OLD.motivo THEN
    RAISE EXCEPTION 'Ao encerrar, só é possível acrescentar texto ao motivo.' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.maintenance_logs_guard_update() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS maintenance_logs_guard_update ON public.maintenance_logs;
CREATE TRIGGER maintenance_logs_guard_update
  BEFORE UPDATE ON public.maintenance_logs
  FOR EACH ROW EXECUTE FUNCTION public.maintenance_logs_guard_update();

-- 5. Audit rows written by the database for the operator actions.
CREATE OR REPLACE FUNCTION public.audit_maintenance()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  extra text;
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN NULL;   -- service-role writes are not operator actions
  END IF;
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.audit_logs (operador_id, operador_nome, acao, entidade_afetada, detalhes)
    VALUES (auth.uid(), '', 'manutencao.iniciar', NEW.boia_id,
            jsonb_build_object('motivo', NEW.motivo));
  ELSIF OLD.timestamp_fim IS NULL AND NEW.timestamp_fim IS NOT NULL THEN
    -- The panel appends "— Conclusão: ..." or "— Manutenção cancelada[— Notas: ...]".
    extra := substr(NEW.motivo, length(OLD.motivo) + 1);
    IF extra LIKE '%— Manutenção cancelada%' THEN
      INSERT INTO public.audit_logs (operador_id, operador_nome, acao, entidade_afetada, detalhes)
      VALUES (auth.uid(), '', 'manutencao.cancelar', NEW.boia_id,
              jsonb_build_object('cancelada', true,
                                 'notas', nullif(substring(extra FROM '— Notas: (.*)$'), '')));
    ELSE
      INSERT INTO public.audit_logs (operador_id, operador_nome, acao, entidade_afetada, detalhes)
      VALUES (auth.uid(), '', 'manutencao.finalizar', NEW.boia_id,
              jsonb_build_object('observacao', nullif(substring(extra FROM '— Conclusão: (.*)$'), '')));
    END IF;
  END IF;
  RETURN NULL;
END;
$$;
REVOKE ALL ON FUNCTION public.audit_maintenance() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS maintenance_logs_audit ON public.maintenance_logs;
CREATE TRIGGER maintenance_logs_audit
  AFTER INSERT OR UPDATE ON public.maintenance_logs
  FOR EACH ROW EXECUTE FUNCTION public.audit_maintenance();

CREATE OR REPLACE FUNCTION public.audit_calibration()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NOT NULL THEN
    INSERT INTO public.audit_logs (operador_id, operador_nome, acao, entidade_afetada, detalhes)
    VALUES (auth.uid(), '', 'sensor.calibrar', NEW.boia_id,
            jsonb_build_object('sensor', NEW.sensor_key, 'observacao', NEW.observacao));
  END IF;
  RETURN NULL;
END;
$$;
REVOKE ALL ON FUNCTION public.audit_calibration() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS sensor_calibrations_audit ON public.sensor_calibrations;
CREATE TRIGGER sensor_calibrations_audit
  AFTER INSERT ON public.sensor_calibrations
  FOR EACH ROW EXECUTE FUNCTION public.audit_calibration();

DROP POLICY IF EXISTS audit_insert ON public.audit_logs;
CREATE POLICY audit_insert ON public.audit_logs
  FOR INSERT TO authenticated
  WITH CHECK (operador_id = auth.uid() AND public.current_user_role() = 'admin');

-- 6. Display name in the audit log, never the login username.
CREATE OR REPLACE FUNCTION public.audit_logs_set_operador()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Ignores the client-sent name. Runs before the NOT NULL check.
  SELECT name INTO NEW.operador_nome FROM public.profiles WHERE id = NEW.operador_id;
  IF NEW.operador_nome IS NULL THEN
    NEW.operador_nome := 'desconhecido';
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.audit_logs_set_operador() FROM PUBLIC, anon, authenticated;

UPDATE public.audit_logs a SET operador_nome = p.name
  FROM public.profiles p
  WHERE p.id = a.operador_id AND a.operador_nome IS DISTINCT FROM p.name;

-- 7. Shared accounts: no password change except by the owner through SQL.
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS conta_compartilhada boolean NOT NULL DEFAULT false;

DROP POLICY IF EXISTS "users_update_own_profile" ON public.profiles;
CREATE POLICY "users_update_own_profile" ON public.profiles
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id
    AND role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid())
    AND name = (SELECT p.name FROM public.profiles p WHERE p.id = auth.uid())
    AND username = (SELECT p.username FROM public.profiles p WHERE p.id = auth.uid())
    AND conta_compartilhada = (SELECT p.conta_compartilhada FROM public.profiles p WHERE p.id = auth.uid())
    AND must_change_password IS NOT DISTINCT FROM
        (SELECT p.must_change_password FROM public.profiles p WHERE p.id = auth.uid())
  );

-- 1. The temporary-password flag is cleared by the real password change, never by a client
--    write. Runs after shared_account_password_guard (a refused change never gets here).
CREATE OR REPLACE FUNCTION public.profiles_clear_must_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.encrypted_password IS DISTINCT FROM OLD.encrypted_password THEN
    UPDATE public.profiles SET must_change_password = false
      WHERE id = NEW.id AND must_change_password;
  END IF;
  RETURN NULL;
END;
$$;
REVOKE ALL ON FUNCTION public.profiles_clear_must_change() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS profiles_clear_must_change ON auth.users;
CREATE TRIGGER profiles_clear_must_change
  AFTER UPDATE OF encrypted_password ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.profiles_clear_must_change();

CREATE OR REPLACE FUNCTION public.shared_account_password_guard()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF (NEW.encrypted_password IS DISTINCT FROM OLD.encrypted_password
       OR NEW.email IS DISTINCT FROM OLD.email)
     AND coalesce(current_setting('sentinela.permitir_troca_senha_compartilhada', true), '') <> 'on'
     AND EXISTS (SELECT 1 FROM public.profiles WHERE id = NEW.id AND conta_compartilhada) THEN
    RAISE EXCEPTION 'Senha e e-mail de uma conta compartilhada só são trocados pelo responsável.'
      USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.shared_account_password_guard() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS shared_account_password_guard ON auth.users;
CREATE TRIGGER shared_account_password_guard
  BEFORE UPDATE OF encrypted_password, email ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.shared_account_password_guard();

COMMIT;
