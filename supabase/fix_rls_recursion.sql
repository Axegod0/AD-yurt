-- ==============================================================================
-- AD YURDU: users RLS sonsuz döngü düzeltmesi
-- ==============================================================================
-- Belirti: Admin talebe listesini göremez, siparişlerde isimler "Bilinmiyor" gelir.
-- Neden: users politikası yine users tablosunu sorgular (infinite recursion).
-- Bu betik canlı veritabanında SQL Editor'da bir kez çalıştırılmalıdır.
-- ==============================================================================

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, service_role;

-- Canlı DB'de politika adları farklı olabileceği için hepsini düşür
DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN
    SELECT policyname, tablename
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename IN ('users', 'transactions', 'laundry_orders', 'support_tickets')
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', r.policyname, r.tablename);
  END LOOP;
END $$;

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Kullanıcılar profillerini görebilir" ON public.users
  FOR SELECT USING (auth.uid() = id OR public.is_admin());
CREATE POLICY "Kullanıcılar profillerini güncelleyebilir" ON public.users
  FOR UPDATE USING (auth.uid() = id OR public.is_admin())
  WITH CHECK (auth.uid() = id OR public.is_admin());

ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Kullanıcılar kendi işlemlerini görebilir" ON public.transactions
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "İşlem ekleme izni" ON public.transactions
  FOR INSERT WITH CHECK (auth.uid() = user_id OR public.is_admin());

ALTER TABLE public.laundry_orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Kullanıcılar kendi siparişlerini görebilir" ON public.laundry_orders
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Kullanıcılar kendi siparişlerini oluşturabilir" ON public.laundry_orders
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Yöneticiler siparişleri güncelleyebilir" ON public.laundry_orders
  FOR UPDATE USING (public.is_admin());
CREATE POLICY "Yöneticiler siparişleri silebilir" ON public.laundry_orders
  FOR DELETE USING (public.is_admin());
CREATE POLICY "Kullanıcılar kendi bekleyen siparişlerini silebilir" ON public.laundry_orders
  FOR DELETE USING (auth.uid() = user_id AND status = 'pending');

ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Kullanıcılar kendi taleplerini görebilir" ON public.support_tickets
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Kullanıcılar talep oluşturabilir" ON public.support_tickets
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Yöneticiler talepleri güncelleyebilir" ON public.support_tickets
  FOR UPDATE USING (public.is_admin());
