# DevProject Manager — Kurulum Rehberi

Bu uygulama **Supabase** üzerinde çalışır (auth + veritabanı). Login/register sayfalarının çalışması için ücretsiz bir Supabase projesi bağlamanız gerekir. Tüm adım yaklaşık 5 dakika sürer.

## 1. Supabase projesi oluştur

1. https://supabase.com/dashboard adresine git ve giriş yap.
2. **New project** butonuna tıkla.
3. Proje adı, bir veritabanı şifresi ve sana en yakın region'ı seç.
4. Projenin hazırlanmasını bekle (1–2 dakika).

## 2. Veritabanı tablolarını oluştur

1. Supabase dashboard'unda sol menüden **SQL Editor**'a gir.
2. **New query** ile yeni bir sorgu aç.
3. Bu projedeki `supabase/migrations/001_initial_schema.sql` dosyasının **tüm içeriğini** kopyala ve editöre yapıştır.
4. Sağ üstteki **Run** butonuna bas.

Bu komutlar profiles, projects, todos, readme_checklist_items, content_plans, library_notes ve activity_logs tablolarını oluşturur ve RLS (Row Level Security) policy'lerini ekler.

## 3. API anahtarlarını kopyala

1. Supabase dashboard'da sol menüden **Settings → API** sayfasına git.
2. Şu iki değeri kopyala:
   - **Project URL** → `https://xxxxxxxx.supabase.co` formatında
   - **Project API keys → anon public** → `eyJhbGci...` ile başlayan uzun string

## 4. `.env.local` dosyasını oluştur

Proje kök dizininde (`package.json` ile aynı yerde) **`.env.local`** adında yeni bir dosya oluştur ve içine şunları yaz (kendi değerlerinle):

```bash
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...your-anon-key
```

> Bu dosya `.gitignore`'da olduğu için commit edilmez.

## 5. Email confirmation (opsiyonel)

Register olunca direkt giriş yapabilmek için:

1. Supabase dashboard → **Authentication → Providers → Email**
2. **Confirm email** ayarını kapat.
3. Kaydet.

Kapatmazsan kayıt olduktan sonra emailindeki onay linkine tıklaman gerekir.

## 6. Dev server'ı yeniden başlat

Env değişkenleri yalnızca server başlatılırken yüklenir, bu yüzden:

```bash
# Çalışıyorsa Ctrl+C ile durdur
npm run dev
```

Tarayıcıyı `http://localhost:3000` 'de aç. Login sayfasındaki sarı uyarı banner'ı kaybolduysa kurulum tamamdır.

## Sorun giderme

| Hata | Çözüm |
|---|---|
| `Cannot reach Supabase — check your NEXT_PUBLIC_SUPABASE_URL` | URL'i yanlış kopyalamışsın veya `.env.local` yüklenmemiş. Dev server'ı yeniden başlat. |
| `Email or password is incorrect` | Kayıt olduğun email/şifre yanlış, ya da email confirmation açık ve henüz tıklamadın. |
| `relation "public.projects" does not exist` | SQL migration'ı çalıştırmadın. Adım 2'yi tekrar yap. |
| `Invalid API key` | Anon key yanlış kopyalandı. Service role key'i değil, **anon public** key'i kullan. |

## Production / EXE dağıtımı için not

EXE'yi (Electron) build ederken de aynı env vars gerekir. Electron'un standalone modu Next.js build sırasında bu değerleri bundle'a gömer. Yani:

1. Önce `.env.local`'i yapılandır
2. Sonra `npm run desktop:dist` ile EXE'yi üret

Aksi halde EXE çalışsa bile login yine başarısız olur.
