const { Client } = require('pg');

const connectionString = 'postgresql://postgres.uuhecsyknykhmmhdfifh:alidayikigem@aws-1-eu-west-1.pooler.supabase.com:6543/postgres';

async function updateRpc() {
  const client = new Client({ connectionString });
  await client.connect();

  console.log("Dropping old admin_create_student functions...");
  await client.query(`DROP FUNCTION IF EXISTS public.admin_create_student(text, text, text, integer);`);
  await client.query(`DROP FUNCTION IF EXISTS public.admin_create_student(text, text, text, numeric);`);

  console.log("Creating perfected admin_create_student function...");
  const createSql = `
    CREATE OR REPLACE FUNCTION public.admin_create_student(
      email_param text,
      full_name_param text,
      room_number_param text,
      initial_balance_param numeric DEFAULT 0
    )
    RETURNS json
    LANGUAGE plpgsql
    SECURITY DEFINER
    AS $$
    DECLARE
      v_user_id uuid;
      v_encrypted_pw text;
      v_clean_email text;
    BEGIN
      v_clean_email := lower(trim(email_param));

      -- 1. Var olan kontrolü
      IF EXISTS (SELECT 1 FROM auth.users WHERE lower(email) = v_clean_email) OR
         EXISTS (SELECT 1 FROM public.users WHERE lower(email) = v_clean_email) THEN
        RETURN json_build_object('success', false, 'error', 'Bu e-posta adresiyle kayıtlı bir talebe zaten mevcut.');
      END IF;

      v_user_id := gen_random_uuid();
      v_encrypted_pw := crypt('alidayi', gen_salt('bf'));

      -- 2. auth.users tablosuna eksiksiz GoTrue uyumlu kullanıcı ekle
      INSERT INTO auth.users (
        instance_id, id, aud, role, email, encrypted_password,
        email_confirmed_at, created_at, updated_at,
        raw_app_meta_data, raw_user_meta_data, is_super_admin,
        confirmation_token, recovery_token, email_change_token_new, email_change
      ) VALUES (
        '00000000-0000-0000-0000-000000000000',
        v_user_id,
        'authenticated',
        'authenticated',
        v_clean_email,
        v_encrypted_pw,
        now(), now(), now(),
        '{"provider":"email","providers":["email"]}'::jsonb,
        jsonb_build_object('full_name', full_name_param, 'room_number', room_number_param),
        NULL,
        '', '', '', ''
      );

      -- 3. auth.identities tablosuna ekle (GoTrue login için zorunlu)
      INSERT INTO auth.identities (
        id,
        user_id,
        identity_data,
        provider,
        provider_id,
        created_at,
        updated_at,
        last_sign_in_at
      ) VALUES (
        gen_random_uuid(),
        v_user_id,
        jsonb_build_object(
          'sub', v_user_id::text,
          'email', v_clean_email,
          'email_verified', true,
          'phone_verified', false
        ),
        'email',
        v_clean_email,
        now(), now(), now()
      );

      -- 4. public.users tablosuna profil ekle
      INSERT INTO public.users (
        id,
        email,
        full_name,
        room_number,
        role,
        balance,
        free_wash_count,
        must_change_password,
        created_at
      ) VALUES (
        v_user_id,
        v_clean_email,
        full_name_param,
        room_number_param,
        'student',
        COALESCE(initial_balance_param, 0),
        0,
        true,
        now()
      );

      -- 5. Başlangıç bakiyesi varsa transactions tablosuna logla
      IF COALESCE(initial_balance_param, 0) > 0 THEN
        INSERT INTO public.transactions (
          user_id,
          admin_id,
          amount,
          type,
          description,
          created_at
        ) VALUES (
          v_user_id,
          auth.uid(),
          initial_balance_param,
          'topup_cash',
          'Başlangıç Bakiyesi (Yönetici tarafından)',
          now()
        );
      END IF;

      RETURN json_build_object('success', true, 'user_id', v_user_id);
    EXCEPTION WHEN OTHERS THEN
      RETURN json_build_object('success', false, 'error', SQLERRM);
    END;
    $$;
  `;

  await client.query(createSql);

  // Eski panel / diğer çağrılar için p_ parametre köprüsü
  const bridgeSql = `
    CREATE OR REPLACE FUNCTION public.admin_create_student(
      p_email text,
      p_full_name text,
      p_room_number text,
      p_balance numeric DEFAULT 0
    )
    RETURNS json
    LANGUAGE sql
    SECURITY DEFINER
    AS $$
      SELECT public.admin_create_student(
        email_param => p_email,
        full_name_param => p_full_name,
        room_number_param => p_room_number,
        initial_balance_param => p_balance
      );
    $$;
  `;
  // NOT: Postgres'te aynı tip parametrelere sahip sadece isimleri farklı fonksiyonlar overloading çatışması yapabilir.
  // Bu yüzden doğrudan email_param / p_email uyumluluğunu tek fonksiyonda veya temiz tutarak test edelim.

  await client.query(`GRANT EXECUTE ON FUNCTION public.admin_create_student(text, text, text, numeric) TO anon, authenticated, service_role;`);

  console.log("Notifying PostgREST to reload schema cache...");
  await client.query(`NOTIFY pgrst, 'reload schema';`);
  console.log("Schema cache reloaded successfully!");

  await client.end();
}

updateRpc().catch(console.error);
