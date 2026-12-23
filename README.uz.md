[English](README.md) | [O'zbekcha](README.uz.md) | [Русский](README.ru.md)

# Intizom: Qurilishi

**Sabr, tartib va kunlik o‘sish tizimi** — shaxsiy intizomni shakllantirish uchun yaratilgan zamonaviy, ko‘p tilli (`UZ | RU | EN`), offline-first **Progressive Web App (PWA)**. Ilovada trading-style tahlil grafiklari, **Qazo** (qayta tiklash) mexanizmi, yumshoq ovozli ixtiyoriy eslatmalar, **Supabase** qurilmalararo sinxronizatsiyasi va kinematografik **Three.js 3D lola bog‘i** jamlangan.

> **© 2026 Siddiq Karimov — All Rights Reserved.** Batafsil: [LICENSE](./LICENSE).  
> **Onlayn ilova:** [intizom-qurilishi.vercel.app](https://intizom-qurilishi.vercel.app/) · **[Kompyuter / telefonga o‘rnatish qo‘llanmasi (PWA)](INSTALL.uz.md)**

---

## Imkoniyatlar

- **Kinematografik qorong‘u minimalist ("Sabr") dizayn** — chuqur obsidian fon (`#050505`), iliq amber/crimson/rose aksentlar, glassmorphism kartalar hamda desktop va mobil PWA uchun moslashuvchan interfeys.
- **Ko‘p tillilik (`UZ | RU | EN`)** — sarlavha va Sozlamalar bo‘limidan butun interfeys va hikmatlarni bir zumda almashtirish (standart til: o‘zbekcha).
- **Kunlik vazifalar va qat’iy intizom dvigateli**
  - Vazifalar CRUD (qo‘shish, tahrirlash, o‘chirish), kunlik me’yor va alohida eslatma vaqti bilan.
  - Kunlik holat belgilari: **Green (`+1`)**, **Yellow (`0`)**, **Red (`−1`)**.
  - Har bir vazifa uchun avtomatik **`2 Yellows = 1 Red`** konvertatsiya mexanizmi.
  - Ketma-ket **2 ta samarali Red** (to‘g‘ridan-to‘g‘ri yoki sariqdan aylangan) bo‘lganda **Qazo rejimi** yoqiladi va keyingi kuni kamida 1 yoki 2 ta o‘tkazib yuborilgan seansni qoplash talab etiladi.
- **Trading-style tahlil grafiklari**
  - Umumiy intizom indeksi va har bir vazifa uchun shaxsiy o‘sish grafiklari (**Recharts**).
  - `7D / 14D / 30D / 90D` oraliqlarda **Area/Line** va **OHLC Candlestick** rejimlari o‘rtasida almashish.
- **3D lola bog‘i va 10 kunlik ochilish sikli**
  - Tomirli gulbarg teksturasi, amber-rose rim lighting, suzuvchi zarrachalar va aylantirish/yaqinlashtirish imkoniga ega protsedural **Three.js** lola.
  - **Har 10 ta intizomli kunda 1 ta lola to‘liq ochiladi** (ochilib bo‘lgan lolalar yangi sikllar boshlanganda ham bog‘da saqlanib qoladi).
  - Takrorlanmas **Shuffle Bag** hikmatlar tizimi (`green`, `yellow`, `red`) — faqat maxsus tugma bosilganda yoki 3D lola bilan bevosita o‘zaro ta’sir qilinganda ochiladi.
- **Ixtiyoriy eslatmalar va ovoz**
  - Brauzer `Notification` API (standart holatda o‘chiq) — kunlik takrorlanishni cheklash (`lastSent`) bilan.
  - Tashqi MP3 fayllarsiz yumshoq ikki notali **Web Audio API chime** va **in-app toast fallback** — OS bildirishnomalari yoki Do Not Disturb yoqilgan bo‘lsa ham eslatma ko‘rinib turadi.
- **Offline-first + Supabase Auth va Cloud Sync**
  - Env kalitlar kiritilmagan yoki internet bo‘lmagan holatda `localStorage` orqali 100% lokal ishlaydi.
  - Ixtiyoriy **Supabase** sinxronizatsiyasi (Email/Password Auth, PostgreSQL + RLS, qo‘lda **Sync Now**, bir martalik lokal ma’lumotlarni bulutga yuklash).
- **JSON zaxira nusxa va PWA**
  - **Sozlamalar** sahifasida JSON Export / Import, Demo Data yuklash va `0` dan boshlash (tasdiqlash oynalari bilan).
  - Desktop, Android va iOS qurilmalarga o‘rnatishga tayyor (`manifest.json`, `sw.js`, `vercel.json`).

---

## Texnologiyalar (Tech Stack)

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS v4
- **Charts:** Recharts (Area va maxsus OHLC Candlestick renderer)
- **3D:** Three.js
- **Icons:** Lucide React
- **Backend / Sync (ixtiyoriy):** Supabase (`@supabase/supabase-js`, PostgreSQL + Auth + RLS)
- **Hosting:** Vercel (`vercel.json` orqali SPA fallback va Service Worker kesh sarlavhalari)

---

## Lokal ishga tushirish

1. **Kutubxonalarni o‘rnating:**
   ```bash
   npm install
   ```

2. **Environment o‘zgaruvchilarini sozlang (faqat lokal rejim uchun ixtiyoriy):**
   `.env.example` faylidan `.env.local` nusxasini yarating va Supabase loyihangiz kalitlarini kiriting:
   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key_here
   VITE_STORAGE_DRIVER=local
   ```
   - `VITE_STORAGE_DRIVER=local` — faqat `localStorage` oflayn rejimi.
   - `VITE_STORAGE_DRIVER=supabase` — hisobga kirilganda qurilmalararo bulut sinxronizatsiyasi.

3. **Development serverni ishga tushiring:**
   ```bash
   npm run dev
   ```

4. **Production build va oldindan ko‘rish:**
   ```bash
   npm run build
   npm run preview
   ```

---

## Supabase ma’lumotlar bazasini sozlash

1. [Supabase](https://supabase.com/) da bepul loyiha yarating.
2. **SQL Editor → New Query** bo‘limini oching.
3. [`supabase/schema.sql`](./supabase/schema.sql) faylining to‘liq SQL kodini joylab ishga tushiring (**Run**):
   - `public.tasks`, `public.task_logs` va `public.user_settings` jadvallari (`user_id` foreign key va avtomatik `updated_at` trigger bilan) yaratiladi.
   - Barcha jadvallarda `auth.uid() = user_id` bilan cheklangan **Row Level Security (RLS)** yoqiladi.
   - *(Agar oldingi Phase 2 bazasini yangilayotgan bo‘lsangiz, [`supabase/migration_phase3a_reminders.sql`](./supabase/migration_phase3a_reminders.sql) faylini ishlating.)*
4. **Authentication → Providers** bo‘limida **Email** orqali kirishni yoqing.
5. Project URL va Publishable Key qiymatlarini `.env.local` fayliga yozing (`.env.local` ni hech qachon GitHub’ga yuklamang!).

---

## Vercel’da deploy qilish

1. Ushbu repository’ni GitHub’ga push qiling (`.env.local` `.gitignore` da ekanligiga va yuklanmaganligiga ishonch hosil qiling).
2. [Vercel](https://vercel.com/) da repository’ni import qiling.
3. Framework preset: **Vite** (build command: `npm run build`, output directory: `dist`).
4. Vercel **Project Settings → Environment Variables** bo‘limida quyidagilarni kiriting:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
   - `VITE_STORAGE_DRIVER` (`supabase` yoki `local`)
5. **Deploy** tugmasini bosing. `vercel.json` SPA routing (`/(.*)` → `/index.html`) va `/sw.js` kesh yangilanishini avtomatik boshqaradi.

---

## Loyiha tuzilishi

```text
├── public/
│   ├── icons/                # App icons (any + maskable SVG)
│   ├── manifest.json         # PWA manifest
│   └── sw.js                 # Service Worker (offline cache + notification click)
├── src/
│   ├── components/           # UI, TradingChart, TulipGarden, Modals, SettingsView
│   ├── data/quotes.ts        # Localized Shuffle Bag quote pool (uz/ru/en)
│   ├── engine/               # Discipline rules, Qazo logic, 10-day tulip cycle
│   ├── hooks/                # useShuffleBag non-repeating quote hook
│   ├── i18n/translations.ts  # Full uz / ru / en dictionary
│   ├── lib/supabase.ts       # Safe singleton Supabase client initializer
│   ├── services/
│   │   ├── notifications.ts  # Browser Notification API + Web Audio chime
│   │   └── storage.ts        # LocalStorage + Supabase repositories
│   ├── types/                # TypeScript domain models
│   └── utils/date.ts         # Calendar date helpers
├── supabase/
│   ├── schema.sql            # Full PostgreSQL schema + RLS policies
│   └── migration_phase3a_reminders.sql
├── .env.example              # Safe template (no real keys)
├── LICENSE                   # All Rights Reserved — © 2026 Siddiq Karimov
└── vercel.json               # SPA fallback & SW cache headers
```

---

## Litsenziya

All Rights Reserved — © 2026 **Siddiq Karimov**. Batafsil: [`LICENSE`](./LICENSE).
