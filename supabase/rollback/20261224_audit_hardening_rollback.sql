-- Rollback of supabase/migrations/20261224_audit_hardening.sql.
-- Restores the policies, functions and triggers as they were in production before it
-- (definitions read from pg_policies on 2026-12-24). Not restored: the backfill of
-- audit_logs.operador_nome (use a dump taken before applying) and the column
-- profiles.conta_compartilhada (kept; it is harmless without the trigger).
--
-- After a rollback, ship the previous frontend and Edge Functions too: the browser again
-- has to write the maintenance, calibration and firmware.deploy audit rows.

BEGIN;

-- current_user_role without the temporary-password gate
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid()
$$;
REVOKE ALL ON FUNCTION public.current_user_role() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.current_user_role() TO authenticated;

-- triggers and functions added by the migration
DROP TRIGGER IF EXISTS shared_account_password_guard ON auth.users;
DROP TRIGGER IF EXISTS profiles_clear_must_change ON auth.users;
DROP FUNCTION IF EXISTS public.profiles_clear_must_change();
DROP FUNCTION IF EXISTS public.shared_account_password_guard();
DROP TRIGGER IF EXISTS sensor_calibrations_audit ON public.sensor_calibrations;
DROP FUNCTION IF EXISTS public.audit_calibration();
DROP TRIGGER IF EXISTS maintenance_logs_audit ON public.maintenance_logs;
DROP FUNCTION IF EXISTS public.audit_maintenance();
DROP TRIGGER IF EXISTS maintenance_logs_guard_update ON public.maintenance_logs;
DROP FUNCTION IF EXISTS public.maintenance_logs_guard_update();
DROP TRIGGER IF EXISTS firmware_deploys_lock_content ON public.firmware_deploys;
DROP FUNCTION IF EXISTS public.firmware_deploys_lock_content();

-- audit_logs: username again, operator inserts again
CREATE OR REPLACE FUNCTION public.audit_logs_set_operador()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  SELECT username INTO NEW.operador_nome FROM public.profiles WHERE id = NEW.operador_id;
  IF NEW.operador_nome IS NULL THEN
    NEW.operador_nome := 'desconhecido';
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.audit_logs_set_operador() FROM PUBLIC, anon, authenticated;

DROP POLICY IF EXISTS audit_insert ON public.audit_logs;
CREATE POLICY audit_insert ON public.audit_logs
  FOR INSERT TO authenticated
  WITH CHECK (operador_id = auth.uid() AND public.current_user_role() IN ('admin', 'operador'));

-- profiles
DROP POLICY IF EXISTS "users_update_own_profile" ON public.profiles;
CREATE POLICY "users_update_own_profile" ON public.profiles
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id
    AND role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid())
    AND name = (SELECT p.name FROM public.profiles p WHERE p.id = auth.uid())
    AND username = (SELECT p.username FROM public.profiles p WHERE p.id = auth.uid())
  );
DROP POLICY IF EXISTS admins_update_any_profile ON public.profiles;
CREATE POLICY admins_update_any_profile ON public.profiles
  FOR UPDATE
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));

-- firmware_deploys, maintenance_logs, sensor_calibrations
DROP POLICY IF EXISTS fw_select ON public.firmware_deploys;
CREATE POLICY fw_select ON public.firmware_deploys FOR SELECT USING (auth.role() = 'authenticated');
DROP POLICY IF EXISTS fw_insert ON public.firmware_deploys;
CREATE POLICY fw_insert ON public.firmware_deploys FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin', 'operador')));
DROP POLICY IF EXISTS fw_update ON public.firmware_deploys;
CREATE POLICY fw_update ON public.firmware_deploys FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin', 'operador')));

