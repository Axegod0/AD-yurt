-- ==============================================================================
-- KAYIP ÇAMAŞIR MODÜLÜ TABLOSU VE İZİNLERİ (Lost Laundry Items)
-- ==============================================================================

CREATE TABLE IF NOT EXISTS lost_laundry_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    category VARCHAR(50) NOT NULL, -- 'boxer', 'socks', 'tshirt', 'shirt', 'pants', 'towel', 'other'
    description TEXT,
    image_url TEXT NOT NULL,
    penalty_fee NUMERIC DEFAULT 25, -- AD Coin cinsinden ceza tutarı
    status VARCHAR(50) DEFAULT 'unclaimed', -- 'unclaimed' (sahipsiz), 'claimed' (teslim alındı/ödendi)
    found_location VARCHAR(100) DEFAULT '3. Kat Çamaşırhane',
    claimed_by_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    claimed_at TIMESTAMP WITH TIME ZONE,
    paid_transaction_id UUID REFERENCES transactions(id) ON DELETE SET NULL,
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS (Row Level Security) Aktif Et
ALTER TABLE lost_laundry_items ENABLE ROW LEVEL SECURITY;

-- Okuma Politikası: Tüm giriş yapmış kullanıcılar görebilir
CREATE POLICY "lost_items_select_policy" ON lost_laundry_items
    FOR SELECT USING (auth.role() = 'authenticated');

-- Ekleme/Güncelleme/Silme Politikası: Adminler tam yetkili, öğrenciler sadece kendi claim durumunu güncelleyebilir
CREATE POLICY "lost_items_admin_all" ON lost_laundry_items
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'admin'
        )
    );

-- Kayıp Çamaşır Ceza Ödeme ve Teslim Alma RPC Fonksiyonu
CREATE OR REPLACE FUNCTION claim_lost_item(
    item_id_param UUID,
    student_id_param UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_item RECORD;
    v_user RECORD;
    v_tx_id UUID;
BEGIN
    -- Eşyayı kilitleyerek al
    SELECT * INTO v_item FROM lost_laundry_items WHERE id = item_id_param FOR UPDATE;
    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'message', 'İlan bulunamadı.');
    END IF;

    IF v_item.status = 'claimed' THEN
        RETURN jsonb_build_object('success', false, 'message', 'Bu eşya zaten teslim alınmış.');
    END IF;

    -- Öğrenciyi kilitleyerek al
    SELECT * INTO v_user FROM users WHERE id = student_id_param FOR UPDATE;
    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'message', 'Kullanıcı bulunamadı.');
    END IF;

    IF v_user.balance < v_item.penalty_fee THEN
        RETURN jsonb_build_object('success', false, 'message', 'Yetersiz bakiye. Lütfen önce AD Coin yükleyiniz.');
    END IF;

    -- Bakiyeden düş
    UPDATE users SET balance = balance - v_item.penalty_fee WHERE id = student_id_param;

    -- İşlem geçmişine kaydet
    INSERT INTO transactions (user_id, amount, type, description)
    VALUES (
        student_id_param,
        -v_item.penalty_fee,
        'lost_item_penalty',
        CONCAT('Kayıp Çamaşır Ceza Bedeli: ', v_item.title)
    ) RETURNING id INTO v_tx_id;

    -- Eşyayı teslim alındı olarak güncelle
    UPDATE lost_laundry_items
    SET status = 'claimed',
        claimed_by_user_id = student_id_param,
        claimed_at = NOW(),
        paid_transaction_id = v_tx_id
    WHERE id = item_id_param;

    RETURN jsonb_build_object('success', true, 'message', 'Ceza başarıyla ödendi. Eşyanızı idareden teslim alabilirsiniz.');
END;
$$;
