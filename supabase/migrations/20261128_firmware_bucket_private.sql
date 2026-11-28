-- Bucket `firmware` becomes private. The .bin files carried the bench Wi-Fi credentials
-- (and, up to 5.0.4, the old HiveMQ MQTT login) and anyone with the URL could download them.
-- From now on the device downloads through a Storage signed URL that the Edge Function
-- `ota-command` creates per deploy (service_role, SIGNED_URL_TTL_S = 600 s); firmware >= 5.3.0
-- accepts only that prefix (.../storage/v1/object/sign/firmware/). Boards on 5.2.x or older
-- cannot receive OTA after this: they are updated over USB (5.3.0 moves Wi-Fi into the NVS).
--
-- Reads: only admins (the panel's own cleanup path, `remove`, needs to see the object).
-- Upload/delete policies from supabase/schema/02_ota.sql are unchanged.
-- Idempotent: safe to re-run.
--
-- Rollback (re-opens the binaries to the internet; only together with an ota-command that
-- builds public URLs again and a firmware that accepts .../object/public/firmware/):
--   UPDATE storage.buckets SET public = true WHERE id = 'firmware';
--   DROP POLICY IF EXISTS "Admins read firmware" ON storage.objects;
--   CREATE POLICY "Firmware public read" ON storage.objects FOR SELECT USING (bucket_id = 'firmware');

UPDATE storage.buckets SET public = false WHERE id = 'firmware';

DROP POLICY IF EXISTS "Firmware public read" ON storage.objects;

DROP POLICY IF EXISTS "Admins read firmware" ON storage.objects;
CREATE POLICY "Admins read firmware"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'firmware' AND
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  )
);