DROP POLICY IF EXISTS mlogs_select ON public.maintenance_logs;
CREATE POLICY mlogs_select ON public.maintenance_logs FOR SELECT USING (auth.role() = 'authenticated');
DROP POLICY IF EXISTS mlogs_insert ON public.maintenance_logs;
CREATE POLICY mlogs_insert ON public.maintenance_logs FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin', 'operador')));
DROP POLICY IF EXISTS mlogs_update ON public.maintenance_logs;
CREATE POLICY mlogs_update ON public.maintenance_logs FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin', 'operador')));

DROP POLICY IF EXISTS calib_select ON public.sensor_calibrations;
CREATE POLICY calib_select ON public.sensor_calibrations FOR SELECT USING (auth.role() = 'authenticated');
DROP POLICY IF EXISTS calib_insert ON public.sensor_calibrations;
CREATE POLICY calib_insert ON public.sensor_calibrations FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin', 'operador')));

-- admin-only tables
DROP POLICY IF EXISTS settings_admin_insert ON public.app_settings;
CREATE POLICY settings_admin_insert ON public.app_settings FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));
DROP POLICY IF EXISTS settings_admin_update ON public.app_settings;
CREATE POLICY settings_admin_update ON public.app_settings FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

DROP POLICY IF EXISTS changelog_select_admin ON public.changelog_entries;
CREATE POLICY changelog_select_admin ON public.changelog_entries FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));
DROP POLICY IF EXISTS changelog_insert_admin ON public.changelog_entries;
CREATE POLICY changelog_insert_admin ON public.changelog_entries FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));
DROP POLICY IF EXISTS changelog_update_admin ON public.changelog_entries;
CREATE POLICY changelog_update_admin ON public.changelog_entries FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));
DROP POLICY IF EXISTS changelog_delete_admin ON public.changelog_entries;
CREATE POLICY changelog_delete_admin ON public.changelog_entries FOR DELETE USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

DROP POLICY IF EXISTS dispositivos_admin_read ON public.dispositivos;
CREATE POLICY dispositivos_admin_read ON public.dispositivos FOR SELECT TO authenticated USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- panel-member reads
DROP POLICY IF EXISTS sensor_health_select ON public.sensor_health;
CREATE POLICY sensor_health_select ON public.sensor_health FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid()));
DROP POLICY IF EXISTS sensor_health_events_select ON public.sensor_health_events;
CREATE POLICY sensor_health_events_select ON public.sensor_health_events FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid()));
DROP POLICY IF EXISTS system_status_select ON public.system_status;
CREATE POLICY system_status_select ON public.system_status FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid()));
DROP POLICY IF EXISTS worker_jobs_select ON public.worker_jobs;
CREATE POLICY worker_jobs_select ON public.worker_jobs FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid()));

-- storage
DROP POLICY IF EXISTS "Admins read firmware" ON storage.objects;
CREATE POLICY "Admins read firmware" ON storage.objects FOR SELECT USING (
  bucket_id = 'firmware' AND EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));
DROP POLICY IF EXISTS "Admins upload firmware" ON storage.objects;
CREATE POLICY "Admins upload firmware" ON storage.objects FOR INSERT WITH CHECK (
  bucket_id = 'firmware' AND EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));
DROP POLICY IF EXISTS "Admins delete firmware" ON storage.objects;
CREATE POLICY "Admins delete firmware" ON storage.objects FOR DELETE USING (
  bucket_id = 'firmware' AND EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

DROP POLICY IF EXISTS changelog_storage_admin_read ON storage.objects;
DROP POLICY IF EXISTS changelog_storage_public_read ON storage.objects;
CREATE POLICY changelog_storage_public_read ON storage.objects FOR SELECT USING (bucket_id = 'changelog');
DROP POLICY IF EXISTS changelog_storage_admin_insert ON storage.objects;
CREATE POLICY changelog_storage_admin_insert ON storage.objects FOR INSERT WITH CHECK (
  bucket_id = 'changelog' AND EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));
DROP POLICY IF EXISTS changelog_storage_admin_delete ON storage.objects;
CREATE POLICY changelog_storage_admin_delete ON storage.objects FOR DELETE USING (
  bucket_id = 'changelog' AND EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

COMMIT;
